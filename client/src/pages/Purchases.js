import React, { useEffect, useState } from "react";
import API from "../services/api";

function Purchases() {
  const [products, setProducts] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [formData, setFormData] = useState({
    product_id: "",
    quantity: 1,
    purchase_price: 0,
    supplier: "",
    note: ""
  });

  const fetchProducts = async () => {
    try {
      const res = await API.get("/products");
      setProducts(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchPurchases = async () => {
    try {
      const res = await API.get("/purchases");
      setPurchases(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchPurchases();
  }, []);

  const submitPurchase = async () => {
    try {
      await API.post("/purchases", {
        ...formData,
        quantity: Number(formData.quantity),
        purchase_price: Number(formData.purchase_price)
      });

      alert("Purchase added and stock increased");

      setFormData({
        product_id: "",
        quantity: 1,
        purchase_price: 0,
        supplier: "",
        note: ""
      });

      fetchProducts();
      fetchPurchases();
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to add purchase");
    }
  };

  return (
    <div className="p-4 md:p-6">
      <h2 className="text-2xl font-bold mb-4 text-[#F85506]">Purchases</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4">Add Purchase</h3>

          <div className="space-y-4">
            <select
              className="border p-3 rounded w-full"
              value={formData.product_id}
              onChange={(e) =>
                setFormData({ ...formData, product_id: e.target.value })
              }
            >
              <option value="">Select Product</option>
              {products.map((product) => (
                <option key={product._id} value={product._id}>
                  {product.name} ({product.sku}) - Stock: {product.stock}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="1"
              className="border p-3 rounded w-full"
              placeholder="Quantity"
              value={formData.quantity}
              onChange={(e) =>
                setFormData({ ...formData, quantity: e.target.value })
              }
            />

            <input
              type="number"
              min="0"
              className="border p-3 rounded w-full"
              placeholder="Purchase Price"
              value={formData.purchase_price}
              onChange={(e) =>
                setFormData({ ...formData, purchase_price: e.target.value })
              }
            />

            <input
              type="text"
              className="border p-3 rounded w-full"
              placeholder="Supplier"
              value={formData.supplier}
              onChange={(e) =>
                setFormData({ ...formData, supplier: e.target.value })
              }
            />

            <textarea
              rows="3"
              className="border p-3 rounded w-full"
              placeholder="Note"
              value={formData.note}
              onChange={(e) =>
                setFormData({ ...formData, note: e.target.value })
              }
            />

            <button
              className="bg-[#F85506] text-white rounded p-3 w-full font-semibold"
              onClick={submitPurchase}
            >
              Save Purchase
            </button>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4">Purchase History</h3>

          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {purchases.length === 0 ? (
              <p className="text-gray-500">No purchases found.</p>
            ) : (
              purchases.map((item) => (
                <div
                  key={item._id}
                  className="border rounded-lg p-3 flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">
                      {item.product_id?.name || "Unknown Product"}
                    </p>
                    <span className="text-sm font-bold text-green-600">
                      +{item.quantity}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600">
                    SKU: {item.product_id?.sku || "-"}
                  </p>

                  <p className="text-sm text-gray-700">
                    Purchase Price: Rs. {item.purchase_price || 0}
                  </p>

                  <p className="text-sm text-gray-700">
                    Supplier: {item.supplier || "-"}
                  </p>

                  <p className="text-sm text-gray-700">
                    Note: {item.note || "-"}
                  </p>

                  <p className="text-xs text-gray-500">
                    {new Date(item.date).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Purchases;