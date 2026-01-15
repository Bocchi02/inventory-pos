import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { categoryService } from "../../services/categoryService";

const CategoryList = () => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await categoryService.getAll();
      setCategories(response.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load categories.");
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return categories;
    return categories.filter((cat) =>
      (cat.name || "").toLowerCase().includes(term)
    );
  }, [categories, searchTerm]);

  const handleDelete = async (id) => {
    const ok = window.confirm("Are you sure you want to delete this category?");
    if (!ok) return;

    setDeletingId(id);
    try {
      await categoryService.delete(id);
      setCategories((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      alert("Error deleting category");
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
            <h1 className="h4 fw-semibold mb-1">Categories</h1>
            <p className="text-secondary mb-0">
              Organize products by grouping them into categories.
            </p>
          </div>

          <div className="d-flex gap-2 flex-wrap">
            <button
              className="btn btn-outline-dark rounded-3"
              onClick={fetchCategories}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise me-2" />
              Refresh
            </button>

            {/* ✅ Correct route */}
            <button
              className="btn btn-dark rounded-3"
              onClick={() => navigate("/categories/new")}
            >
              <i className="bi bi-plus-lg me-2" />
              Add New Category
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
                placeholder="Search categories..."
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
                <div className="text-secondary mt-3">Loading categories...</div>
              </div>
            ) : filteredCategories.length === 0 ? (
              <div className="text-center py-5">
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-circle bg-light border mb-3"
                  style={{ width: 56, height: 56 }}
                >
                  <i className="bi bi-tags fs-4 text-secondary" />
                </div>
                <h2 className="h6 fw-semibold mb-1">No categories found</h2>
                <p className="text-secondary mb-3">
                  Try a different search or create your first category.
                </p>
                <button
                  className="btn btn-dark rounded-3"
                  onClick={() => navigate("/categories/new")}
                >
                  <i className="bi bi-plus-lg me-2" />
                  Add Category
                </button>
              </div>
            ) : (
              <div className="row g-3">
                {filteredCategories.map((cat) => (
                  <div className="col-12 col-md-6 col-lg-4" key={cat._id}>
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                      <div className="card-body p-3 p-md-4">
                        <div className="d-flex align-items-start justify-content-between gap-2">
                          <div>
                            <h3 className="h6 fw-semibold mb-1">{cat.name}</h3>
                            <p className="text-secondary small mb-0">
                              {cat.description || "No description"}
                            </p>
                          </div>
                          <span className="badge text-bg-light border">
                            Category
                          </span>
                        </div>

                        <div className="d-flex gap-2 mt-3">
                          <button
                            className="btn btn-outline-dark btn-sm rounded-3 flex-grow-1"
                            onClick={() =>
                              navigate(`/categories/${cat._id}/edit`)
                            }
                          >
                            <i className="bi bi-pencil-square me-2" />
                            Edit
                          </button>

                          <button
                            className="btn btn-outline-danger btn-sm rounded-3 flex-grow-1"
                            onClick={() => handleDelete(cat._id)}
                            disabled={deletingId === cat._id}
                          >
                            {deletingId === cat._id ? (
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

export default CategoryList;
