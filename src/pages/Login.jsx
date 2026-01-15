import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loading from "../components/Loading";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await login(formData);

      if (result?.success) {
        navigate("/dashboard");
      } else {
        setError(result?.message || "Login failed");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading message="Logging in..." />;

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-body-tertiary px-3">
      <div className="w-100" style={{ maxWidth: 420 }}>
        {/* Header */}
        <div className="text-center mb-4">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-circle bg-dark text-white mb-3 shadow-sm"
            style={{ width: 48, height: 48 }}
            aria-hidden="true"
          >
            <i className="bi bi-shield-lock fs-5" />
          </div>

          <h1 className="h4 mb-1 fw-semibold">Welcome back</h1>
          <p className="text-secondary mb-0">Sign in to continue</p>
        </div>

        {/* Card */}
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-4 p-md-5">
            <h2 className="h5 fw-semibold mb-4">Login</h2>

            {error && (
              <div className="alert alert-danger py-2 small mb-3" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Email */}
              <div className="form-floating mb-3">
                <input
                  className="form-control"
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  required
                />
                <label htmlFor="email">Email</label>
              </div>

              {/* Password */}
              <div className="mb-2">
                <div className="form-floating">
                  <input
                    className="form-control"
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Password"
                    required
                  />
                  <label htmlFor="password">Password</label>
                </div>
              </div>

              {/* Actions row */}
              <div className="d-flex">
                <button
                  type="button"
                  className="btn btn-sm btn-link text-decoration-none px-0 ms-auto"
                  onClick={() => navigate("/forgot-password")}
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="btn btn-dark w-100 py-2 rounded-3"
              >
                Login
              </button>

              {/* Footer link */}
              <p className="text-center text-secondary mt-4 mb-0">
                Don&apos;t have an account?{" "}
                <Link
                  to="/register"
                  className="text-dark fw-semibold text-decoration-none"
                >
                  Register
                </Link>
              </p>
            </form>
          </div>
        </div>

        <p className="text-center text-secondary small mt-3 mb-0">
          © {new Date().getFullYear()} Dinsil
        </p>
      </div>
    </div>
  );
};

export default Login;
