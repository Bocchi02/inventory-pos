import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Header from "./components/Layout/Header";
import Footer from "./components/Layout/Footer";
import Loading from "./components/Loading";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import ProductList from "./pages/products/ProductList";
import ProductForm from "./pages/products/ProductForm";
import CategoryList from "./pages/categories/CategoryList";
import CategoryForm from "./pages/categories/CategoryForm";
import SupplierList from "./pages/suppliers/SupplierList";
import SupplierForm from "./pages/suppliers/SupplierForm";
import TransactionList from "./pages/transactions/TransactionList";
import TransactionForm from "./pages/transactions/TransactionForm";

import "./App.css";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <Loading />;

  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Public Route Component
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <Loading />;

  return !isAuthenticated ? children : <Navigate to="/dashboard" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicRoute>
                    <Register />
                  </PublicRoute>
                }
              />

              {/* Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Header />
                    <Dashboard />
                    <Footer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reports"
                element={
                  <ProtectedRoute>
                    <Header />
                    <Reports />
                    <Footer />
                  </ProtectedRoute>
                }
              />

              {/* Products */}
              <Route
                path="/products"
                element={
                  <ProtectedRoute>
                    <Header />
                    <ProductList />
                    <Footer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/products/new"
                element={
                  <ProtectedRoute>
                    <Header />
                    <ProductForm />
                    <Footer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/products/:id/edit"
                element={
                  <ProtectedRoute>
                    <Header />
                    <ProductForm />
                    <Footer />
                  </ProtectedRoute>
                }
              />

              {/* Categories */}
              <Route
                path="/categories"
                element={
                  <ProtectedRoute>
                    <Header />
                    <CategoryList />
                    <Footer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/categories/new"
                element={
                  <ProtectedRoute>
                    <Header />
                    <CategoryForm />
                    <Footer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/categories/:id/edit"
                element={
                  <ProtectedRoute>
                    <Header />
                    <CategoryForm />
                    <Footer />
                  </ProtectedRoute>
                }
              />

              {/* Suppliers */}
              <Route
                path="/suppliers"
                element={
                  <ProtectedRoute>
                    <Header />
                    <SupplierList />
                    <Footer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/suppliers/new"
                element={
                  <ProtectedRoute>
                    <Header />
                    <SupplierForm />
                    <Footer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/suppliers/:id/edit"
                element={
                  <ProtectedRoute>
                    <Header />
                    <SupplierForm />
                    <Footer />
                  </ProtectedRoute>
                }
              />

              {/* Transactions */}
              <Route
                path="/transactions"
                element={
                  <ProtectedRoute>
                    <Header />
                    <TransactionList />
                    <Footer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/transactions/new"
                element={
                  <ProtectedRoute>
                    <Header />
                    <TransactionForm />
                    <Footer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/transactions/:id/edit"
                element={
                  <ProtectedRoute>
                    <Header />
                    <TransactionForm />
                    <Footer />
                  </ProtectedRoute>
                }
              />

              {/* Default Route */}
              <Route path="/" element={<Navigate to="/dashboard" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
