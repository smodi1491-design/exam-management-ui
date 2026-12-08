import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../services/api";

/**
 * Recruitment Home & Live Notifications panel.
 * Can be embedded inside CandidatePortal or rendered standalone at /home.
 */
export default function Home({ standalone = false, onNavigateMode }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/candidate-portal/notifications`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) {
          setNotifications(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const go = (mode, fallbackPath) => {
    if (onNavigateMode) {
      onNavigateMode(mode);
    } else {
      window.location.href = fallbackPath || "/candidate";
    }
  };

  return (
    <div style={standalone ? { maxWidth: "840px", margin: "28px auto", padding: "0 16px", fontFamily: "Arial, sans-serif" } : {}}>
      {standalone && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "8px" }}>
          <h2 style={{ margin: 0, color: "#0d233a" }}>BSF Recruitment &amp; Examination Portal</h2>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? window.history.back() : (window.location.href = "/candidate"))}
              style={styles.btnOutline}
            >
              ← Back
            </button>
            <button type="button" onClick={() => (window.location.href = "/candidate")} style={styles.btnPrimary}>
              Candidate Portal
            </button>
            <button type="button" onClick={() => (window.location.href = "/admin")} style={styles.btnOutline}>
              Admin Desk
            </button>
          </div>
        </div>
      )}

      <div className="animated-border-card animated-border-card--soft" style={styles.heroBox}>
        <h3 style={{ margin: "0 0 6px 0", color: "#0d233a", fontSize: "18px" }}>
          Welcome to the Recruitment &amp; Exam Automation Portal
        </h3>
        <p style={{ margin: "0 0 14px 0", color: "#455a64", fontSize: "13px" }}>
          Register online, submit your application with photo, signature &amp; certificates, track verification status, and download your Admit Card.
        </p>
        <div style={styles.quickGrid}>
          <button type="button" onClick={() => go("register")} style={styles.btnOutline}>
            New Registration
          </button>
          <button type="button" onClick={() => go("apply")} style={styles.btnGreen}>
            Application Form
          </button>
          <button type="button" onClick={() => go("login")} style={styles.btnPrimary}>
            Candidate Login
          </button>
          <button type="button" onClick={() => go("status")} style={styles.btnOutline}>
            Check Application Status
          </button>
          <button type="button" onClick={() => go("admitCard")} style={styles.btnDark}>
            Download Admit Card
          </button>
        </div>
      </div>

      <h4 style={{ margin: "18px 0 10px 0", color: "#0d47a1", fontSize: "14.5px" }}>
        📢 Latest Recruitment Notifications
      </h4>

      {loading && <p style={{ fontSize: "13px", color: "#607d8b" }}>Loading notifications...</p>}

      {!loading && notifications.length === 0 && (
        <div style={styles.noticeCard}>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", color: "#0d233a", fontSize: "13.5px" }}>
            <span>Constable (General Duty) Recruitment Examination – 2026</span>
            <span style={styles.openBadge}>OPEN</span>
          </div>
          <div style={{ fontSize: "12px", color: "#546e7a", marginTop: "4px" }}>
            Post: Constable (GD) | Exam Mode: CBT / Offline | Fee: ₹100
          </div>
          <div style={{ marginTop: "10px" }}>
            <button type="button" onClick={() => go("apply")} style={styles.applyLinkBtn}>
              Apply Online Now →
            </button>
          </div>
        </div>
      )}

      {!loading &&
        notifications.map((n) => (
          <div key={n.id} style={styles.noticeCard}>
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", color: "#0d233a", fontSize: "13.5px" }}>
              <span>{n.title}</span>
              <span style={styles.openBadge}>Advt: {n.advertisementNo}</span>
            </div>
            <div style={{ fontSize: "12px", color: "#546e7a", marginTop: "4px" }}>
              Post: {n.postName} | Fee: ₹{n.applicationFee} | Last Date: {n.lastDate || "Open"} | Exam Date: {n.examDate || "TBA"}
            </div>
            {n.description && (
              <p style={{ margin: "6px 0 0 0", fontSize: "12px", color: "#37474f" }}>{n.description}</p>
            )}
            <div style={{ marginTop: "10px" }}>
              <button type="button" onClick={() => go("apply")} style={styles.applyLinkBtn}>
                Apply for {n.postName} →
              </button>
            </div>
          </div>
        ))}
    </div>
  );
}

const styles = {
  heroBox: {
    background: "#f8faff",
    border: "1px solid #dbe2ea",
    borderRadius: "8px",
    padding: "16px",
  },
  quickGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "8px",
  },
  noticeCard: {
    background: "#ffffff",
    border: "1px solid #cfd8dc",
    borderLeft: "4px solid #0d47a1",
    borderRadius: "6px",
    padding: "12px 14px",
    marginBottom: "10px",
  },
  openBadge: {
    background: "#e8f5e9",
    color: "#1b5e20",
    padding: "2px 8px",
    borderRadius: "10px",
    fontSize: "11px",
    fontWeight: "bold",
  },
  btnPrimary: {
    background: "#1565c0",
    color: "#fff",
    border: "none",
    padding: "9px 12px",
    borderRadius: "5px",
    fontWeight: "bold",
    fontSize: "12px",
    cursor: "pointer",
  },
  btnGreen: {
    background: "#2e7d32",
    color: "#fff",
    border: "none",
    padding: "9px 12px",
    borderRadius: "5px",
    fontWeight: "bold",
    fontSize: "12px",
    cursor: "pointer",
  },
  btnDark: {
    background: "#0b2239",
    color: "#fff",
    border: "none",
    padding: "9px 12px",
    borderRadius: "5px",
    fontWeight: "bold",
    fontSize: "12px",
    cursor: "pointer",
  },
  btnOutline: {
    background: "#ffffff",
    color: "#0d47a1",
    border: "1px solid #90caf9",
    padding: "9px 12px",
    borderRadius: "5px",
    fontWeight: "bold",
    fontSize: "12px",
    cursor: "pointer",
  },
  applyLinkBtn: {
    background: "#0d47a1",
    color: "#fff",
    border: "none",
    padding: "6px 12px",
    borderRadius: "4px",
    fontSize: "11.5px",
    fontWeight: "bold",
    cursor: "pointer",
  },
};
