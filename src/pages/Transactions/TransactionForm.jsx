import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { transactionService } from "../../services/transactionService";
import { productService } from "../../services/productService";

const todayISO = () => new Date().toISOString().split("T")[0];

const TransactionForm = () => {
  const { id } = useParams();
  const isEdit = useMemo(() => Boolean(id), [id]);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    products: [{ productId: "", quantity: 1, price: 0 }],
    type: "sale",
    totalAmount: 0,
    paymentMethod: "cash",
    status: "completed",
    date: todayISO(),
    notes: "",
  });

  const [productsList, setProductsList] = useState([]);
  const [error, setError] = useState("");

  const [pageLoading, setPageLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProducts();
    if (isEdit) fetchTransaction();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchProducts = async () => {
    try {
      const res = await productService.getAll();
      setProductsList(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTransaction = async () => {
    setPageLoading(true);
    setError("");
    try {
      const res = await transactionService.getById(id);
      const t = res.data || {};

      const items =
        Array.isArray(t.products) && t.products.length
          ? t.products
          : [{ productId: "", quantity: 1, price: 0 }];

      const normalizedItems = items.map((p) => ({
        productId: p.productId || p.product?._id || p.product || "",
        quantity: Number(p.quantity) || 1,
        price: Number(p.price) || 0,
      }));

      const totalAmount = normalizedItems.reduce(
        (sum, p) => sum + p.quantity * p.price,
        0
      );

      setFormData({
        products: normalizedItems,
        type: t.type || "sale",
        totalAmount: t.totalAmount ?? totalAmount,
        paymentMethod: t.paymentMethod || "cash",
        status: t.status || "completed",
        date: t.date ? t.date.split("T")[0] : todayISO(),
        notes: t.notes || "",
      });
    } catch (err) {
      setError("Error loading transaction");
    } finally {
      setPageLoading(false);
    }
  };

  const recomputeTotal = (items) =>
    items.reduce(
      (sum, p) => sum + (Number(p.quantity) || 0) * (Number(p.price) || 0),
      0
    );

  const setProducts = (updater) => {
    setFormData((prev) => {
      const nextProducts =
        typeof updater === "function" ? updater(prev.products) : updater;
      const totalAmount = recomputeTotal(nextProducts);
      return { ...prev, products: nextProducts, totalAmount };
    });
  };

  const handleTopChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSelectProduct = (index, productId) => {
    const product = productsList.find((p) => p._id === productId);
    setProducts((items) => {
      const next = [...items];
      next[index] = {
        ...next[index],
        productId,
        price: product ? Number(product.price) || 0 : 0,
      };
      return next;
    });
  };

  const handleQtyChange = (index, quantity) => {
    const qty = Math.max(1, Number(quantity) || 1);
    setProducts((items) => {
      const next = [...items];
      next[index] = { ...next[index], quantity: qty };
      return next;
    });
  };

  const addProductRow = () => {
    setProducts((items) => [
      ...items,
      { productId: "", quantity: 1, price: 0 },
    ]);
  };

  const removeProductRow = (index) => {
    setProducts((items) => items.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const { products, type, paymentMethod, status, date, notes } = formData;

      if (!Array.isArray(products) || products.length === 0) {
        setError("Add at least one product");
        setSaving(false);
        return;
      }

      const normalizedProducts = products.map((p, idx) => {
        if (!p.productId)
          throw new Error(`Row ${idx + 1}: Product is required`);
        const quantity = Number(p.quantity) || 0;
        const price = Number(p.price) || 0;
        if (quantity <= 0)
          throw new Error(`Row ${idx + 1}: Quantity must be > 0`);
        return { productId: p.productId, quantity, price };
      });

      const totalAmount = recomputeTotal(normalizedProducts);

      const payload = {
        products: normalizedProducts,
        type,
        paymentMethod,
        status,
        date: date || undefined,
        notes,
        totalAmount,
      };

      if (isEdit) await transactionService.update(id, payload);
      else await transactionService.create(payload);

      navigate("/transactions");
    } catch (err) {
      const serverMsg =
        err.response?.data?.message || err.response?.data?.error || err.message;
      setError(serverMsg || "Failed to save transaction");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-body-tertiary min-vh-100">
      <div className="container py-4 py-md-5" style={{ maxWidth: 980 }}>
        {/* Header */}
        <div className="d-flex align-items-start justify-content-between gap-3 mb-4">
          <div>
            <h1 className="h4 fw-semibold mb-1">
              {isEdit ? "Edit Transaction" : "Add New Transaction"}
            </h1>
            <p className="text-secondary mb-0">
              Add items, choose type, then confirm payment and status.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline-dark rounded-3"
            onClick={() => navigate("/transactions")}
            disabled={saving || pageLoading}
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
                <div className="text-secondary mt-3">
                  Loading transaction...
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {/* Line items */}
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <label className="form-label mb-0 fw-semibold">
                    Products
                  </label>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-dark rounded-3"
                    onClick={addProductRow}
                    disabled={saving}
                  >
                    <i className="bi bi-plus-lg me-2" />
                    Add product
                  </button>
                </div>

                <div className="table-responsive mb-4">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr className="text-secondary small">
                        <th style={{ minWidth: 240 }}>Product</th>
                        <th style={{ width: 160 }}>Quantity</th>
                        <th style={{ width: 140 }} className="text-end">
                          Unit Price
                        </th>
                        <th style={{ width: 140 }} className="text-end">
                          Subtotal
                        </th>
                        <th style={{ width: 60 }} className="text-end"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.products.map((p, idx) => {
                        const qty = Number(p.quantity) || 0;
                        const price = Number(p.price) || 0;
                        const subtotal = qty * price;

                        return (
                          <tr key={idx}>
                            <td>
                              <select
                                className="form-select"
                                value={p.productId}
                                onChange={(e) =>
                                  handleSelectProduct(idx, e.target.value)
                                }
                                required
                                disabled={saving}
                              >
                                <option value="">Select product</option>
                                {productsList.map((prod) => (
                                  <option key={prod._id} value={prod._id}>
                                    {prod.name}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td>
                              <div className="input-group">
                                <button
                                  type="button"
                                  className="btn btn-outline-secondary"
                                  onClick={() =>
                                    handleQtyChange(idx, qty > 1 ? qty - 1 : 1)
                                  }
                                  disabled={saving}
                                >
                                  −
                                </button>
                                <input
                                  type="number"
                                  className="form-control text-center"
                                  min="1"
                                  value={p.quantity}
                                  onChange={(e) =>
                                    handleQtyChange(idx, e.target.value)
                                  }
                                  disabled={saving}
                                />
                                <button
                                  type="button"
                                  className="btn btn-outline-secondary"
                                  onClick={() => handleQtyChange(idx, qty + 1)}
                                  disabled={saving}
                                >
                                  +
                                </button>
                              </div>
                            </td>

                            <td className="text-end">₱{price.toFixed(2)}</td>

                            <td className="text-end fw-semibold">
                              ₱{subtotal.toFixed(2)}
                            </td>

                            <td className="text-end">
                              {formData.products.length > 1 && (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger rounded-3"
                                  onClick={() => removeProductRow(idx)}
                                  disabled={saving}
                                  title="Remove"
                                >
                                  <i className="bi bi-trash3" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Transaction meta */}
                <div className="row g-3">
                  <div className="col-12 col-md-3">
                    <label className="form-label">Type</label>
                    <select
                      name="type"
                      className="form-select"
                      value={formData.type}
                      onChange={handleTopChange}
                      disabled={saving}
                    >
                      <option value="in">In</option>
                      <option value="out">Out</option>
                      <option value="sale">Sale</option>
                    </select>
                  </div>

                  <div className="col-12 col-md-3">
                    <label className="form-label">Payment Method</label>
                    <select
                      name="paymentMethod"
                      className="form-select"
                      value={formData.paymentMethod}
                      onChange={handleTopChange}
                      disabled={saving}
                    >
                      <option value="cash">Cash</option>
                      <option value="card">Card</option>
                      <option value="digital wallet">Digital Wallet</option>
                    </select>
                  </div>

                  <div className="col-12 col-md-3">
                    <label className="form-label">Status</label>
                    <select
                      name="status"
                      className="form-select"
                      value={formData.status}
                      onChange={handleTopChange}
                      disabled={saving}
                    >
                      <option value="completed">Completed</option>
                      <option value="pending">Pending</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="col-12 col-md-3">
                    <label className="form-label">Date</label>
                    <input
                      type="date"
                      name="date"
                      className="form-control"
                      value={formData.date}
                      onChange={handleTopChange}
                      disabled={saving}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Notes</label>
                    <textarea
                      className="form-control"
                      name="notes"
                      value={formData.notes}
                      onChange={handleTopChange}
                      rows={3}
                      placeholder="Optional notes..."
                      disabled={saving}
                    />
                  </div>
                </div>

                {/* Total + actions */}
                <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mt-4">
                  <div className="p-3 bg-white border rounded-4">
                    <div className="text-secondary small">Total Amount</div>
                    <div className="h4 fw-semibold mb-0">
                      ₱{Number(formData.totalAmount || 0).toFixed(2)}
                    </div>
                  </div>

                  <div className="d-flex justify-content-end gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-secondary rounded-3"
                      onClick={() => navigate("/transactions")}
                      disabled={saving}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="btn btn-dark rounded-3"
                      disabled={saving}
                    >
                      {saving ? (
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
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionForm;
