import React, { useEffect, useMemo, useState } from "react";
import { productService } from "../services/productService";
import { transactionService } from "../services/transactionService";
import { categoryService } from "../services/categoryService";
import { Line, Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const pad2 = (n) => String(n).padStart(2, "0");
const isoDateOnly = (d) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

const Reports = () => {
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [categorySales, setCategorySales] = useState({});

  // Search + Filters
  const [txSearch, setTxSearch] = useState("");
  const [txFilter, setTxFilter] = useState("All");

  const [prodSearch, setProdSearch] = useState("");
  const [prodFilter, setProdFilter] = useState("All");

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([
        fetchProducts(),
        fetchTransactions(),
        fetchCategories(),
      ]);
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await productService.getAll();
      const data = Array.isArray(res) ? res : res.data || [];
      setProducts(data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const res = await transactionService.getAll({ type: "sale" });
      const data = Array.isArray(res) ? res : res.data || [];
      setTransactions(data);

      // Category sales
      const salesMap = {};
      data.forEach((tx) => {
        tx.products?.forEach((p) => {
          const category = p.category || "Uncategorized";
          if (!salesMap[category]) salesMap[category] = 0;
          salesMap[category] += (p.quantity || 0) * (p.price || 0);
        });
      });
      setCategorySales(salesMap);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

  const fetchCategories = async () => {
    try {
      await categoryService.getAll();
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  // =====================
  // SUMMARY
  // =====================
  const totalRevenue = useMemo(
    () =>
      transactions.reduce(
        (sum, tx) => sum + (tx.totalAmount || tx.amount || 0),
        0
      ),
    [transactions]
  );

  const totalOrders = useMemo(() => transactions.length, [transactions]);

  const todayIso = isoDateOnly(new Date());

  const todaysTx = useMemo(
    () =>
      transactions.filter((t) => {
        const d = t.date ? isoDateOnly(new Date(t.date)) : "";
        return d === todayIso;
      }),
    [transactions, todayIso]
  );

  const todaysSales = useMemo(
    () =>
      todaysTx.reduce((sum, t) => sum + (t.totalAmount || t.amount || 0), 0),
    [todaysTx]
  );

  const todaysTransactions = useMemo(() => todaysTx.length, [todaysTx]);

  // =====================
  // MONTHLY SALES (LAST 12 MONTHS) — FIXED YEAR+MONTH
  // =====================
  const monthlySales = useMemo(() => {
    const now = new Date();
    const months = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
      const keyYear = d.getFullYear();
      const keyMonth = d.getMonth();

      const label = d.toLocaleString("default", {
        month: "short",
        year: "numeric",
      });

      const total = transactions
        .filter((tx) => {
          if (!tx.date) return false;
          const td = new Date(tx.date);
          return td.getFullYear() === keyYear && td.getMonth() === keyMonth;
        })
        .reduce((acc, tx) => acc + (tx.totalAmount || 0), 0);

      return { label, total };
    });

    return months;
  }, [transactions]);

  const lineData = useMemo(
    () => ({
      labels: monthlySales.map((m) => m.label),
      datasets: [
        {
          label: "Sales Trend (₱)",
          data: monthlySales.map((m) => m.total),
          borderColor: "#111827",
          backgroundColor: "rgba(17, 24, 39, 0.08)",
          tension: 0.3,
        },
      ],
    }),
    [monthlySales]
  );

  const barData = useMemo(
    () => ({
      labels: Object.keys(categorySales),
      datasets: [
        {
          label: "Sales by Category (₱)",
          data: Object.values(categorySales),
          backgroundColor: "#111827",
        },
      ],
    }),
    [categorySales]
  );

  const pieData = useMemo(
    () => ({
      labels: Object.keys(categorySales),
      datasets: [
        {
          label: "Category Share",
          data: Object.values(categorySales),
          backgroundColor: [
            "#111827",
            "#334155",
            "#64748b",
            "#0f766e",
            "#1d4ed8",
            "#b45309",
            "#be123c",
            "#6d28d9",
          ],
        },
      ],
    }),
    [categorySales]
  );

  // =====================
  // FILTERED TABLE DATA
  // =====================
  const filteredTransactions = useMemo(() => {
    const s = txSearch.trim().toLowerCase();

    // ✅ "Today's Transactions" means only today
    const source = todaysTx;

    return source.filter((tx) => {
      const matchSearch =
        !s ||
        String(tx.transactionId || tx._id || "")
          .toLowerCase()
          .includes(s) ||
        String(tx.paymentMethod || "")
          .toLowerCase()
          .includes(s) ||
        String(tx.status || "")
          .toLowerCase()
          .includes(s) ||
        String(tx.type || "")
          .toLowerCase()
          .includes(s);

      const matchFilter = txFilter === "All" || tx.paymentMethod === txFilter;

      return matchSearch && matchFilter;
    });
  }, [todaysTx, txSearch, txFilter]);

  const filteredProducts = useMemo(() => {
    const s = prodSearch.trim().toLowerCase();

    return products.filter((p) => {
      const matchSearch =
        !s ||
        String(p.name || "")
          .toLowerCase()
          .includes(s) ||
        String(p.category || "")
          .toLowerCase()
          .includes(s);

      const matchFilter =
        prodFilter === "All"
          ? true
          : prodFilter === "Available"
          ? Number(p.quantity) > 0
          : Number(p.quantity) === 0;

      return matchSearch && matchFilter;
    });
  }, [products, prodSearch, prodFilter]);

  return (
    <div className="bg-body-tertiary min-vh-100">
      <div className="container py-4 py-md-5" style={{ maxWidth: 1200 }}>
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
          <div>
            <h1 className="h4 fw-semibold mb-1">Reports</h1>
            <p className="text-secondary mb-0">
              Sales, inventory, and category analytics.
            </p>
          </div>

          <button
            className="btn btn-outline-dark rounded-3"
            onClick={async () => {
              setLoading(true);
              await Promise.all([fetchProducts(), fetchTransactions()]);
              setLoading(false);
            }}
            disabled={loading}
          >
            <i className="bi bi-arrow-clockwise me-2" />
            Refresh
          </button>
        </div>

        {/* Summary */}
        <div className="row g-3 mb-4">
          <div className="col-12 col-md-6 col-lg-3">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <div className="d-flex align-items-start justify-content-between">
                  <div>
                    <div className="text-secondary small">Total Revenue</div>
                    <div className="h4 fw-semibold mb-0">
                      ₱{totalRevenue.toFixed(2)}
                    </div>
                    <div className="text-secondary small mt-1">
                      All recorded sales
                    </div>
                  </div>
                  <div
                    className="rounded-circle bg-light border d-flex align-items-center justify-content-center"
                    style={{ width: 44, height: 44 }}
                  >
                    <i className="bi bi-cash-coin text-secondary" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <div className="d-flex align-items-start justify-content-between">
                  <div>
                    <div className="text-secondary small">Total Orders</div>
                    <div className="h4 fw-semibold mb-0">{totalOrders}</div>
                    <div className="text-secondary small mt-1">
                      Completed sales records
                    </div>
                  </div>
                  <div
                    className="rounded-circle bg-light border d-flex align-items-center justify-content-center"
                    style={{ width: 44, height: 44 }}
                  >
                    <i className="bi bi-receipt text-secondary" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <div className="d-flex align-items-start justify-content-between">
                  <div>
                    <div className="text-secondary small">Today’s Sales</div>
                    <div className="h4 fw-semibold mb-0">
                      ₱{todaysSales.toFixed(2)}
                    </div>
                    <div className="text-secondary small mt-1">{todayIso}</div>
                  </div>
                  <div
                    className="rounded-circle bg-light border d-flex align-items-center justify-content-center"
                    style={{ width: 44, height: 44 }}
                  >
                    <i className="bi bi-graph-up-arrow text-secondary" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <div className="d-flex align-items-start justify-content-between">
                  <div>
                    <div className="text-secondary small">
                      Transactions Today
                    </div>
                    <div className="h4 fw-semibold mb-0">
                      {todaysTransactions}
                    </div>
                    <div className="text-secondary small mt-1">
                      Completed today
                    </div>
                  </div>
                  <div
                    className="rounded-circle bg-light border d-flex align-items-center justify-content-center"
                    style={{ width: 44, height: 44 }}
                  >
                    <i className="bi bi-clock-history text-secondary" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="card border-0 shadow-sm rounded-4 mb-4">
          <div className="card-body p-4">
            <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-3">
              <div>
                <h2 className="h6 fw-semibold mb-1">Today’s Transactions</h2>
                <p className="text-secondary small mb-0">
                  Search and filter today’s sales only.
                </p>
              </div>

              <div className="row g-2" style={{ minWidth: 420 }}>
                <div className="col-12 col-md-7">
                  <label className="form-label small text-secondary mb-1">
                    Search
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <i className="bi bi-search" />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Order #, payment, status..."
                      value={txSearch}
                      onChange={(e) => setTxSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="col-12 col-md-5">
                  <label className="form-label small text-secondary mb-1">
                    Payment
                  </label>
                  <select
                    className="form-select"
                    value={txFilter}
                    onChange={(e) => setTxFilter(e.target.value)}
                  >
                    <option value="All">All</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="digital wallet">Digital Wallet</option>
                  </select>
                </div>
              </div>
            </div>

            <div
              className="table-responsive"
              style={{ maxHeight: 320, overflow: "auto" }}
            >
              <table className="table align-middle mb-0">
                <thead
                  className="table-light"
                  style={{ position: "sticky", top: 0, zIndex: 1 }}
                >
                  <tr className="text-secondary small">
                    <th>Order #</th>
                    <th>Time</th>
                    <th className="text-end">Items</th>
                    <th>Payment</th>
                    <th className="text-end">Total (₱)</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((tx) => {
                    const time = tx.date
                      ? new Date(tx.date).toLocaleTimeString("en-PH", {
                          timeZone: "Asia/Manila",
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                          hour12: true,
                        })
                      : "—";

                    const items =
                      tx.products?.reduce(
                        (sum, p) => sum + (p.quantity || 0),
                        0
                      ) || 0;

                    return (
                      <tr key={tx.transactionId || tx._id}>
                        <td className="fw-semibold">
                          {tx.transactionId || tx._id}
                        </td>
                        <td className="small">{time}</td>
                        <td className="text-end">{items}</td>
                        <td className="small">{tx.paymentMethod || "—"}</td>
                        <td className="text-end fw-semibold">
                          {Number(tx.totalAmount || 0).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                  {filteredTransactions.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center text-secondary py-4"
                      >
                        No transactions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Inventory Table */}
        <div className="card border-0 shadow-sm rounded-4 mb-4">
          <div className="card-body p-4">
            <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-3">
              <div>
                <h2 className="h6 fw-semibold mb-1">Inventory Status</h2>
                <p className="text-secondary small mb-0">
                  Quick view of in-stock and out-of-stock items.
                </p>
              </div>

              <div className="row g-2" style={{ minWidth: 420 }}>
                <div className="col-12 col-md-7">
                  <label className="form-label small text-secondary mb-1">
                    Search
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <i className="bi bi-search" />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Product or category..."
                      value={prodSearch}
                      onChange={(e) => setProdSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="col-12 col-md-5">
                  <label className="form-label small text-secondary mb-1">
                    Status
                  </label>
                  <select
                    className="form-select"
                    value={prodFilter}
                    onChange={(e) => setProdFilter(e.target.value)}
                  >
                    <option value="All">All</option>
                    <option value="Available">Available</option>
                    <option value="Out">Out of Stock</option>
                  </select>
                </div>
              </div>
            </div>

            <div
              className="table-responsive"
              style={{ maxHeight: 320, overflow: "auto" }}
            >
              <table className="table align-middle mb-0">
                <thead
                  className="table-light"
                  style={{ position: "sticky", top: 0, zIndex: 1 }}
                >
                  <tr className="text-secondary small">
                    <th>Product</th>
                    <th>Category</th>
                    <th className="text-end">Stock</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => {
                    const inStock = Number(p.quantity) > 0;
                    return (
                      <tr key={p._id}>
                        <td className="fw-semibold">{p.name}</td>
                        <td className="small text-secondary">
                          {p.category || "—"}
                        </td>
                        <td className="text-end">{p.quantity}</td>
                        <td>
                          <span
                            className={`badge ${
                              inStock ? "text-bg-success" : "text-bg-danger"
                            }`}
                          >
                            {inStock ? "Available" : "Out of Stock"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center text-secondary py-4"
                      >
                        No products found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="row g-3">
          <div className="col-12">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-4">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h2 className="h6 fw-semibold mb-0">Monthly Sales Trend</h2>
                </div>

                <div style={{ height: 320 }}>
                  <Line
                    data={lineData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { position: "top" } },
                      scales: { y: { beginAtZero: true } },
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-7">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <h2 className="h6 fw-semibold mb-3">Sales by Category</h2>
                <div style={{ height: 320 }}>
                  <Bar
                    data={barData}
                    options={{ responsive: true, maintainAspectRatio: false }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <h2 className="h6 fw-semibold mb-3">Category Share</h2>
                <div style={{ height: 320 }}>
                  <Pie
                    data={pieData}
                    options={{ responsive: true, maintainAspectRatio: false }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {loading && (
          <div className="text-center text-secondary small mt-4">
            Loading data...
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
