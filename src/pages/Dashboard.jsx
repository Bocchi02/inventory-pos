import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { productService } from "../services/productService";
import { transactionService } from "../services/transactionService";
import Loading from "../components/Loading";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStock: 0,
    totalTransactions: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchStats = async () => {
    try {
      const [productsRes, transactionsRes] = await Promise.all([
        productService.getAll(),
        transactionService.getAll({ limit: 1 }),
      ]);

      const products = productsRes?.data || [];
      const lowStock = products.filter((p) => Number(p.quantity) < 10).length;

      setStats({
        totalProducts: products.length,
        lowStock,
        totalTransactions: transactionsRes?.total || 0,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  const firstName = user?.firstName || "User";

  return (
    <div className="bg-body-tertiary min-vh-100">
      <div className="container py-4 py-md-5">
        {/* Header */}
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
          <div>
            <h1 className="h3 fw-semibold mb-1">Welcome back, {firstName}!</h1>
            <p className="text-secondary mb-0">
              Here’s a quick overview of your inventory today.
            </p>
          </div>

          <button className="btn btn-dark rounded-3 px-3 py-2">
            <i className="bi bi-arrow-clockwise me-2" />
            Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="row g-3">
          {/* Total Products */}
          <div className="col-12 col-md-4">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div
                    className="rounded-3 d-inline-flex align-items-center justify-content-center bg-dark text-white"
                    style={{ width: 44, height: 44 }}
                    aria-hidden="true"
                  >
                    <i className="bi bi-box-seam fs-5" />
                  </div>
                  <span className="badge text-bg-light border">Products</span>
                </div>

                <div className="display-6 fw-semibold mb-1">
                  {stats.totalProducts}
                </div>
                <div className="text-secondary">Total Products</div>
              </div>
            </div>
          </div>

          {/* Low Stock */}
          <div className="col-12 col-md-4">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div
                    className="rounded-3 d-inline-flex align-items-center justify-content-center bg-warning-subtle text-warning-emphasis"
                    style={{ width: 44, height: 44 }}
                    aria-hidden="true"
                  >
                    <i className="bi bi-exclamation-triangle fs-5" />
                  </div>
                  <span className="badge text-bg-warning-subtle border">
                    Attention
                  </span>
                </div>

                <div className="display-6 fw-semibold mb-1">
                  {stats.lowStock}
                </div>
                <div className="text-secondary">Low Stock Items</div>

                {/* Optional hint line */}
                <div className="small text-secondary mt-2">
                  Items below <span className="fw-semibold">10</span> quantity
                </div>
              </div>
            </div>
          </div>

          {/* Transactions */}
          <div className="col-12 col-md-4">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div
                    className="rounded-3 d-inline-flex align-items-center justify-content-center bg-dark text-white"
                    style={{ width: 44, height: 44 }}
                    aria-hidden="true"
                  >
                    <i className="bi bi-receipt fs-5" />
                  </div>
                  <span className="badge text-bg-light border">Records</span>
                </div>

                <div className="display-6 fw-semibold mb-1">
                  {stats.totalTransactions}
                </div>
                <div className="text-secondary">Total Transactions</div>
              </div>
            </div>
          </div>
        </div>

        {/* Minimal section placeholder (optional) */}
        <div className="card border-0 shadow-sm rounded-4 mt-4">
          <div className="card-body p-4">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <h2 className="h6 fw-semibold mb-1">Quick actions</h2>
                <p className="text-secondary mb-0 small">
                  Add products, record transactions, and manage stock.
                </p>
              </div>

              <div className="d-flex gap-2 flex-wrap justify-content-end">
                <Link
                  to="/products/new"
                  className="btn btn-outline-dark rounded-3"
                >
                  <i className="bi bi-plus-lg me-2" />
                  Add Product
                </Link>
                <Link to="/transactions/new" className="btn btn-dark rounded-3">
                  <i className="bi bi-cash-coin me-2" />
                  New Transaction
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
