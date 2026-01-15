import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supplierService } from "../../services/supplierService";

const SupplierList = () => {
  const navigate = useNavigate();

  const [suppliers, setSuppliers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSuppliers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchSuppliers = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await supplierService.getAll();
      setSuppliers(response.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load suppliers.");
    } finally {
      setLoading(false);
    }
  };

  // Live filter
  const filteredSuppliers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return suppliers;

    return suppliers.filter((s) => (s.name || "").toLowerCase().includes(term));
  }, [suppliers, searchTerm]);

  const handleDelete = async (id) => {
    const ok = window.confirm("Are you sure you want to delete this supplier?");
    if (!ok) return;

    setDeletingId(id);
    try {
      await supplierService.delete(id);
      setSuppliers((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      alert("Error deleting supplier");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-body-tertiary min-vh-100">
      <div className="container py-4 py-md-5">
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
          <div>
            <h1 className="h4 fw-semibold mb-1">Suppliers</h1>
            <p className="text-secondary mb-0">
              Manage supplier details and contact information.
            </p>
          </div>

          <div className="d-flex gap-2 flex-wrap">
            <button
              className="btn btn-outline-dark rounded-3"
              onClick={fetchSuppliers}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise me-2" />
              Refresh
            </button>

            {/* ✅ Correct route */}
            <button
              className="btn btn-dark rounded-3"
              onClick={() => navigate("/suppliers/new")}
            >
              <i className="bi bi-plus-lg me-2" />
              Add New Supplier
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="card border-0 shadow-sm rounded-4 mb-3">
          <div className="card-body p-3 p-md-4">
            <label className="form-label small text-secondary">Search</label>
            <div className="input-group">
              <span className="input-group-text bg-white">
                <i className="bi bi-search" />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search suppliers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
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

        {/* Content */}
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-3 p-md-4">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border" role="status" />
                <div className="text-secondary mt-3">Loading suppliers...</div>
              </div>
            ) : filteredSuppliers.length === 0 ? (
              <div className="text-center py-5">
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-circle bg-light border mb-3"
                  style={{ width: 56, height: 56 }}
                >
                  <i className="bi bi-truck fs-4 text-secondary" />
                </div>
                <h2 className="h6 fw-semibold mb-1">No suppliers found</h2>
                <p className="text-secondary mb-3">
                  Try a different search or add your first supplier.
                </p>
                <button
                  className="btn btn-dark rounded-3"
                  onClick={() => navigate("/suppliers/new")}
                >
                  <i className="bi bi-plus-lg me-2" />
                  Add Supplier
                </button>
              </div>
            ) : (
              <div className="row g-3">
                {filteredSuppliers.map((s) => (
                  <div className="col-12 col-md-6 col-lg-4" key={s._id}>
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                      <div className="card-body p-3 p-md-4">
                        <div className="d-flex align-items-start justify-content-between gap-2">
                          <div>
                            <h3 className="h6 fw-semibold mb-1">{s.name}</h3>
                            <p className="text-secondary small mb-0">
                              {s.address || "No address"}
                            </p>
                          </div>

                          <span className="badge text-bg-light border">
                            Supplier
                          </span>
                        </div>

                        <div className="mt-3 small">
                          <div className="text-secondary">Email</div>
                          <div className="fw-semibold text-break">
                            {s.email || "—"}
                          </div>

                          <div className="text-secondary mt-2">Phone</div>
                          <div className="fw-semibold">{s.phone || "—"}</div>
                        </div>

                        <div className="d-flex gap-2 mt-3">
                          <button
                            className="btn btn-outline-dark btn-sm rounded-3 flex-grow-1"
                            onClick={() => navigate(`/suppliers/${s._id}/edit`)}
                          >
                            <i className="bi bi-pencil-square me-2" />
                            Edit
                          </button>

                          <button
                            className="btn btn-outline-danger btn-sm rounded-3 flex-grow-1"
                            onClick={() => handleDelete(s._id)}
                            disabled={deletingId === s._id}
                          >
                            {deletingId === s._id ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2" />
                                Deleting
                              </>
                            ) : (
                              <>
                                <i className="bi bi-trash3 me-2" />
                                Delete
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupplierList;
