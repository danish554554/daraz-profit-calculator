import { useCallback, useEffect, useMemo, useState } from "react";
import API from "../services/api";

function splitCSVLine(line, delimiter) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current);
  return result.map((item) => item.trim());
}

function detectDelimiter(text) {
  const firstLine = text.replace(/\r/g, "").split("\n")[0] || "";
  if (firstLine.includes(";")) return ";";
  return ",";
}

function csvTextToObjects(text) {
  const normalized = text.replace(/\r/g, "");
  const lines = normalized.split("\n").filter((line) => line.trim() !== "");

  if (lines.length < 2) return [];

  const delimiter = detectDelimiter(normalized);
  const headers = splitCSVLine(lines[0], delimiter);

  return lines.slice(1).map((line) => {
    const values = splitCSVLine(line, delimiter);
    const row = {};

    headers.forEach((header, index) => {
      row[header] = values[index] || "";
    });

    return row;
  });
}

function money(value) {
  return `PKR ${Number(value || 0).toLocaleString()}`;
}

const emptySummary = {
  total_orders: 0,
  total_adjustments: 0,
  gross_amount: 0,
  total_fees: 0,
  total_taxes: 0,
  total_deductions: 0,
  net_settlement: 0,
  net_profit: 0,
  adjustment_impact: 0,
  final_profit_after_adjustments: 0,
  profit_ready_orders: 0,
  pending_cost_orders: 0
};

function Finance() {
  const [summary, setSummary] = useState(emptySummary);
  const [entries, setEntries] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewRows, setPreviewRows] = useState(0);
  const [search, setSearch] = useState("");

  const [pageLoading, setPageLoading] = useState(true);
  const [importLoading, setImportLoading] = useState(false);
  const [clearLoading, setClearLoading] = useState(false);

  const [showClearModal, setShowClearModal] = useState(false);

  const [toast, setToast] = useState({
    show: false,
    type: "success",
    title: "",
    message: ""
  });

  const showToast = (type, title, message = "") => {
    setToast({
      show: true,
      type,
      title,
      message
    });

    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 3500);
  };

  const loadPageData = useCallback(async () => {
    try {
      setPageLoading(true);
      const [summaryRes, entriesRes] = await Promise.all([
        API.get("/finance/summary"),
        API.get("/finance")
      ]);

      setSummary(summaryRes.data || emptySummary);
      setEntries(entriesRes.data || []);
    } catch (error) {
      console.log(error);
      showToast("error", "Failed to load finance data", "Please refresh the page.");
    } finally {
      setPageLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPageData();
  }, [loadPageData]);

  const fetchSummary = async () => {
    try {
      const res = await API.get("/finance/summary");
      setSummary(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchEntries = async () => {
    try {
      const res = await API.get("/finance");
      setEntries(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    setSelectedFile(file || null);

    if (!file) {
      setPreviewRows(0);
      return;
    }

    const text = await file.text();
    const rows = csvTextToObjects(text);
    setPreviewRows(rows.length);
  };

  const handleImport = async () => {
    try {
      if (!selectedFile) {
        showToast("error", "No file selected", "Please select a CSV file first.");
        return;
      }

      setImportLoading(true);

      const text = await selectedFile.text();
      const rows = csvTextToObjects(text);

      if (!rows.length) {
        showToast("error", "Invalid CSV", "No valid rows were found in the selected file.");
        return;
      }

      const res = await API.post("/finance/import-csv", { rows });

      setSelectedFile(null);
      setPreviewRows(0);

      const input = document.getElementById("finance-csv-input");
      if (input) input.value = "";

      await Promise.all([fetchSummary(), fetchEntries()]);

      showToast(
        "success",
        "Statement imported successfully",
        `Orders: ${res.data.imported_orders} | Adjustments: ${res.data.imported_adjustments} | Pending Cost Matches: ${res.data.totals.pending_cost_orders}`
      );
    } catch (error) {
      showToast(
        "error",
        "Import failed",
        error?.response?.data?.message || "Failed to import finance CSV."
      );
    } finally {
      setImportLoading(false);
    }
  };

  const handleClearFinanceData = async () => {
    try {
      setClearLoading(true);

      const res = await API.delete("/finance/clear");

      setEntries([]);
      setSummary(emptySummary);
      setSelectedFile(null);
      setPreviewRows(0);
      setShowClearModal(false);

      const input = document.getElementById("finance-csv-input");
      if (input) input.value = "";

      showToast(
        "success",
        "Finance data cleared",
        `Deleted records: ${res.data.deleted_count || 0}`
      );
    } catch (error) {
      showToast(
        "error",
        "Clear failed",
        error?.response?.data?.message || "Failed to clear finance data."
      );
    } finally {
      setClearLoading(false);
    }
  };

  const filteredEntries = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return entries;

    return entries.filter((item) => {
      return (
        item.order_number?.toLowerCase().includes(keyword) ||
        item.order_line_id?.toLowerCase().includes(keyword) ||
        item.seller_sku?.toLowerCase().includes(keyword) ||
        item.product_name?.toLowerCase().includes(keyword) ||
        item.adjustment_reason?.toLowerCase().includes(keyword) ||
        item.entry_type?.toLowerCase().includes(keyword)
      );
    });
  }, [entries, search]);

  return (
    <div className="p-4 md:p-6 space-y-6 relative">
      {toast.show && (
        <div className="fixed top-4 right-4 z-50 w-[90%] max-w-sm">
          <div
            className={`rounded-xl shadow-lg p-4 border ${
              toast.type === "success"
                ? "bg-green-50 border-green-200"
                : "bg-red-50 border-red-200"
            }`}
          >
            <h3
              className={`font-semibold ${
                toast.type === "success" ? "text-green-700" : "text-red-700"
              }`}
            >
              {toast.title}
            </h3>
            {toast.message ? (
              <p className="text-sm text-gray-700 mt-1">{toast.message}</p>
            ) : null}
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Finance & Profit</h1>
          <p className="text-gray-500">
            Import Daraz statement CSV and calculate exact per-order profit
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <label
            htmlFor="finance-csv-input"
            className="bg-white border rounded-xl px-4 py-3 cursor-pointer hover:bg-gray-50 text-center"
          >
            {selectedFile ? selectedFile.name : "Choose CSV"}
          </label>

          <input
            id="finance-csv-input"
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={handleFileChange}
          />

          <button
            onClick={handleImport}
            disabled={importLoading}
            className="bg-[#F85506] text-white rounded-xl px-5 py-3 font-semibold disabled:opacity-60"
          >
            {importLoading ? "Importing..." : "Import Statement"}
          </button>

          <button
            onClick={() => setShowClearModal(true)}
            disabled={clearLoading}
            className="bg-red-600 text-white rounded-xl px-5 py-3 font-semibold disabled:opacity-60"
          >
            {clearLoading ? "Clearing..." : "Clear Finance Data"}
          </button>
        </div>
      </div>

      {showClearModal && (
        <div className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold text-gray-800">Clear Finance Data?</h2>
            <p className="text-sm text-gray-600 mt-2">
              This will permanently remove all imported finance records and profit calculations.
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowClearModal(false)}
                className="px-4 py-2 rounded-lg border"
              >
                Cancel
              </button>

              <button
                onClick={handleClearFinanceData}
                disabled={clearLoading}
                className="px-4 py-2 rounded-lg bg-red-600 text-white font-semibold disabled:opacity-60"
              >
                {clearLoading ? "Clearing..." : "Yes, Clear"}
              </button>
            </div>
          </div>
        </div>
      )}

      {pageLoading ? (
        <div className="bg-white rounded-2xl shadow p-6">
          <p className="text-gray-500">Loading finance data...</p>
        </div>
      ) : (
        <>
          <div className="bg-white shadow rounded-2xl p-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold">CSV Import Preview</h2>
                <p className="text-sm text-gray-500">
                  Rows detected: {previewRows}
                </p>
              </div>

              {selectedFile ? (
                <p className="text-sm text-gray-600 break-all">
                  Selected: {selectedFile.name}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white shadow rounded-2xl p-4">
              <h2 className="text-gray-500 text-sm">Orders</h2>
              <p className="text-2xl font-bold">{summary.total_orders}</p>
            </div>

            <div className="bg-white shadow rounded-2xl p-4">
              <h2 className="text-gray-500 text-sm">Adjustments</h2>
              <p className="text-2xl font-bold">{summary.total_adjustments}</p>
            </div>

            <div className="bg-white shadow rounded-2xl p-4">
              <h2 className="text-gray-500 text-sm">Profit Ready Orders</h2>
              <p className="text-2xl font-bold">{summary.profit_ready_orders}</p>
            </div>

            <div className="bg-white shadow rounded-2xl p-4">
              <h2 className="text-gray-500 text-sm">Orders Missing Cost Match</h2>
              <p className="text-2xl font-bold text-red-600">
                {summary.pending_cost_orders}
              </p>
            </div>

            <div className="bg-white shadow rounded-2xl p-4">
              <h2 className="text-gray-500 text-sm">Final Profit</h2>
              <p
                className={`text-2xl font-bold ${
                  Number(summary.final_profit_after_adjustments) >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {money(summary.final_profit_after_adjustments)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            <div className="bg-white shadow rounded-2xl p-4">
              <h2 className="text-gray-500 text-sm">Gross</h2>
              <p className="text-xl font-bold">{money(summary.gross_amount)}</p>
            </div>

            <div className="bg-white shadow rounded-2xl p-4">
              <h2 className="text-gray-500 text-sm">Fees</h2>
              <p className="text-xl font-bold">{money(summary.total_fees)}</p>
            </div>

            <div className="bg-white shadow rounded-2xl p-4">
              <h2 className="text-gray-500 text-sm">Taxes</h2>
              <p className="text-xl font-bold">{money(summary.total_taxes)}</p>
            </div>

            <div className="bg-white shadow rounded-2xl p-4">
              <h2 className="text-gray-500 text-sm">Settlement</h2>
              <p className="text-xl font-bold">{money(summary.net_settlement)}</p>
            </div>

            <div className="bg-white shadow rounded-2xl p-4">
              <h2 className="text-gray-500 text-sm">Order Profit</h2>
              <p className="text-xl font-bold text-green-600">
                {money(summary.net_profit)}
              </p>
            </div>

            <div className="bg-white shadow rounded-2xl p-4">
              <h2 className="text-gray-500 text-sm">Adjustment Impact</h2>
              <p
                className={`text-xl font-bold ${
                  Number(summary.adjustment_impact) >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {money(summary.adjustment_impact)}
              </p>
            </div>
          </div>

          <div className="bg-white shadow rounded-2xl p-4">
            <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-semibold">Finance Entries</h2>
                <p className="text-sm text-gray-500">
                  Real orders and financial adjustments are shown separately
                </p>
              </div>

              <input
                className="border p-3 rounded-lg w-full md:w-80"
                placeholder="Search by order number, SKU, product or reason"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {filteredEntries.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-500 font-medium">No finance records found.</p>
                <p className="text-sm text-gray-400 mt-1">
                  Try a different search or import a statement to begin.
                </p>
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left border-b bg-gray-50">
                      <th className="p-3">Type</th>
                      <th className="p-3">Order</th>
                      <th className="p-3">Product / Reason</th>
                      <th className="p-3 text-right">Settlement</th>
                      <th className="p-3 text-right">Cost</th>
                      <th className="p-3 text-right">Profit</th>
                      <th className="p-3">Match</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEntries.map((item) => (
                      <tr key={item._id} className="border-b align-top hover:bg-gray-50">
                        <td className="p-3">
                          {item.entry_type === "adjustment" ? (
                            <span className="text-xs font-semibold px-2 py-1 rounded bg-yellow-100 text-yellow-800">
                              Adjustment
                            </span>
                          ) : (
                            <span className="text-xs font-semibold px-2 py-1 rounded bg-green-100 text-green-800">
                              Order
                            </span>
                          )}
                        </td>

                        <td className="p-3">
                          <div className="font-semibold">{item.order_number}</div>
                          <div className="text-xs text-gray-500">
                            Line: {item.order_line_id}
                          </div>
                        </td>

                        <td className="p-3">
                          {item.entry_type === "adjustment" ? (
                            <>
                              <div className="font-medium text-amber-700">
                                {item.adjustment_reason || "Financial adjustment"}
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                {item.product_name || "-"}
                              </div>
                              <div className="text-xs text-gray-500">
                                SKU: {item.seller_sku || item.lazada_sku || "-"}
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="font-medium">
                                {item.product_name || "-"}
                              </div>
                              <div className="text-xs text-gray-500">
                                SKU: {item.seller_sku || item.lazada_sku || "-"}
                              </div>
                            </>
                          )}
                        </td>

                        <td className="p-3 font-medium text-right">
                          {money(item.net_settlement)}
                        </td>

                        <td className="p-3 text-right">
                          {item.entry_type === "adjustment"
                            ? "-"
                            : money(item.total_cost || 0)}
                        </td>

                        <td className="p-3 font-semibold text-right">
                          {item.entry_type === "adjustment" ? (
                            <span
                              className={
                                Number(item.net_settlement) >= 0
                                  ? "text-green-600"
                                  : "text-red-600"
                              }
                            >
                              {money(item.net_settlement)}
                            </span>
                          ) : item.net_profit === null ||
                            item.net_profit === undefined ? (
                            <span className="text-red-600">Pending cost</span>
                          ) : (
                            <span
                              className={
                                Number(item.net_profit) >= 0
                                  ? "text-green-600"
                                  : "text-red-600"
                              }
                            >
                              {money(item.net_profit)}
                            </span>
                          )}
                        </td>

                        <td className="p-3">
                          {item.entry_type === "adjustment" ? (
                            <span className="text-yellow-700 text-xs font-semibold">
                              not an order
                            </span>
                          ) : item.profit_ready ? (
                            <span className="text-green-600 text-xs font-semibold">
                              {item.matched_by || "matched"}
                            </span>
                          ) : (
                            <span className="text-red-600 text-xs font-semibold">
                              no cost match
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Finance;