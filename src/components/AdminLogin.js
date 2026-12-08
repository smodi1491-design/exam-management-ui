import React, { useState } from "react";
import api, { setAdminToken } from "../services/api";

/**
 * Admin Login screen with the BSF portal header that authenticates against /api/auth/login.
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
      {/* 1. Official Government Top Strip */}
      <div style={styles.topStrip}>
        <div style={styles.topStripInner}>
          <span>🇮🇳 भारत सरकार | GOVERNMENT OF INDIA</span>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <span>गृह मंत्रालय | MINISTRY OF HOME AFFAIRS</span>
            <button
              type="button"
              onClick={() => (window.location.href = "/candidate")}
              style={styles.topBtn}
            >
              Candidate Portal →
            </button>
          </div>
        </div>
      </div>

      {/* 2. Official BSF Portal Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logoCol}>
            <img
              src="/india.jpg"
              alt="National Emblem"
              style={{ height: "62px", width: "auto", objectFit: "contain" }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg";
              }}
            />
            <div>
              <div style={{ fontSize: "10.5px", fontWeight: "bold", color: "#455a64" }}>सत्यमेव जयते</div>
              <div style={{ fontSize: "12px", fontWeight: "800", color: "#1a252f" }}>GOVERNMENT OF INDIA</div>
            </div>
          </div>

          <div style={{ textAlign: "center", flex: 1 }}>
            <h1 style={{ fontSize: "26px", fontWeight: "900", margin: 0, color: "#0d233a", letterSpacing: "0.5px" }}>
              सीमा सुरक्षा बल
            </h1>
            <h2 style={{ fontSize: "21px", fontWeight: "900", margin: "2px 0 0 0", color: "#0d233a", letterSpacing: "1px" }}>
              BORDER SECURITY FORCE
            </h2>
            <div style={{ fontSize: "11.5px", color: "#b71c1c", fontWeight: "bold", marginTop: "3px", letterSpacing: "0.6px" }}>
              ADMINISTRATION &amp; EXAMINATION CONTROL PORTAL – 2026
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", width: "240px" }}>
            <img
              src="/bsf_logo.jpg"
              alt="BSF Emblem"
              style={{ height: "66px", width: "auto", objectFit: "contain" }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "https://upload.wikimedia.org/wikipedia/commons/e/e0/Border_Security_Force_Logo.png";
              }}
            />
          </div>
        </div>
      </header>

      {/* 3. Indian Tricolor Divider */}
      <div style={{ height: "4px", display: "flex", width: "100%" }}>
        <div style={{ flex: 1, backgroundColor: "#FF9933" }} />
        <div style={{ flex: 1, backgroundColor: "#FFFFFF" }} />
        <div style={{ flex: 1, backgroundColor: "#138808" }} />
      </div>

      {/* 4. Center Admin Login Card */}
      <main style={styles.main}>
        <div className="animated-border-card" style={styles.card}>
          <h2 style={styles.title}>ADMIN LOGIN</h2>
          <p style={styles.subtitle}>
            Sign in with your administrator account (`admin`) to manage applications, centers, roll numbers, and admit cards.
          </p>

          {error && <div style={styles.errorBox}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>Username / Email</label>
              <input
                type="text"
                placeholder="Enter admin username (admin)"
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
              {loading ? "Signing in..." : "Sign In to Admin Dashboard"}
            </button>
          </form>

          <div style={{ ...styles.footerLink, display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? window.history.back() : (window.location.href = "/candidate"))}
              style={styles.linkBtn}
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => (window.location.href = "/candidate")}
              style={styles.linkBtn}
            >
              Candidate Portal →
            </button>
          </div>
        </div>
      </main>

      {/* 5. Footer */}
      <footer style={styles.pageFooter}>
        <div style={{ fontSize: "12px", fontWeight: "600", color: "#37474f" }}>
          Directorate General Border Security Force — Examination Control Desk
        </div>
        <p style={{ margin: "4px 0 0 0", fontSize: "11px", color: "#607d8b" }}>
          Content Owned &amp; Provided for Central Armed Police Forces Recruitment Examination.
        </p>
      </footer>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#eef2f6",
    display: "flex",
    flexDirection: "column",
    fontFamily: "Arial, sans-serif",
  },
  topStrip: {
    backgroundColor: "#0b2239",
    color: "#d9e2ec",
    fontSize: "11px",
    padding: "6px 24px",
    borderBottom: "1px solid #1a365d",
  },
  topStripInner: {
    maxWidth: "1200px",
    margin: "0 auto",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontWeight: "bold",
    letterSpacing: "0.5px",
  },
  topBtn: {
    background: "#1e4976",
    color: "#ffffff",
    border: "1px solid #336699",
    borderRadius: "4px",
    padding: "3px 10px",
    fontSize: "11px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  header: {
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #cfd8dc",
    padding: "14px 24px",
  },
  headerInner: {
    maxWidth: "1200px",
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logoCol: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    width: "240px",
  },
  main: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "32px 16px",
  },
  card: {
    width: "100%",
    maxWidth: "450px",
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    padding: "28px 32px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
    border: "1px solid #dbe2ea",
    boxSizing: "border-box",
  },
  title: { margin: "0 0 6px 0", fontSize: "21px", color: "#0d233a", textAlign: "center", fontWeight: "bold" },
  subtitle: { margin: "0 0 18px 0", fontSize: "12.5px", color: "#5f6c7b", textAlign: "center" },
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
  label: { display: "block", fontSize: "12.5px", fontWeight: "bold", color: "#333", marginBottom: "5px" },
  input: {
    width: "100%",
    padding: "10px 12px",
    fontSize: "13.5px",
    border: "1px solid #ced4da",
    borderRadius: "5px",
    boxSizing: "border-box",
    outline: "none",
  },
  submitBtn: {
    width: "100%",
    background: "linear-gradient(135deg, #1565c0, #0d47a1)",
    color: "#ffffff",
    border: "none",
    padding: "11px",
    borderRadius: "5px",
    fontSize: "14px",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "6px",
  },
  footerLink: { textAlign: "center", marginTop: "16px", paddingTop: "12px", borderTop: "1px solid #eceff1" },
  linkBtn: {
    background: "none",
    border: "none",
    color: "#1565c0",
    fontSize: "12.5px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  pageFooter: {
    backgroundColor: "#ffffff",
    borderTop: "1px solid #cfd8dc",
    padding: "14px 20px",
    textAlign: "center",
    marginTop: "auto",
  },
};
