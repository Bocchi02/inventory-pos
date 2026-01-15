import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { transactionService } from "../../services/transactionService";

const formatDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "—" : d.toLocaleDateString();
};

const badgeForStatus = (status) => {
  switch ((status || "").toLowerCase()) {
    case "completed":
      return "text-bg-success";
    case "pending":
      return "text-bg-warning";
    case "cancelled":
      return "text-bg-danger";
    default:
      return "text-bg-light";
  }
};

const badgeForType = (type) => {
  switch ((type || "").toLowerCase()) {
    case "in":
      return "text-bg-success-subtle border";
    case "out":
      return "text-bg-danger-subtle border";
    case "sale":
      return "text-bg-primary-subtle border";
    default:
      return "text-bg-light border";
  }
};

const TransactionList = () => {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchTransactions("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      fetchTransactions(searchTerm);
    }, 350);

    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  const fetchTransactions = async (term) => {
    setLoading(true);
    setError("");
    try {
      const query = {};
      if (term?.trim()) query.search = term.trim();

      const res = await transactionService.getAll(query);
      setTransactions(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load transactions.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const ok = window.confirm(
      "Are you sure you want to delete this transaction?"
    );
    if (!ok) return;

    setDeletingId(id);
    try {
      await transactionService.delete(id);
      await fetchTransactions(searchTerm);
    } catch (err) {
      alert("Error deleting transaction");
    } finally {
      setDeletingId(null);
    }
  };

  const totalCount = useMemo(() => transactions.length, [transactions]);

  return (
    <div className="bg-body-tertiary min-vh-100">
      <div className="container py-4 py-md-5">
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
          <div>
            <h1 className="h4 fw-semibold mb-1">Transactions</h1>
            <p className="text-secondary mb-0">
              Track inventory movements and sales records.
            </p>
          </div>

          <div className="d-flex gap-2 flex-wrap">
            <button
              className="btn btn-outline-dark rounded-3"
              onClick={() => fetchTransactions(searchTerm)}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise me-2" />
              Refresh
            </button>

            {/* ✅ Correct route */}
            <button
              className="btn btn-dark rounded-3"
              onClick={() => navigate("/transactions/create")}
            >
              <i className="bi bi-plus-lg me-2" />
              Add Transaction
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="card border-0 shadow-sm rounded-4 mb-3">
          <div className="card-body p-3 p-md-4">
            <div className="row g-2 align-items-end">
              <div className="col-12 col-md-8">
                <label className="form-label small text-secondary">
                  Search
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-white">
                    <i className="bi bi-search" />
                  </span>
                  <input
                    className="form-control"
                    type="text"
                    placeholder="Search by ID, product, notes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="col-12 col-md-4 d-flex justify-content-md-end">
                <span className="badge text-bg-light border px-3 py-2">
                  Total: <span className="fw-semibold">{totalCount}</span>
                </span>
              </div>
            </div>

            {searchTerm && (
              <div className="d-flex justify-content-end mt-2">
                <button
                  className="btn btn-sm btn-link text-decoration-none px-0"
                  onClick={() => setSearchTerm("")}
                >
                  Clear
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-3 p-md-4">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border" role="status" />
                <div className="text-secondary mt-3">
                  Loading transactions...
                </div>
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-5">
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-circle bg-light border mb-3"
                  style={{ width: 56, height: 56 }}
                >
                  <i className="bi bi-receipt fs-4 text-secondary" />
                </div>
                <h2 className="h6 fw-semibold mb-1">No transactions found</h2>
                <p className="text-secondary mb-3">
                  Try a different search or add a new transaction.
                </p>
                <button
                  className="btn btn-dark rounded-3"
                  onClick={() => navigate("/transactions/create")}
                >
                  <i className="bi bi-plus-lg me-2" />
                  Add Transaction
                </button>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr className="text-secondary small">
                      <th style={{ minWidth: 160 }}>ID</th>
                      <th style={{ width: 110 }}>Type</th>
                      <th style={{ width: 140 }} className="text-end">
                        Total
                      </th>
                      <th style={{ width: 160 }}>Payment</th>
                      <th style={{ width: 140 }}>Status</th>
                      <th style={{ width: 140 }}>Date</th>
                      <th style={{ width: 170 }} className="text-end">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((t) => (
                      <tr key={t._id}>
                        <td className="small">
                          <span className="fw-semibold">{t._id}</span>
                        </td>

                        <td>
                          <span className={`badge ${badgeForType(t.type)}`}>
                            {(t.type || "—").toUpperCase()}
                          </span>
                        </td>

                        <td className="text-end fw-semibold">
                          ₱{Number(t.totalAmount || 0).toFixed(2)}
                        </td>

                        <td className="small">{t.paymentMethod || "—"}</td>

                        <td>
                          <span className={`badge ${badgeForStatus(t.status)}`}>
                            {t.status || "—"}
                          </span>
                        </td>

                        <td className="small">{formatDate(t.date)}</td>

                        <td className="text-end">
                          <div className="d-inline-flex gap-2">
                            {/* Optional: Edit (if you have edit route/page) */}
                            <button
                              className="btn btn-sm btn-outline-dark rounded-3"
                              onClick={() =>
                                navigate(`/transactions/${t._id}/edit`)
                              }
                            >
                              <i className="bi bi-pencil-square" />
                            </button>

                            <button
                              className="btn btn-sm btn-outline-danger rounded-3"
                              onClick={() => handleDelete(t._id)}
                              disabled={deletingId === t._id}
                              title="Delete"
                            >
                              {deletingId === t._id ? (
                                <span className="spinner-border spinner-border-sm" />
                              ) : (
                                <i className="bi bi-trash3" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="text-secondary small mt-3">
                  Tip: Use search to find by transaction ID or product keyword
                  (if your backend supports it).
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionList;
