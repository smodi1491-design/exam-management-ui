import React, { useState, useEffect } from "react";

export default function CandidatePortal({ onBackToDashboard }) {
  const [portalMode, setPortalMode] = useState("admitCard"); // "admitCard", "register", "apply"
  const [notification, setNotification] = useState({ text: "", type: "" });
  const [loadingApply, setLoadingApply] = useState(false);

  // --- 1. Admit Card Login State ---
  const [bsfRoll, setBsfRoll] = useState("");
  const [dobDay, setDobDay] = useState("");
  const [dobMonth, setDobMonth] = useState("");
  const [dobYear, setDobYear] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [candidateData, setCandidateData] = useState(null);
  const [loadingAdmit, setLoadingAdmit] = useState(false);

  // --- 2. Registration State ---
  const [regFullName, setRegFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regMobile, setRegMobile] = useState("");
  const [regPassword, setRegPassword] = useState("");

  // --- 3. Multi-Step Application Form State ---
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    fatherName: "",
    motherName: "",
    gender: "Male",
    dob: "",
    category: "General",
    postName: "Constable (GD)",
    email: "",
    mobile: "",
    address: "",
    district: "",
    state: "",
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [signatureFile, setSignatureFile] = useState(null);
  const [submittedAppNo, setSubmittedAppNo] = useState("");

 const BASE_URL = "https://exam-management-backend-5s1p.onrender.com";

  const months = [
    "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
    "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
  ];
  const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"));
  const years = Array.from({ length: 45 }, (_, i) => String(2010 - i));

  const generateCaptcha = () => {
    const chars = "abcdefghjkmnpqrstuvwxyz23456789";
    let code = "";
    for (let i = 0; i < 7; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(code);
    setCaptchaInput("");
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  // --- Admit Card Verification ---
  const handleAdmitCardLogin = async (e) => {
    e.preventDefault();
    setNotification({ text: "", type: "" });

    if (!bsfRoll.trim()) {
      setNotification({ text: "Please enter your Roll / Hall Ticket Number.", type: "error" });
      return;
    }
    if (!dobDay || !dobMonth || !dobYear) {
      setNotification({ text: "Please select your complete Date of Birth.", type: "error" });
      return;
    }
    if (captchaInput.trim().toLowerCase() !== captchaCode.toLowerCase()) {
      setNotification({ text: "Incorrect captcha code. Please try again.", type: "error" });
      generateCaptcha();
      return;
    }

    setLoadingAdmit(true);
    try {
      let res = await fetch(`${BASE_URL}/api/admitcard/get/${encodeURIComponent(bsfRoll.trim())}`);
      if (!res.ok) {
        res = await fetch(`${BASE_URL}/api/candidates/rollnumber/${encodeURIComponent(bsfRoll.trim())}`);
      }
      if (!res.ok) {
        throw new Error("Admit card record not found for this Roll Number.");
      }
      const data = await res.json();
      setCandidateData(data);
    } catch (err) {
      setNotification({ text: err.message, type: "error" });
      generateCaptcha();
    } finally {
      setLoadingAdmit(false);
    }
  };

  // --- Registration Submission ---
  const handleRegister = async (e) => {
    e.preventDefault();
    setNotification({ text: "", type: "" });
    try {
      const res = await fetch(`${BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: regFullName,
          email: regEmail,
          password: regPassword,
          mobileNumber: regMobile,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotification({ text: "Registration successful! You may now fill your Application Form.", type: "success" });
        setFormData((prev) => ({
          ...prev,
          name: regFullName,
          email: regEmail,
          mobile: regMobile,
        }));
        setPortalMode("apply");
      } else {
        setNotification({ text: data.message || "Registration failed", type: "error" });
      }
    } catch (err) {
      setNotification({ text: "Server connection failed.", type: "error" });
    }
  };

  // --- Online Application Submission ---
  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setNotification({ text: "", type: "" });
    setLoadingApply(true);

    const submissionData = new FormData();
    Object.keys(formData).forEach((key) => {
      submissionData.append(key, formData[key]);
    });
    if (photoFile) submissionData.append("photo", photoFile);
    if (signatureFile) submissionData.append("signature", signatureFile);

    try {
      const res = await fetch(`${BASE_URL}/api/candidate-portal/apply`, {
        method: "POST",
        body: submissionData,
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setSubmittedAppNo(result.applicationNumber);
        setStep(4);
      } else {
        setNotification({ text: result.message || "Form submission failed.", type: "error" });
      }
    } catch (err) {
      setNotification({ text: "Server connection error during upload.", type: "error" });
    } finally {
      setLoadingApply(false);
    }
  };

  // --- Download Admit Card PDF (falls back to ZIP bundle if PDF endpoint is unavailable) ---
  const handleDownloadAdmitCard = async () => {
    const roll = encodeURIComponent((candidateData?.rollNumber || bsfRoll).trim());
    try {
      const res = await fetch(`${BASE_URL}/api/admitcard/download/${roll}`);
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${(candidateData?.rollNumber || bsfRoll).trim()}_AdmitCard.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
        return;
      }
    } catch (_) {
      // Fallback to ZIP bundle endpoint
    }
    window.open(`${BASE_URL}/api/bundle/download-zip/${roll}`, "_blank");
  };

  return (
    <div style={{ backgroundColor: "#eef2f6", minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "Arial, sans-serif" }}>
      
      {/* 1. Portal Top Bar */}
      <div style={{ backgroundColor: "#0b2239", color: "#d9e2ec", fontSize: "11.5px", padding: "8px 24px", borderBottom: "1px solid #1a365d" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: "bold", letterSpacing: "0.4px" }}>
          <span>EXAM MANAGEMENT SYSTEM — CANDIDATE PORTAL</span>
          <button
            type="button"
            onClick={onBackToDashboard || (() => (window.location.href = "/admin"))}
            style={{ background: "#1e4976", color: "#ffffff", border: "1px solid #336699", borderRadius: "4px", padding: "4px 10px", fontSize: "11px", fontWeight: "bold", cursor: "pointer" }}
          >
            Admin Dashboard →
          </button>
        </div>
      </div>

      {/* 2. Portal Main Header */}
      <header style={{ backgroundColor: "#ffffff", borderBottom: "1px solid #cfd8dc", padding: "16px 24px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
          
          {/* Left: System Badge */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", width: "220px" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "10px", background: "linear-gradient(135deg, #0d47a1, #1976d2)", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "900", fontSize: "18px" }}>
              EMS
            </div>
            <div>
              <div style={{ fontSize: "11px", fontWeight: "bold", color: "#455a64" }}>ONLINE PORTAL</div>
              <div style={{ fontSize: "12px", fontWeight: "800", color: "#1a252f" }}>CANDIDATE DESK</div>
            </div>
          </div>

          {/* Center: Portal Title */}
          <div style={{ textAlign: "center", flex: 1 }}>
            <h1 style={{ fontSize: "24px", fontWeight: "900", margin: 0, color: "#0d233a", letterSpacing: "0.5px" }}>
              EXAM MANAGEMENT SYSTEM
            </h1>
            <div style={{ fontSize: "11.5px", color: "#1565c0", fontWeight: "bold", marginTop: "4px", letterSpacing: "0.6px" }}>
              ONLINE APPLICATION & ADMIT CARD PORTAL – 2026 (ACADEMIC / DEMO PROJECT)
            </div>
          </div>

          {/* Right: Status Pill */}
          <div style={{ display: "flex", justifyContent: "flex-end", width: "220px" }}>
            <span style={{ background: "#e3f2fd", color: "#0d47a1", border: "1px solid #bbdefb", padding: "6px 12px", borderRadius: "16px", fontSize: "11px", fontWeight: "bold" }}>
              Spring Boot + React
            </span>
          </div>
        </div>
      </header>

      {/* 3. Accent Divider */}
      <div style={{ height: "4px", background: "linear-gradient(90deg, #0d47a1, #1976d2, #42a5f5)", width: "100%" }} />

      {/* 4. Center Login & Apply Box */}
      <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "36px 14px" }}>
        <div style={{ backgroundColor: "#ffffff", borderRadius: "12px", boxShadow: "0 6px 20px rgba(0,0,0,0.08)", width: "100%", maxWidth: portalMode === "apply" ? "780px" : "480px", padding: "28px 32px", boxSizing: "border-box", border: "1px solid #dbe2ea" }}>
          
          {/* Top Switcher Tabs */}
          <div style={{ display: "flex", gap: "6px", marginBottom: "20px", borderBottom: "1px solid #e0e0e0", paddingBottom: "8px" }}>
            <button
              onClick={() => {
                setPortalMode("admitCard");
                setCandidateData(null);
                setNotification({ text: "", type: "" });
              }}
              style={{
                flex: 1,
                padding: "9px 10px",
                background: portalMode === "admitCard" ? "#0d47a1" : "#f1f3f5",
                color: portalMode === "admitCard" ? "#ffffff" : "#495057",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
                fontSize: "12.5px",
                fontWeight: "bold",
              }}
            >
              Admit Card Login
            </button>
            <button
              onClick={() => {
                setPortalMode("register");
                setNotification({ text: "", type: "" });
              }}
              style={{
                flex: 1,
                padding: "9px 10px",
                background: portalMode === "register" ? "#0d47a1" : "#f1f3f5",
                color: portalMode === "register" ? "#ffffff" : "#495057",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
                fontSize: "12.5px",
                fontWeight: "bold",
              }}
            >
              New Registration (Apply Online)
            </button>
          </div>

          {notification.text && (
            <div style={{
              backgroundColor: notification.type === "success" ? "#e8f5e9" : "#ffebee",
              color: notification.type === "success" ? "#2e7d32" : "#c62828",
              border: `1px solid ${notification.type === "success" ? "#c8e6c9" : "#ffcdd2"}`,
              borderRadius: "4px",
              padding: "8px 10px",
              fontSize: "12.5px",
              marginBottom: "14px",
              textAlign: "center"
            }}>
              {notification.text}
            </div>
          )}

          {/* VIEW 1: Candidate Login */}
          {portalMode === "admitCard" && !candidateData && (
            <div>
              <h3 style={{ fontSize: "22px", fontWeight: "bold", textAlign: "center", margin: "0 0 4px 0", color: "#212529" }}>
                CANDIDATE LOGIN
              </h3>
              <p style={{ fontSize: "13px", textAlign: "center", color: "#5f6c7b", margin: "0 0 20px 0" }}>
                Login to View/Download Admit Card
              </p>

              <form onSubmit={handleAdmitCardLogin}>
                <div style={{ marginBottom: "14px" }}>
                  <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>
                    Roll / Hall Ticket Number:
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Roll Number (e.g. RL700001)"
                    value={bsfRoll}
                    onChange={(e) => setBsfRoll(e.target.value)}
                    style={{ width: "100%", padding: "9px 11px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px", boxSizing: "border-box" }}
                    required
                  />
                </div>

                <div style={{ marginBottom: "14px" }}>
                  <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>
                    Date of Birth(DD/MMM/YYYY)
                  </label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
                    <select value={dobDay} onChange={(e) => setDobDay(e.target.value)} style={{ width: "100%", padding: "8px 6px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px", backgroundColor: "#fff" }} required>
                      <option value="">DD</option>
                      {days.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>

                    <select value={dobMonth} onChange={(e) => setDobMonth(e.target.value)} style={{ width: "100%", padding: "8px 6px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px", backgroundColor: "#fff" }} required>
                      <option value="">MMM</option>
                      {months.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>

                    <select value={dobYear} onChange={(e) => setDobYear(e.target.value)} style={{ width: "100%", padding: "8px 6px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px", backgroundColor: "#fff" }} required>
                      <option value="">YYYY</option>
                      {years.map((y) => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                  <span style={{ display: "block", fontSize: "11px", color: "#6c757d", marginTop: "4px" }}>(Eg. 26 / JAN / 1990)</span>
                </div>

                {/* Captcha Box */}
                <div style={{ marginBottom: "14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "4px" }}>
                    <div style={{ flex: 1, height: "44px", background: "linear-gradient(90deg, #ffeb3b, #cddc39, #8bc34a, #00e676)", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "4px", letterSpacing: "4px", userSelect: "none" }}>
                      {captchaCode.split("").map((ch, idx) => (
                        <span
                          key={idx}
                          style={{
                            transform: `rotate(${((idx % 3) - 1) * 12}deg)`,
                            fontSize: "22px",
                            fontWeight: "bold",
                            fontFamily: "Courier, monospace",
                            color: idx % 2 === 0 ? "#b71c1c" : "#0d47a1",
                            margin: "0 3px",
                            display: "inline-block",
                          }}
                        >
                          {ch}
                        </span>
                      ))}
                    </div>
                    <button type="button" onClick={generateCaptcha} style={{ background: "#f1f3f5", border: "1px solid #ced4da", borderRadius: "4px", padding: "8px 12px", cursor: "pointer", fontSize: "15px" }} title="Refresh Captcha">
                      🔄
                    </button>
                  </div>

                  <input
                    type="text"
                    placeholder="Type 7 characters as shown in image"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    style={{ width: "100%", padding: "9px 11px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px", boxSizing: "border-box", marginTop: "8px" }}
                    required
                  />
                </div>

                <div style={{ textAlign: "center", marginTop: "20px" }}>
                  <button type="submit" style={{ backgroundColor: "#1565c0", color: "#ffffff", border: "none", borderRadius: "5px", padding: "10px 32px", fontSize: "14px", fontWeight: "bold", cursor: "pointer" }} disabled={loadingAdmit}>
                    {loadingAdmit ? "Verifying..." : "Login"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* VIEW 2: Admit Card Found */}
          {portalMode === "admitCard" && candidateData && (
            <div>
              <h3 style={{ fontSize: "22px", fontWeight: "bold", textAlign: "center", margin: "0 0 4px 0", color: "#1b5e20" }}>
                ADMIT CARD AVAILABLE
              </h3>
              <p style={{ fontSize: "13px", textAlign: "center", color: "#5f6c7b", margin: "0 0 20px 0" }}>
                Details matching roll number {candidateData.rollNumber || bsfRoll}
              </p>

              <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "10px", fontSize: "13px" }}>
                <tbody>
                  <tr>
                    <td style={{ padding: "8px", fontWeight: "bold", color: "#455a64", borderBottom: "1px solid #eceff1", width: "40%" }}>Candidate Name:</td>
                    <td style={{ padding: "8px", color: "#263238", borderBottom: "1px solid #eceff1" }}>{candidateData.name || "—"}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: "8px", fontWeight: "bold", color: "#455a64", borderBottom: "1px solid #eceff1" }}>Roll Number:</td>
                    <td style={{ padding: "8px", color: "#b71c1c", fontWeight: "bold", borderBottom: "1px solid #eceff1" }}>{candidateData.rollNumber || bsfRoll}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: "8px", fontWeight: "bold", color: "#455a64", borderBottom: "1px solid #eceff1" }}>Post Applied:</td>
                    <td style={{ padding: "8px", color: "#263238", borderBottom: "1px solid #eceff1" }}>{candidateData.postName || "Constable (GD)"}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: "8px", fontWeight: "bold", color: "#455a64", borderBottom: "1px solid #eceff1" }}>Exam Center:</td>
                    <td style={{ padding: "8px", color: "#263238", borderBottom: "1px solid #eceff1" }}>{candidateData.examCenter || "Assigned Venue"}</td>
                  </tr>
                </tbody>
              </table>

              <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginTop: "24px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={handleDownloadAdmitCard}
                  style={{ backgroundColor: "#2e7d32", color: "#fff", border: "none", padding: "10px 20px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer" }}
                >
                  📥 Download Admit Card (PDF)
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  style={{ backgroundColor: "#1565c0", color: "#fff", border: "none", padding: "10px 20px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer" }}
                >
                  🖨️ Print Summary
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCandidateData(null);
                    generateCaptcha();
                  }}
                  style={{ backgroundColor: "#78909c", color: "#ffffff", border: "none", borderRadius: "5px", padding: "10px 22px", fontSize: "13.5px", fontWeight: "bold", cursor: "pointer" }}
                >
                  Back
                </button>
              </div>
            </div>
          )}

          {/* VIEW 3: Candidate Registration */}
          {portalMode === "register" && (
            <div>
              <h3 style={{ fontSize: "22px", fontWeight: "bold", textAlign: "center", margin: "0 0 4px 0", color: "#212529" }}>
                NEW CANDIDATE REGISTRATION
              </h3>
              <p style={{ fontSize: "13px", textAlign: "center", color: "#5f6c7b", margin: "0 0 20px 0" }}>
                Create an applicant profile to apply online
              </p>

              <form onSubmit={handleRegister}>
                <div style={{ marginBottom: "14px" }}>
                  <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>
                    Full Name (as per Matriculation Certificate):
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter Full Name"
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    style={{ width: "100%", padding: "9px 11px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px", boxSizing: "border-box" }}
                  />
                </div>

                <div style={{ marginBottom: "14px" }}>
                  <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>Email Address:</label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    style={{ width: "100%", padding: "9px 11px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px", boxSizing: "border-box" }}
                  />
                </div>

                <div style={{ marginBottom: "14px" }}>
                  <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>Mobile Number:</label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile number"
                    value={regMobile}
                    onChange={(e) => setRegMobile(e.target.value)}
                    style={{ width: "100%", padding: "9px 11px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px", boxSizing: "border-box" }}
                  />
                </div>

                <div style={{ marginBottom: "14px" }}>
                  <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>Create Password:</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    style={{ width: "100%", padding: "9px 11px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px", boxSizing: "border-box" }}
                  />
                </div>

                <div style={{ textAlign: "center", marginTop: "22px" }}>
                  <button type="submit" style={{ backgroundColor: "#1565c0", color: "#ffffff", border: "none", borderRadius: "5px", padding: "10px 32px", fontSize: "14px", fontWeight: "bold", cursor: "pointer" }}>
                    Complete Registration & Apply →
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* VIEW 4: Multi-Step Application Form */}
          {portalMode === "apply" && (
            <div>
              {step < 4 && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px", borderBottom: "1px solid #eceff1", paddingBottom: "8px", fontSize: "12px", fontWeight: "bold" }}>
                  <span style={{ color: step === 1 ? "#0d47a1" : "#2e7d32", borderBottom: step === 1 ? "2px solid #0d47a1" : "none", paddingBottom: "5px" }}>1. Personal Info</span>
                  <span style={{ color: step === 2 ? "#0d47a1" : step > 2 ? "#2e7d32" : "#90a4ae" }}>2. Address & Post</span>
                  <span style={{ color: step === 3 ? "#0d47a1" : "#90a4ae" }}>3. Photo & Sign</span>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h4 style={{ color: "#0d47a1", margin: "0 0 14px 0", fontSize: "15px" }}>Step 1: Personal Details</h4>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Candidate Name</label>
                      <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box" }} required />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Father's Name</label>
                      <input type="text" value={formData.fatherName} onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box" }} required />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Mother's Name</label>
                      <input type="text" value={formData.motherName} onChange={(e) => setFormData({ ...formData, motherName: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box" }} required />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Gender</label>
                      <select value={formData.gender} onChange={(e) => setFormData({ ...formData, gender: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Date of Birth</label>
                      <input type="date" value={formData.dob} onChange={(e) => setFormData({ ...formData, dob: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box" }} required />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Category</label>
                      <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}>
                        <option value="General">General</option>
                        <option value="OBC">OBC</option>
                        <option value="SC">SC</option>
                        <option value="ST">ST</option>
                        <option value="EWS">EWS</option>
                      </select>
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "18px" }}>
                    <button onClick={() => setStep(2)} style={{ backgroundColor: "#1565c0", color: "#ffffff", border: "none", borderRadius: "5px", padding: "10px 24px", fontWeight: "bold", cursor: "pointer" }}>
                      Next: Address & Post →
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h4 style={{ color: "#0d47a1", margin: "0 0 14px 0", fontSize: "15px" }}>Step 2: Post & Communication Address</h4>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Post Applied</label>
                      <input type="text" value={formData.postName} onChange={(e) => setFormData({ ...formData, postName: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Mobile Number</label>
                      <input type="text" value={formData.mobile} onChange={(e) => setFormData({ ...formData, mobile: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box" }} required />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>District</label>
                      <input type="text" value={formData.district} onChange={(e) => setFormData({ ...formData, district: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box" }} required />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>State</label>
                      <input type="text" value={formData.state} onChange={(e) => setFormData({ ...formData, state: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box" }} required />
                    </div>
                    <div style={{ gridColumn: "span 2" }}>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Complete Address</label>
                      <textarea rows={2} value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box" }} required />
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: "18px" }}>
                    <button onClick={() => setStep(1)} style={{ backgroundColor: "#78909c", color: "#fff", border: "none", borderRadius: "5px", padding: "10px 20px", fontWeight: "bold", cursor: "pointer" }}>← Back</button>
                    <button onClick={() => setStep(3)} style={{ backgroundColor: "#1565c0", color: "#ffffff", border: "none", borderRadius: "5px", padding: "10px 24px", fontWeight: "bold", cursor: "pointer" }}>Next: Uploads →</button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h4 style={{ color: "#0d47a1", margin: "0 0 14px 0", fontSize: "15px" }}>Step 3: Document Attachments</h4>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <div style={{ background: "#f8f9fa", border: "1px dashed #90caf9", padding: "12px", borderRadius: "6px" }}>
                      <label style={{ display: "block", fontSize: "12.5px", fontWeight: "bold", marginBottom: "6px" }}>Passport Size Photo</label>
                      <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files[0])} />
                      {photoFile && <small style={{ color: "#2e7d32", display: "block", marginTop: "4px" }}>Selected: {photoFile.name}</small>}
                    </div>

                    <div style={{ background: "#f8f9fa", border: "1px dashed #90caf9", padding: "12px", borderRadius: "6px" }}>
                      <label style={{ display: "block", fontSize: "12.5px", fontWeight: "bold", marginBottom: "6px" }}>Candidate Signature</label>
                      <input type="file" accept="image/*" onChange={(e) => setSignatureFile(e.target.files[0])} />
                      {signatureFile && <small style={{ color: "#2e7d32", display: "block", marginTop: "4px" }}>Selected: {signatureFile.name}</small>}
                    </div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: "22px" }}>
                    <button type="button" onClick={() => setStep(2)} style={{ backgroundColor: "#78909c", color: "#fff", border: "none", borderRadius: "5px", padding: "10px 20px", fontWeight: "bold", cursor: "pointer" }}>← Back</button>
                    <button type="button" onClick={handleApplySubmit} disabled={loadingApply} style={{ background: "linear-gradient(135deg, #2e7d32, #1b5e20)", color: "#fff", border: "none", padding: "10px 24px", borderRadius: "5px", cursor: "pointer", fontWeight: "bold", opacity: loadingApply ? 0.7 : 1 }}>
                      {loadingApply ? "Submitting..." : "Confirm & Submit Application"}
                    </button>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div style={{ textAlign: "center", padding: "24px 10px" }}>
                  <div style={{ fontSize: "40px", marginBottom: "8px" }}>🎉</div>
                  <h3 style={{ color: "#2e7d32", margin: "0 0 8px 0" }}>Application Submitted Successfully!</h3>
                  <p style={{ color: "#455a64", fontSize: "14px" }}>Your Application Reference Number is:</p>
                  <div style={{ display: "inline-block", background: "#e8f5e9", color: "#1b5e20", border: "1px solid #a5d6a7", padding: "6px 16px", borderRadius: "14px", fontWeight: "bold", fontSize: "15px" }}>
                    {submittedAppNo}
                  </div>
                  <p style={{ color: "#78909c", fontSize: "12px", marginTop: "12px" }}>
                    Your application has been stored. Once approved by the administrator, your Roll Number will be assigned.
                  </p>
                  <button type="button" onClick={() => { setStep(1); setSubmittedAppNo(""); setPortalMode("admitCard"); }} style={{ backgroundColor: "#1565c0", color: "#ffffff", border: "none", borderRadius: "5px", padding: "10px 28px", fontWeight: "bold", cursor: "pointer", marginTop: "10px" }}>
                    Return to Login
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* 5. Portal Footer */}
      <footer style={{ backgroundColor: "#ffffff", borderTop: "1px solid #cfd8dc", padding: "16px 20px", textAlign: "center", marginTop: "auto" }}>
        <div style={{ fontSize: "12px", fontWeight: "600", color: "#37474f" }}>
          Exam Management System — Online Candidate &amp; Admit Card Portal
        </div>
        <p style={{ margin: "4px 0 0 0", fontSize: "11px", color: "#607d8b" }}>
          Academic / Demo Project built with Spring Boot &amp; React. Not affiliated with any government agency.
        </p>
      </footer>
    </div>
  );
}
