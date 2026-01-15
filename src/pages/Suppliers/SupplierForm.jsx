import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supplierService } from "../../services/supplierService";

const SupplierForm = () => {
  const { id } = useParams();
  const isEdit = useMemo(() => Boolean(id), [id]);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: "",
  });

  const [loading, setLoading] = useState(false); // saving
  const [pageLoading, setPageLoading] = useState(false); // fetching supplier
  const [error, setError] = useState("");

  useEffect(() => {
    if (isEdit) fetchSupplier();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchSupplier = async () => {
    setPageLoading(true);
    setError("");
    try {
      const response = await supplierService.getById(id);
      const s = response?.data || {};

      setFormData({
        name: s.name || "",
        contactPerson: s.contactPerson || "",
        email: s.email || "",
        phone: s.phone || "",
        address: s.address || "",
      });
    } catch (err) {
      setError("Error loading supplier");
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

    if (!formData.name.trim()) {
      setLoading(false);
      setError("Supplier name is required.");
      return;
    }

    try {
      const payload = {
        ...formData,
        name: formData.name.trim(),
        contactPerson: formData.contactPerson.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
      };

      if (isEdit) await supplierService.update(id, payload);
      else await supplierService.create(payload);

      navigate("/suppliers");
    } catch (err) {
      setError(err.response?.data?.message || "Error saving supplier");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-body-tertiary min-vh-100">
      <div className="container py-4 py-md-5" style={{ maxWidth: 900 }}>
        {/* Header */}
        <div className="d-flex align-items-start justify-content-between gap-3 mb-4">
          <div>
            <h1 className="h4 fw-semibold mb-1">
              {isEdit ? "Edit Supplier" : "Add New Supplier"}
            </h1>
            <p className="text-secondary mb-0">
              Keep supplier contact details up to date.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline-dark rounded-3"
            onClick={() => navigate("/suppliers")}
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
                <div className="text-secondary mt-3">Loading supplier...</div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  {/* Supplier name */}
                  <div className="col-12">
                    <label className="form-label">
                      Supplier Name <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g., ABC Trading"
                      disabled={loading}
                      required
                    />
                  </div>

                  {/* Contact person (optional) */}
                  <div className="col-12 col-md-6">
                    <label className="form-label">Contact Person</label>
                    <input
                      className="form-control"
                      name="contactPerson"
                      value={formData.contactPerson}
                      onChange={handleChange}
                      placeholder="e.g., Juan Dela Cruz"
                      disabled={loading}
                    />
                  </div>

                  {/* Email */}
                  <div className="col-12 col-md-6">
                    <label className="form-label">Email</label>
                    <input
                      className="form-control"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="name@example.com"
                      disabled={loading}
                    />
                  </div>

                  {/* Phone */}
                  <div className="col-12 col-md-6">
                    <label className="form-label">Phone</label>
                    <input
                      className="form-control"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="e.g., 09xxxxxxxxx"
                      disabled={loading}
                    />
                  </div>

                  {/* Address */}
                  <div className="col-12 col-md-6">
                    <label className="form-label">Address</label>
                    <input
                      className="form-control"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Street / City / Province"
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="d-flex justify-content-end gap-2 mt-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-3"
                    onClick={() => navigate("/suppliers")}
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

export default SupplierForm;
