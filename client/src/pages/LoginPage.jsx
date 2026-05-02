import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { SITE_NAME, SITE_TAGLINE } from "../brand";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      const { data } = await api.post("/auth/login", form);
      login(data);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="page-shell">
      <ThemeToggle className="theme-toggle--corner" />
      <div className="auth-container">
        <div className="brand-block">
          <div className="brand-mark" aria-hidden>
            TN
          </div>
          <p className="brand-name">{SITE_NAME}</p>
          <p className="brand-tagline">{SITE_TAGLINE}</p>
        </div>
        <h1>Welcome back</h1>
        <form onSubmit={handleSubmit}>
          <input
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            autoComplete="email"
          />
          <input
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            autoComplete="current-password"
          />
          {error && <p className="error">{error}</p>}
          <button type="submit">Log in</button>
        </form>
        <p>
          No account? <Link to="/signup">Create one</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
