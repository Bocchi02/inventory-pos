import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { categoryService } from "../../services/categoryService";

const CategoryForm = () => {
  const { id } = useParams();
  const isEdit = useMemo(() => Boolean(id), [id]);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ name: "", description: "" });

  const [loading, setLoading] = useState(false); // saving
  const [pageLoading, setPageLoading] = useState(false); // fetching category
  const [error, setError] = useState("");

  useEffect(() => {
    if (isEdit) fetchCategory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchCategory = async () => {
    setPageLoading(true);
    setError("");
    try {
      const response = await categoryService.getById(id);
      setFormData({
        name: response?.data?.name || "",
        description: response?.data?.description || "",
      });
    } catch (err) {
      setError("Error loading category");
    } finally {
      setPageLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // simple validation
    if (!formData.name.trim()) {
      setLoading(false);
      setError("Category name is required.");
      return;
    }

    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
      };

      if (isEdit) await categoryService.update(id, payload);
      else await categoryService.create(payload);

      navigate("/categories");
    } catch (err) {
      setError(err.response?.data?.message || "Error saving category");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-body-tertiary min-vh-100">
      <div className="container py-4 py-md-5" style={{ maxWidth: 800 }}>
        {/* Header */}
        <div className="d-flex align-items-start justify-content-between gap-3 mb-4">
          <div>
            <h1 className="h4 fw-semibold mb-1">
              {isEdit ? "Edit Category" : "Add New Category"}
            </h1>
            <p className="text-secondary mb-0">
              Keep category names short and consistent.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline-dark rounded-3"
            onClick={() => navigate("/categories")}
            disabled={loading || pageLoading}
          >
            <i className="bi bi-arrow-left me-2" />
            Back
          </button>
        </div>

        {/* Card */}
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-4 p-md-5">
            {error && (
              <div className="alert alert-danger py-2 small mb-4" role="alert">
                {error}
              </div>
            )}

            {pageLoading ? (
              <div className="text-center py-5">
                <div className="spinner-border" role="status" />
                <div className="text-secondary mt-3">Loading category...</div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {/* Category Name */}
                <div className="mb-3">
                  <label className="form-label">
                    Category Name <span className="text-danger">*</span>
                  </label>
                  <input
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., Accessories"
                    disabled={loading}
                    required
                  />
                </div>

                {/* Description */}
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Optional short description"
                    rows={3}
                    disabled={loading}
                  />
                </div>

                {/* Actions */}
                <div className="d-flex justify-content-end gap-2 mt-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-3"
                    onClick={() => navigate("/categories")}
                    disabled={loading}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-dark rounded-3"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Saving...
                      </>
                    ) : isEdit ? (
                      <>
                        <i className="bi bi-check2 me-2" />
                        Update
                      </>
                    ) : (
                      <>
                        <i className="bi bi-plus-lg me-2" />
                        Create
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryForm;
