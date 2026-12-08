import React, { useState } from "react";
import api, { setAdminToken } from "../services/api";

/**
 * Admin Login screen that authenticates against /api/auth/login and stores the JWT token.
 */
export default function AdminLogin({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/api/auth/login", {
        username: username.trim(),
        email: username.trim(),
        password,
      });

      const data = res.data || {};
      if (!data.token || (data.role && data.role !== "ROLE_ADMIN")) {
        setError("Administrator access required.");
        return;
      }

      setAdminToken(data.token);
      if (onLoginSuccess) {
        onLoginSuccess(data.token);
      }
    } catch (err) {
      const msg = err?.response?.data?.message || "Invalid admin credentials or server is waking up.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.badgeRow}>
          <div style={styles.logo}>EMS</div>
          <div>
            <div style={styles.brand}>EXAM MANAGEMENT SYSTEM</div>
            <div style={styles.sub}>Administrator Control Panel</div>
          </div>
        </div>

        <h2 style={styles.title}>Admin Login</h2>
        <p style={styles.subtitle}>Sign in with your administrator account to manage candidates and documents.</p>

        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Username / Email</label>
            <input
              type="text"
              placeholder="Enter admin username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              required
            />
          </div>

          <button type="submit" style={styles.submitBtn} disabled={loading}>
            {loading ? "Signing in..." : "Sign In to Admin Desk"}
          </button>
        </form>

        <div style={styles.footer}>
          <button
            type="button"
            onClick={() => (window.location.href = "/candidate")}
            style={styles.linkBtn}
          >
            ← Go to Candidate Portal
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#eef2f6",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    padding: "28px 30px",
    boxShadow: "0 8px 24px rgba(13, 35, 58, 0.1)",
    border: "1px solid #dbe2ea",
    boxSizing: "border-box",
  },
  badgeRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "18px",
    paddingBottom: "14px",
    borderBottom: "1px solid #eceff1",
  },
  logo: {
    width: "44px",
    height: "44px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #0d47a1, #1976d2)",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "900",
    fontSize: "15px",
  },
  brand: { fontSize: "13px", fontWeight: "900", color: "#0d233a" },
  sub: { fontSize: "11px", color: "#546e7a", fontWeight: "bold" },
  title: { margin: "0 0 6px 0", fontSize: "21px", color: "#0d233a" },
  subtitle: { margin: "0 0 18px 0", fontSize: "12.5px", color: "#607d8b" },
  errorBox: {
    backgroundColor: "#ffebee",
    color: "#c62828",
    border: "1px solid #ffcdd2",
    borderRadius: "6px",
    padding: "9px 12px",
    fontSize: "12.5px",
    fontWeight: "bold",
    marginBottom: "14px",
  },
  field: { marginBottom: "14px" },
  label: { display: "block", fontSize: "12.5px", fontWeight: "bold", color: "#37474f", marginBottom: "5px" },
  input: {
    width: "100%",
    padding: "10px 12px",
    fontSize: "13.5px",
    border: "1px solid #cfd8dc",
    borderRadius: "6px",
    boxSizing: "border-box",
    outline: "none",
  },
  submitBtn: {
    width: "100%",
    background: "linear-gradient(135deg, #1565c0, #0d47a1)",
    color: "#ffffff",
    border: "none",
    padding: "11px",
    borderRadius: "6px",
    fontSize: "14px",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "6px",
  },
  footer: { textAlign: "center", marginTop: "16px", paddingTop: "12px", borderTop: "1px solid #eceff1" },
  linkBtn: {
    background: "none",
    border: "none",
    color: "#1565c0",
    fontSize: "12.5px",
    fontWeight: "bold",
    cursor: "pointer",
  },
};
