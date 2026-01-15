import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";

const ProductForm = () => {
  const { id } = useParams();
  const isEdit = useMemo(() => Boolean(id), [id]);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    quantity: "",
    category: "",
    sku: "",
    imageUrl: "", // base64 string
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);
  const [error, setError] = useState("");
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    fetchCategories();
    if (isEdit) fetchProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchCategories = async () => {
    try {
      const response = await categoryService.getAll();
      setCategories(response.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProduct = async () => {
    setPageLoading(true);
    setError("");
    try {
      const res = await productService.getById(id);
      const product = res.data;

      setFormData({
        name: product?.name || "",
        description: product?.description || "",
        price: product?.price ?? "",
        quantity: product?.quantity ?? "",
        category: product?.category || "",
        sku: product?.sku || "",
        imageUrl: product?.imageUrl || "",
      });

      setPreviewImage(product?.imageUrl || null);
    } catch (err) {
      setError("Error loading product");
    } finally {
      setPageLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    // file upload -> base64 preview
    if (name === "imageUrl" && files?.[0]) {
      const file = files[0];

      // Optional: small guard (avoid huge images)
      const maxSizeMb = 2;
      if (file.size > maxSizeMb * 1024 * 1024) {
        setError(`Image too large. Max ${maxSizeMb}MB.`);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result;
        setFormData((prev) => ({ ...prev, imageUrl: base64 }));
        setPreviewImage(base64);
      };
      reader.readAsDataURL(file);
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    setError("");
  };

  const removeImage = () => {
    setFormData((prev) => ({ ...prev, imageUrl: "" }));
    setPreviewImage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Safer parsing
    const priceNum = Number(formData.price);
    const qtyNum = Number(formData.quantity);

    if (!formData.name.trim()) {
      setLoading(false);
      setError("Product name is required.");
      return;
    }

    if (!formData.category) {
      setLoading(false);
      setError("Category is required.");
      return;
    }

    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setLoading(false);
      setError("Price must be a valid number (0 or higher).");
      return;
    }

    if (!Number.isInteger(qtyNum) || qtyNum < 0) {
      setLoading(false);
      setError("Quantity must be a whole number (0 or higher).");
      return;
    }

    try {
      const payload = {
        ...formData,
        price: priceNum,
        quantity: qtyNum,
        name: formData.name.trim(),
        sku: formData.sku.trim(),
        description: formData.description.trim(),
      };

      if (isEdit) await productService.update(id, payload);
      else await productService.create(payload);

      navigate("/products");
    } catch (err) {
      setError(err.response?.data?.message || "Error saving product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-body-tertiary min-vh-100">
      <div className="container py-4 py-md-5" style={{ maxWidth: 960 }}>
        {/* Header */}
        <div className="d-flex align-items-start justify-content-between gap-3 mb-4">
          <div>
            <h1 className="h4 fw-semibold mb-1">
              {isEdit ? "Edit Product" : "Add New Product"}
            </h1>
            <p className="text-secondary mb-0">
              Fill out the details below. Fields marked with * are required.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline-dark rounded-3"
            onClick={() => navigate("/products")}
            disabled={loading || pageLoading}
          >
            <i className="bi bi-arrow-left me-2" />
            Back
          </button>
        </div>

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
                <div className="text-secondary mt-3">Loading product...</div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  {/* Name */}
                  <div className="col-12">
                    <label className="form-label">
                      Name <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g., Wireless Mouse"
                      disabled={loading}
                      required
                    />
                  </div>

                  {/* Description */}
                  <div className="col-12">
                    <label className="form-label">Description</label>
                    <textarea
                      className="form-control"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Short description (optional)"
                      rows={3}
                      disabled={loading}
                    />
                  </div>

                  {/* Price */}
                  <div className="col-12 col-md-6">
                    <label className="form-label">
                      Price <span className="text-danger">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text">₱</span>
                      <input
                        className="form-control"
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        disabled={loading}
                        required
                      />
                    </div>
                  </div>

                  {/* Quantity */}
                  <div className="col-12 col-md-6">
                    <label className="form-label">
                      Quantity <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      type="number"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleChange}
                      placeholder="0"
                      min="0"
                      step="1"
                      disabled={loading}
                      required
                    />
                  </div>

                  {/* Category */}
                  <div className="col-12 col-md-6">
                    <label className="form-label">
                      Category <span className="text-danger">*</span>
                    </label>
                    <select
                      className="form-select"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      disabled={loading}
                      required
                    >
                      <option value="">Select category</option>
                      {categories.map((c) => (
                        <option key={c._id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* SKU */}
                  <div className="col-12 col-md-6">
                    <label className="form-label">
                      SKU <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control"
                      name="sku"
                      value={formData.sku}
                      onChange={handleChange}
                      placeholder="e.g., SKU-00123"
                      disabled={loading}
                      required
                    />
                  </div>

                  {/* Image */}
                  <div className="col-12">
                    <label className="form-label">Product Image</label>

                    <div className="d-flex flex-column flex-md-row gap-3 align-items-md-start">
                      <div className="flex-grow-1">
                        <input
                          className="form-control"
                          type="file"
                          accept="image/*"
                          name="imageUrl"
                          onChange={handleChange}
                          disabled={loading}
                        />
                        <div className="form-text">
                          Optional. Max 2MB recommended.
                        </div>
                      </div>

                      <div
                        className="border rounded-4 bg-white d-flex align-items-center justify-content-center overflow-hidden"
                        style={{ width: 180, height: 140 }}
                      >
                        {previewImage ? (
                          <img
                            src={previewImage}
                            alt="Preview"
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                          />
                        ) : (
                          <div className="text-secondary small text-center px-3">
                            No image preview
                          </div>
                        )}
                      </div>
                    </div>

                    {previewImage && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-3 mt-3"
                        onClick={removeImage}
                        disabled={loading}
                      >
                        <i className="bi bi-trash3 me-2" />
                        Remove image
                      </button>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="d-flex justify-content-end gap-2 mt-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-3"
                    onClick={() => navigate("/products")}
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
                      "Update Product"
                    ) : (
                      "Create Product"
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

export default ProductForm;
