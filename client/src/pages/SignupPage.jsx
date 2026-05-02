import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { SITE_NAME, SITE_TAGLINE } from "../brand";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";

const SignupPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "member" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      const { data } = await api.post("/auth/signup", form);
      login(data);
      navigate("/dashboard");
    } catch (err) {
      const apiMessage = err.response?.data?.message;
      const apiError = err.response?.data?.error;
      setError(apiError ? `${apiMessage}: ${apiError}` : apiMessage || "Signup failed");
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
        <h1>Create your account</h1>
        <form onSubmit={handleSubmit}>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>
        {error && <p className="error">{error}</p>}
        <button type="submit">Sign up</button>
      </form>
      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
    </div>
  );
};

export default SignupPage;
