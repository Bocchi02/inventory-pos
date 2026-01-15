import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";

const LOW_STOCK_THRESHOLD = 10;

const ProductList = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  // --- Fetch categories once
  useEffect(() => {
    fetchCategories();
  }, []);

  // --- Fetch products with debounce (search/category changes)
  useEffect(() => {
    const t = setTimeout(() => {
      fetchProducts();
    }, 350); // debounce

    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, selectedCategory]);

  const fetchCategories = async () => {
    try {
      const res = await categoryService.getAll();
      setCategories(res.data || []);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    setError("");

    try {
      const query = {};
      if (searchTerm.trim()) query.search = searchTerm.trim();
      if (selectedCategory) query.category = selectedCategory;

      const res = await productService.getAll(query);
      setProducts(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const ok = window.confirm("Delete this product?");
    if (!ok) return;

    setDeletingId(id);
    try {
      await productService.delete(id);
      await fetchProducts();
    } catch (err) {
      alert("Error deleting product");
    } finally {
      setDeletingId(null);
    }
  };

  const totalLowStock = useMemo(
    () =>
      products.filter((p) => Number(p.quantity) < LOW_STOCK_THRESHOLD).length,
    [products]
  );

  return (
    <div className="bg-body-tertiary min-vh-100">
      <div className="container py-4 py-md-5">
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
          <div>
            <h1 className="h4 fw-semibold mb-1">Products</h1>
            <p className="text-secondary mb-0">
              Manage your inventory items and stock levels.
            </p>
          </div>

          <div className="d-flex gap-2 flex-wrap">
            <button
              className="btn btn-outline-dark rounded-3"
              onClick={fetchProducts}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise me-2" />
              Refresh
            </button>

            {/* ✅ Correct route for Add Product */}
            <button
              className="btn btn-dark rounded-3"
              onClick={() => navigate("/products/new")}
            >
              <i className="bi bi-plus-lg me-2" />
              Add Product
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="card border-0 shadow-sm rounded-4 mb-3">
          <div className="card-body p-3 p-md-4">
            <div className="row g-2 g-md-3 align-items-end">
              <div className="col-12 col-md-6">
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
                    placeholder="Search by name, SKU, etc."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label small text-secondary">
                  Category
                </label>
                <select
                  className="form-select"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12 col-md-2">
                <div className="d-flex justify-content-md-end">
                  <span className="badge text-bg-light border px-3 py-2">
                    Low stock:{" "}
                    <span className="fw-semibold">{totalLowStock}</span>
                  </span>
                </div>
              </div>
            </div>

            {(searchTerm || selectedCategory) && (
              <div className="d-flex justify-content-end mt-3">
                <button
                  className="btn btn-sm btn-link text-decoration-none px-0"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("");
                  }}
                >
                  Clear filters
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
                <div className="text-secondary mt-3">Loading products...</div>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-5">
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-circle bg-light border mb-3"
                  style={{ width: 56, height: 56 }}
                >
                  <i className="bi bi-box-seam fs-4 text-secondary" />
                </div>
                <h2 className="h6 fw-semibold mb-1">No products found</h2>
                <p className="text-secondary mb-3">
                  Try changing your search or add a new product.
                </p>
                <button
                  className="btn btn-dark rounded-3"
                  onClick={() => navigate("/products/new")}
                >
                  <i className="bi bi-plus-lg me-2" />
                  Add Product
                </button>
              </div>
            ) : (
              <div className="row g-3">
                {products.map((p) => {
                  const qty = Number(p.quantity) || 0;
                  const lowStock = qty < LOW_STOCK_THRESHOLD;

                  return (
                    <div className="col-12 col-md-6 col-lg-4" key={p._id}>
                      <div className="card border-0 shadow-sm rounded-4 h-100">
                        {/* Image */}
                        <div
                          className="bg-white border-bottom rounded-top-4 overflow-hidden d-flex align-items-center justify-content-center"
                          style={{ height: 160 }}
                        >
                          {p.imageUrl ? (
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <div className="text-secondary small">No image</div>
                          )}
                        </div>

                        <div className="card-body p-3 p-md-4">
                          <div className="d-flex align-items-start justify-content-between gap-2">
                            <div>
                              <h3 className="h6 fw-semibold mb-1">{p.name}</h3>
                              <div className="text-secondary small">
                                SKU:{" "}
                                <span className="fw-semibold">{p.sku}</span>
                              </div>
                            </div>

                            {lowStock ? (
                              <span className="badge text-bg-warning-subtle border">
                                Low stock
                              </span>
                            ) : (
                              <span className="badge text-bg-light border">
                                In stock
                              </span>
                            )}
                          </div>

                          <div className="mt-3 d-flex justify-content-between">
                            <div>
                              <div className="text-secondary small">Price</div>
                              <div className="fw-semibold">
                                ₱{Number(p.price || 0).toFixed(2)}
                              </div>
                            </div>

                            <div className="text-end">
                              <div className="text-secondary small">Stock</div>
                              <div
                                className={`fw-semibold ${
                                  lowStock ? "text-warning-emphasis" : ""
                                }`}
                              >
                                {qty}
                              </div>
                            </div>
                          </div>

                          <div className="d-flex gap-2 mt-3">
                            <button
                              className="btn btn-outline-dark btn-sm rounded-3 flex-grow-1"
                              onClick={() =>
                                navigate(`/products/${p._id}/edit`)
                              }
                            >
                              <i className="bi bi-pencil-square me-2" />
                              Edit
                            </button>

                            <button
                              className="btn btn-outline-danger btn-sm rounded-3 flex-grow-1"
                              onClick={() => handleDelete(p._id)}
                              disabled={deletingId === p._id}
                            >
                              {deletingId === p._id ? (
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
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductList;
