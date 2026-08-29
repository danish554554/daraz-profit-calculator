import { useEffect, useMemo, useState } from "react";
import API from "../services/api";

function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: "",
    sku: "",
    stock: 0,
    purchase_price: 0,
    selling_price: 0,
    low_stock_limit: 5,
    extra_skus: [{ sku: "", store_name: "" }]
  };

  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await API.get("/products");
      setProducts(res.data);
    } catch (error) {
      alert("Failed to load products");
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleExtraSkuChange = (index, field, value) => {
    const updated = [...formData.extra_skus];
    updated[index] = {
      ...updated[index],
      [field]: value
    };

    setFormData({
      ...formData,
      extra_skus: updated
    });
  };

  const addExtraSkuRow = () => {
    setFormData({
      ...formData,
      extra_skus: [...formData.extra_skus, { sku: "", store_name: "" }]
    });
  };

  const removeExtraSkuRow = (index) => {
    const updated = formData.extra_skus.filter((_, i) => i !== index);

    setFormData({
      ...formData,
      extra_skus: updated.length ? updated : [{ sku: "", store_name: "" }]
    });
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...formData,
        stock: Number(formData.stock),
        purchase_price: Number(formData.purchase_price),
        selling_price: Number(formData.selling_price),
        low_stock_limit: Number(formData.low_stock_limit),
        extra_skus: (formData.extra_skus || []).filter(
          (item) => item.sku && item.sku.trim() !== ""
        )
      };

      if (editingId) {
        await API.put(`/products/${editingId}`, payload);
        alert("Product updated successfully");
      } else {
        await API.post("/products/add-product", payload);
        alert("Product added successfully");
      }

      resetForm();
      fetchProducts();
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to save product");
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setFormData({
      name: product.name || "",
      sku: product.sku || "",
      stock: product.stock || 0,
      purchase_price: product.purchase_price || 0,
      selling_price: product.selling_price || 0,
      low_stock_limit: product.low_stock_limit || 5,
      extra_skus:
        product.extra_skus && product.extra_skus.length
          ? product.extra_skus.map((item) => ({
              sku: item.sku || "",
              store_name: item.store_name || ""
            }))
          : [{ sku: "", store_name: "" }]
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this product?");
    if (!confirmed) return;

    try {
      await API.delete(`/products/${id}`);
      alert("Product deleted successfully");

      if (editingId === id) {
        resetForm();
      }

      fetchProducts();
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to delete product");
    }
  };

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return products;

    return products.filter((product) => {
      const extraSkuText = (product.extra_skus || [])
        .map((item) => `${item.sku} ${item.store_name}`)
        .join(" ")
        .toLowerCase();

      return (
        product.name?.toLowerCase().includes(keyword) ||
        product.sku?.toLowerCase().includes(keyword) ||
        extraSkuText.includes(keyword)
      );
    });
  }, [products, search]);

  return (
    <div className="p-4 md:p-6 space-y-6">
      <h1 className="text-[#F85506] font-bold text-2xl md:text-3xl">
        Products
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded-xl shadow space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <input
            className="border p-3 rounded"
            name="name"
            placeholder="Product Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            className="border p-3 rounded"
            name="sku"
            placeholder="Primary SKU"
            value={formData.sku}
            onChange={handleChange}
            required
          />

          <input
            className="border p-3 rounded"
            type="number"
            min="0"
            name="stock"
            placeholder="Stock"
            value={formData.stock}
            onChange={handleChange}
          />

          <input
            className="border p-3 rounded"
            type="number"
            min="0"
            name="purchase_price"
            placeholder="Purchase Price"
            value={formData.purchase_price}
            onChange={handleChange}
          />

          <input
            className="border p-3 rounded"
            type="number"
            min="0"
            name="selling_price"
            placeholder="Selling Price"
            value={formData.selling_price}
            onChange={handleChange}
          />

          <input
            className="border p-3 rounded"
            type="number"
            min="0"
            name="low_stock_limit"
            placeholder="Low Stock Limit"
            value={formData.low_stock_limit}
            onChange={handleChange}
          />
        </div>

        <div className="border rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-lg">Store SKUs</h2>
              <p className="text-sm text-gray-500">
                Add different store SKUs for this same product.
              </p>
            </div>

            <button
              type="button"
              className="bg-gray-100 px-4 py-2 rounded-lg font-medium"
              onClick={addExtraSkuRow}
            >
              Add SKU
            </button>
          </div>

          <div className="space-y-3">
            {formData.extra_skus.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center"
              >
                <input
                  className="border p-3 rounded"
                  placeholder="Store SKU"
                  value={item.sku}
                  onChange={(e) =>
                    handleExtraSkuChange(index, "sku", e.target.value)
                  }
                />

                <div className="flex gap-3">
                  <input
                    className="border p-3 rounded flex-1"
                    placeholder="Store Name (optional)"
                    value={item.store_name}
                    onChange={(e) =>
                      handleExtraSkuChange(index, "store_name", e.target.value)
                    }
                  />

                  <button
                    type="button"
                    className="bg-red-100 text-red-700 px-4 rounded"
                    onClick={() => removeExtraSkuRow(index)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button className="bg-[#F85506] text-white rounded p-3 font-semibold flex-1">
            {editingId ? "Update Product" : "Add Product"}
          </button>

          {editingId && (
            <button
              type="button"
              className="bg-gray-200 text-gray-800 rounded p-3 font-semibold"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white p-4 rounded-xl shadow">
        <input
          className="border p-3 rounded w-full"
          placeholder="Search by product name, primary SKU, or store SKU"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-4 text-gray-500">
            No products found.
          </div>
        ) : (
          filteredProducts.map((p) => {
            const isLowStock = (p.stock || 0) <= (p.low_stock_limit || 0);

            return (
              <div key={p._id} className="bg-white shadow rounded-xl p-4">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="space-y-2">
                    <h2 className="text-lg font-semibold">{p.name}</h2>
                    <p className="text-sm text-gray-600">
                      Primary SKU: {p.sku}
                    </p>
                    <p className="text-sm text-gray-600">
                      Low Stock Limit: {p.low_stock_limit || 0}
                    </p>

                    {isLowStock && (
                      <span className="inline-block text-xs bg-red-100 text-red-700 px-3 py-1 rounded-full font-semibold">
                        Low Stock
                      </span>
                    )}

                    {!!p.extra_skus?.length && (
                      <div className="pt-2">
                        <p className="text-sm font-semibold text-gray-700 mb-2">
                          Store SKUs
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {p.extra_skus.map((item, index) => (
                            <span
                              key={item._id || index}
                              className="text-xs bg-orange-50 text-orange-700 px-3 py-1 rounded-full border border-orange-200"
                            >
                              {item.store_name ? `${item.store_name}: ` : ""}
                              {item.sku}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      className="bg-blue-600 text-white px-4 py-2 rounded"
                      onClick={() => handleEdit(p)}
                    >
                      Edit
                    </button>

                    <button
                      className="bg-red-600 text-white px-4 py-2 rounded"
                      onClick={() => handleDelete(p._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                  <div>
                    <p className="text-gray-500">Stock</p>
                    <p className="font-semibold">{p.stock || 0}</p>
                  </div>

                  <div>
                    <p className="text-gray-500">Purchase Price</p>
                    <p className="font-semibold">PKR {p.purchase_price || 0}</p>
                  </div>

                  <div>
                    <p className="text-gray-500">Selling Price</p>
                    <p className="font-semibold">PKR {p.selling_price || 0}</p>
                  </div>

                  <div>
                    <p className="text-gray-500">Expected Margin</p>
                    <p className="font-semibold">
                      PKR {(Number(p.selling_price) || 0) - (Number(p.purchase_price) || 0)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default Products;