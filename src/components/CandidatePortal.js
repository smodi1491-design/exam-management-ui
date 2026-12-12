import React, { useState, useEffect } from "react";
import Home from "./Home";
import { API_BASE_URL } from "../services/api";

const MONTHS = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

function matchesDob(storedDob, day, monthAbbr, year) {
  if (!storedDob || !String(storedDob).trim()) return true;
  const raw = String(storedDob).trim().toUpperCase();
  const monthIdx = MONTHS.indexOf(monthAbbr);
  const mm = String(monthIdx + 1).padStart(2, "0");

  const candidates = [
    `${year}-${mm}-${day}`,
    `${day}-${mm}-${year}`,
    `${day}/${mm}/${year}`,
    `${day}-${monthAbbr}-${year}`,
    `${day}/${monthAbbr}/${year}`,
  ];
  return candidates.includes(raw);
}

export default function CandidatePortal({ onBackToDashboard }) {
  const [portalMode, setPortalMode] = useState("admitCard"); // "home", "admitCard", "login", "register", "apply", "status"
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

  // --- 2. Candidate Email Login & Forgot Password State ---
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [loggedUser, setLoggedUser] = useState(null);
  const [loadingUserLogin, setLoadingUserLogin] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotMobile, setForgotMobile] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [showForgotNewPwd, setShowForgotNewPwd] = useState(false);
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [showForgotConfirmPwd, setShowForgotConfirmPwd] = useState(false);
  const [loadingForgot, setLoadingForgot] = useState(false);

  // --- 3. Registration State ---
  const [regFullName, setRegFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regMobile, setRegMobile] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showRegPwd, setShowRegPwd] = useState(false);
  const [regEmailOtp, setRegEmailOtp] = useState("");
  const [regMobileOtp, setRegMobileOtp] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailOtpTimer, setEmailOtpTimer] = useState(0);
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);
  const [verifyingEmailOtp, setVerifyingEmailOtp] = useState(false);
  const [mobileOtpSent, setMobileOtpSent] = useState(false);
  const [mobileVerified, setMobileVerified] = useState(false);
  const [mobileOtpTimer, setMobileOtpTimer] = useState(0);
  const [sendingMobileOtp, setSendingMobileOtp] = useState(false);
  const [verifyingMobileOtp, setVerifyingMobileOtp] = useState(false);
  const [regSuccess, setRegSuccess] = useState(false);

  // --- 4. Unified Application Form State ---
  const [formData, setFormData] = useState({
    name: "",
    fatherName: "",
    motherName: "",
    gender: "Male",
    dob: "",
    category: "General",
    postName: "Constable (GD)",
    aadhaarNumber: "",
    email: "",
    mobile: "",
    address: "",
    district: "",
    state: "",
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [signatureFile, setSignatureFile] = useState(null);
  const [certificateFile, setCertificateFile] = useState(null);
  const [aadhaarFile, setAadhaarFile] = useState(null);
  const [thumbFile, setThumbFile] = useState(null);
  const [submittedAppNo, setSubmittedAppNo] = useState("");

  // --- 5. Application Status Tracker State ---
  const [statusQuery, setStatusQuery] = useState("");
  const [statusResult, setStatusResult] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(false);

  // --- 6. Fee Payment State ---
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [payingFee, setPayingFee] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState(null);

  const BASE_URL = API_BASE_URL;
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

  useEffect(() => {
    if (!emailOtpSent || emailVerified || emailOtpTimer <= 0) return;
    const id = setTimeout(() => {
      setEmailOtpTimer((t) => {
        if (t <= 1) {
          setNotification({
            text: `Gmail OTP expired (1 minute completed). Please click Resend OTP for ${regEmail.trim()}.`,
            type: "error",
          });
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearTimeout(id);
  }, [emailOtpSent, emailVerified, emailOtpTimer, regEmail]);

  useEffect(() => {
    if (!mobileOtpSent || mobileVerified || mobileOtpTimer <= 0) return;
    const id = setTimeout(() => {
      setMobileOtpTimer((t) => {
        if (t <= 1) {
          setNotification({
            text: `Mobile SMS OTP expired (1 minute completed). Please click Resend OTP for ${regMobile}.`,
            type: "error",
          });
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearTimeout(id);
  }, [mobileOtpSent, mobileVerified, mobileOtpTimer, regMobile]);

  const [modeHistory, setModeHistory] = useState([]);

  const switchMode = (mode) => {
    if (mode !== portalMode) {
      setModeHistory((prev) => [...prev, portalMode]);
    }
    setPortalMode(mode);
    setNotification({ text: "", type: "" });
    if (mode !== "admitCard") {
      setCandidateData(null);
    }
    if (mode !== "login") {
      setForgotMode(false);
    }
    if (mode !== "register") {
      setRegSuccess(false);
    }
  };

  const handleBack = () => {
    setNotification({ text: "", type: "" });
    if (forgotMode) {
      setForgotMode(false);
      return;
    }
    if (candidateData) {
      setCandidateData(null);
      return;
    }
    if (portalMode === "apply" && submittedAppNo) {
      setSubmittedAppNo("");
      return;
    }
    if (modeHistory.length > 0) {
      const prevMode = modeHistory[modeHistory.length - 1];
      setModeHistory((prev) => prev.slice(0, -1));
      setPortalMode(prevMode);
      return;
    }
    if (portalMode !== "home") {
      setPortalMode("home");
      return;
    }
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "/";
    }
  };

  // --- Admit Card Verification ---
  const handleAdmitCardLogin = async (e) => {
    e.preventDefault();
    setNotification({ text: "", type: "" });

    if (!bsfRoll.trim()) {
      setNotification({ text: "Please enter your BSF Roll Number.", type: "error" });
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
      if (!matchesDob(data.dateOfBirth, dobDay, dobMonth, dobYear)) {
        throw new Error("Date of Birth does not match candidate records.");
      }
      setCandidateData(data);
    } catch (err) {
      setNotification({ text: err.message, type: "error" });
      generateCaptcha();
    } finally {
      setLoadingAdmit(false);
    }
  };

  // --- Candidate Email/Password Login ---
  const handleCandidateUserLogin = async (e) => {
    e.preventDefault();
    setNotification({ text: "", type: "" });
    setLoadingUserLogin(true);
    try {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Invalid email or password.");
      }
      setLoggedUser(data);
      setFormData((prev) => ({
        ...prev,
        name: data.fullName || prev.name,
        email: data.email || loginEmail.trim(),
      }));
      setStatusQuery(data.email || loginEmail.trim());
      setNotification({ text: `Welcome back, ${data.fullName || data.email}!`, type: "success" });
    } catch (err) {
      setNotification({ text: err.message, type: "error" });
    } finally {
      setLoadingUserLogin(false);
    }
  };

  const validateStrongPassword = (pwd) => {
    if (!pwd || pwd.length < 6) {
      return "Password must be at least 6 characters long and include uppercase, lowercase, number, and special character.";
    }
    const missing = [];
    if (!/[A-Z]/.test(pwd)) missing.push("1 uppercase letter (A-Z)");
    if (!/[a-z]/.test(pwd)) missing.push("1 lowercase letter (a-z)");
    if (!/[0-9]/.test(pwd)) missing.push("1 number (0-9)");
    if (!/[^A-Za-z0-9]/.test(pwd)) missing.push("1 special character (e.g., @, #, $, !)");
    if (missing.length > 0) {
      return `Password must include ${missing.join(", ")}.`;
    }
    return "";
  };

  const renderPasswordHints = (pwd) => {
    const checks = [
      { label: "6+ characters", ok: pwd.length >= 6 },
      { label: "Uppercase (A-Z)", ok: /[A-Z]/.test(pwd) },
      { label: "Lowercase (a-z)", ok: /[a-z]/.test(pwd) },
      { label: "Number (0-9)", ok: /[0-9]/.test(pwd) },
      { label: "Special key (@#$!)", ok: /[^A-Za-z0-9]/.test(pwd) },
    ];
    return (
      <div style={{ marginTop: "6px", fontSize: "11px", color: "#546e7a", lineHeight: 1.5 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 10px" }}>
          {checks.map((c) => (
            <span
              key={c.label}
              style={{
                color: pwd.length === 0 ? "#607d8b" : c.ok ? "#2e7d32" : "#c62828",
                fontWeight: pwd.length > 0 ? "bold" : "normal",
              }}
            >
              {pwd.length === 0 ? "•" : c.ok ? "✓" : "✕"} {c.label}
            </span>
          ))}
        </div>
      </div>
    );
  };

  const renderPasswordInput = ({ value, onChange, placeholder, show, onToggle, name, autoComplete }) => (
    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
      <input
        type={show ? "text" : "password"}
        required
        name={name}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        style={{
          width: "100%",
          padding: "9px 44px 9px 11px",
          fontSize: "13px",
          border: "1px solid #ced4da",
          borderRadius: "4px",
          boxSizing: "border-box",
        }}
      />
      <button
        type="button"
        className="pwd-eye-btn"
        onClick={onToggle}
        title={show ? "Hide password" : "Show password"}
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
            <line x1="1" y1="1" x2="23" y2="23" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );

  // --- Step 1: Send & Verify Gmail / Email OTP first ---
  const handleSendEmailOtp = async () => {
    setNotification({ text: "", type: "" });
    if (!regEmail.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(regEmail.trim())) {
      setNotification({ text: "Please enter a valid Email / Gmail address.", type: "error" });
      return;
    }
    setSendingEmailOtp(true);
    try {
      const res = await fetch(`${BASE_URL}/api/auth/send-email-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: regEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Could not send Gmail / Email OTP.");
      }
      setEmailOtpSent(true);
      setEmailVerified(false);
      setEmailOtpTimer(data.expiresInSeconds || 60);
      setMobileOtpSent(false);
      setMobileVerified(false);
      setMobileOtpTimer(0);
      setRegEmailOtp("");
      setNotification({ text: data.message, type: "success" });
    } catch (err) {
      setNotification({ text: err.message, type: "error" });
    } finally {
      setSendingEmailOtp(false);
    }
  };

  const handleVerifyEmailOtp = async () => {
    setNotification({ text: "", type: "" });
    if (emailOtpTimer <= 0) {
      setNotification({
        text: `Gmail OTP expired (1 minute completed). Please click Resend OTP for ${regEmail.trim()}.`,
        type: "error",
      });
      return;
    }
    if (!regEmailOtp.trim()) {
      setNotification({ text: "Please enter the Gmail / Email OTP.", type: "error" });
      return;
    }
    setVerifyingEmailOtp(true);
    try {
      const res = await fetch(`${BASE_URL}/api/auth/verify-email-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: regEmail.trim(), otp: regEmailOtp.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Email OTP verification failed.");
      }
      setEmailVerified(true);
      setEmailOtpTimer(0);
      setNotification({ text: data.message, type: "success" });
    } catch (err) {
      setEmailVerified(false);
      if (/expired/i.test(err.message)) {
        setEmailOtpTimer(0);
      }
      setNotification({ text: err.message, type: "error" });
    } finally {
      setVerifyingEmailOtp(false);
    }
  };

  // --- Step 2: Send & Verify Mobile Number OTP after Gmail is verified ---
  const handleSendMobileOtp = async () => {
    setNotification({ text: "", type: "" });
    if (!emailVerified) {
      setNotification({ text: "Please verify your Gmail / Email OTP first before verifying Mobile Number.", type: "error" });
      return;
    }
    const cleanMobile = regMobile.replace(/\D/g, "");
    if (cleanMobile.length !== 10) {
      setNotification({ text: "Please enter a valid 10-digit Mobile Number.", type: "error" });
      return;
    }
    setSendingMobileOtp(true);
    try {
      const res = await fetch(`${BASE_URL}/api/auth/send-mobile-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: regEmail.trim(), mobileNumber: cleanMobile }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Could not send Mobile OTP.");
      }
      setMobileOtpSent(true);
      setMobileVerified(false);
      setMobileOtpTimer(data.expiresInSeconds || 60);
      setRegMobileOtp("");
      setNotification({ text: data.message, type: "success" });
    } catch (err) {
      setNotification({ text: err.message, type: "error" });
    } finally {
      setSendingMobileOtp(false);
    }
  };

  const handleVerifyMobileOtp = async () => {
    setNotification({ text: "", type: "" });
    if (mobileOtpTimer <= 0) {
      setNotification({
        text: `Mobile SMS OTP expired (1 minute completed). Please click Resend OTP for ${regMobile}.`,
        type: "error",
      });
      return;
    }
    if (!regMobileOtp.trim()) {
      setNotification({ text: "Please enter the Mobile Number OTP.", type: "error" });
      return;
    }
    setVerifyingMobileOtp(true);
    try {
      const res = await fetch(`${BASE_URL}/api/auth/verify-mobile-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobileNumber: regMobile.replace(/\D/g, ""), otp: regMobileOtp.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Mobile OTP verification failed.");
      }
      setMobileVerified(true);
      setMobileOtpTimer(0);
      setNotification({ text: data.message, type: "success" });
    } catch (err) {
      setMobileVerified(false);
      if (/expired/i.test(err.message)) {
        setMobileOtpTimer(0);
      }
      setNotification({ text: err.message, type: "error" });
    } finally {
      setVerifyingMobileOtp(false);
    }
  };

  // --- Registration Submission ---
  const handleRegister = async (e) => {
    e.preventDefault();
    setNotification({ text: "", type: "" });
    const pwdError = validateStrongPassword(regPassword);
    if (pwdError) {
      setNotification({ text: pwdError, type: "error" });
      return;
    }
    if (!emailVerified) {
      setNotification({ text: "Step 1 required: Please verify your Gmail / Email OTP first.", type: "error" });
      return;
    }
    if (!mobileVerified) {
      setNotification({ text: "Step 2 required: Please verify your Mobile Number OTP.", type: "error" });
      return;
    }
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
        setRegSuccess(true);
        setNotification({
          text: "Registration successful! Gmail/Email and Mobile OTP verified. You can now sign in or open the Application Form.",
          type: "success",
        });
        setLoginEmail(regEmail.trim());
        setFormData((prev) => ({
          ...prev,
          name: regFullName,
          email: regEmail,
          mobile: regMobile,
        }));
        setRegPassword("");
        setRegEmailOtp("");
        setRegMobileOtp("");
        setEmailOtpSent(false);
        setEmailVerified(false);
        setMobileOtpSent(false);
        setMobileVerified(false);
      } else {
        setNotification({ text: data.message || "Registration failed", type: "error" });
      }
    } catch (err) {
      setNotification({ text: "Server connection failed.", type: "error" });
    }
  };

  // --- Forgot Password Submission ---
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setNotification({ text: "", type: "" });
    const pwdError = validateStrongPassword(forgotNewPassword);
    if (pwdError) {
      setNotification({ text: pwdError, type: "error" });
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      setNotification({ text: "New password and Confirm password do not match.", type: "error" });
      return;
    }
    setLoadingForgot(true);
    try {
      const res = await fetch(`${BASE_URL}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          mobileNumber: forgotMobile.trim(),
          newPassword: forgotNewPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Could not reset password.");
      }
      setNotification({ text: data.message, type: "success" });
      setLoginEmail(forgotEmail.trim());
      setForgotMode(false);
      setForgotNewPassword("");
      setForgotConfirmPassword("");
    } catch (err) {
      setNotification({ text: err.message, type: "error" });
    } finally {
      setLoadingForgot(false);
    }
  };

  // --- Online Application Submission ---
  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setNotification({ text: "", type: "" });

    if (
      !formData.name.trim() ||
      !formData.fatherName.trim() ||
      !formData.motherName.trim() ||
      !formData.dob ||
      !formData.email.trim() ||
      !formData.mobile.trim() ||
      !formData.district.trim() ||
      !formData.state.trim() ||
      !formData.address.trim()
    ) {
      setNotification({ text: "Please fill all required Candidate Details before submitting.", type: "error" });
      return;
    }

    const cleanMobile = formData.mobile.replace(/\D/g, "");
    if (cleanMobile.length !== 10) {
      setNotification({ text: "Mobile Number must be exactly 10 digits.", type: "error" });
      return;
    }

    setLoadingApply(true);

    const submissionData = new FormData();
    Object.keys(formData).forEach((key) => {
      submissionData.append(key, key === "mobile" ? cleanMobile : formData[key]);
    });
    if (photoFile) submissionData.append("photo", photoFile);
    if (signatureFile) submissionData.append("signature", signatureFile);
    if (certificateFile) submissionData.append("certificate", certificateFile);
    if (aadhaarFile) submissionData.append("aadhaarCard", aadhaarFile);
    if (thumbFile) submissionData.append("thumbPhoto", thumbFile);

    try {
      const res = await fetch(`${BASE_URL}/api/candidate-portal/apply`, {
        method: "POST",
        body: submissionData,
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setSubmittedAppNo(result.applicationNumber);
        setStatusQuery(result.applicationNumber);
        setNotification({ text: "Application & uploaded documents saved to database successfully!", type: "success" });
      } else {
        setNotification({ text: result.message || "Form submission failed.", type: "error" });
      }
    } catch (err) {
      setNotification({ text: "Server connection error during upload.", type: "error" });
    } finally {
      setLoadingApply(false);
    }
  };

  // --- Application Status Lookup ---
  const handleCheckStatus = async (e, overrideQuery) => {
    if (e) e.preventDefault();
    const q = (overrideQuery || statusQuery || "").trim();
    if (!q) {
      setNotification({ text: "Enter Application Number, Roll Number, or Email.", type: "error" });
      return;
    }
    setNotification({ text: "", type: "" });
    setLoadingStatus(true);
    try {
      const res = await fetch(`${BASE_URL}/api/candidate-portal/status/${encodeURIComponent(q)}`);
      if (!res.ok) {
        throw new Error("No application found matching: " + q);
      }
      const data = await res.json();
      setStatusResult(data);
    } catch (err) {
      setStatusResult(null);
      setNotification({ text: err.message, type: "error" });
    } finally {
      setLoadingStatus(false);
    }
  };

  // --- Online Application Fee Payment ---
  const handlePayApplicationFee = async (applicationNo) => {
    const appRef = (applicationNo || "").trim();
    if (!appRef) {
      setNotification({ text: "Application reference number is missing.", type: "error" });
      return;
    }
    setNotification({ text: "", type: "" });
    setPayingFee(true);
    try {
      const orderRes = await fetch(`${BASE_URL}/api/payments/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationNumber: appRef,
          amount: 100.0,
          paymentMethod,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.transaction?.transactionRef) {
        throw new Error(orderData.message || "Failed to initiate payment order.");
      }

      const confirmRes = await fetch(`${BASE_URL}/api/payments/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionRef: orderData.transaction.transactionRef,
          paymentMethod,
        }),
      });
      const confirmData = await confirmRes.json();
      if (!confirmRes.ok || !confirmData.success) {
        throw new Error(confirmData.message || "Payment confirmation failed.");
      }

      setPaymentReceipt(confirmData.transaction);
      setStatusResult((prev) => (prev ? { ...prev, paymentStatus: "PAID" } : prev));
      setNotification({ text: "Application fee (₹100) paid successfully!", type: "success" });
    } catch (err) {
      setNotification({ text: err.message, type: "error" });
    } finally {
      setPayingFee(false);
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

  const wideCard = portalMode === "apply" || portalMode === "home" || portalMode === "status";

  return (
    <div style={{ backgroundColor: "#eef2f6", minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "Arial, sans-serif" }}>
      
      {/* 1. Official Government Top Strip */}
      <div style={{ backgroundColor: "#0b2239", color: "#d9e2ec", fontSize: "11px", padding: "6px 24px", borderBottom: "1px solid #1a365d" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: "bold", letterSpacing: "0.5px" }}>
          <span>🇮🇳 भारत सरकार | GOVERNMENT OF INDIA</span>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <span>गृह मंत्रालय | MINISTRY OF HOME AFFAIRS</span>
            <button
              type="button"
              onClick={onBackToDashboard || (() => (window.location.href = "/admin"))}
              style={{ background: "#1e4976", color: "#ffffff", border: "1px solid #336699", borderRadius: "4px", padding: "3px 10px", fontSize: "11px", fontWeight: "bold", cursor: "pointer" }}
            >
              Admin Dashboard →
            </button>
          </div>
        </div>
      </div>

      {/* 2. Official Portal Main Header */}
      <header style={{ backgroundColor: "#ffffff", borderBottom: "1px solid #cfd8dc", padding: "14px 24px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          
          {/* Left: National Emblem */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", width: "240px" }}>
            <img
              src="/india.jpg"
              alt="National Emblem"
              style={{ height: "65px", width: "auto", objectFit: "contain" }}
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

          {/* Center: Bilingual BSF Portal Title */}
          <div style={{ textAlign: "center", flex: 1 }}>
            <h1 style={{ fontSize: "27px", fontWeight: "900", margin: 0, color: "#0d233a", letterSpacing: "0.5px" }}>
              सीमा सुरक्षा बल
            </h1>
            <h2 style={{ fontSize: "22px", fontWeight: "900", margin: "2px 0 0 0", color: "#0d233a", letterSpacing: "1px" }}>
              BORDER SECURITY FORCE
            </h2>
            <div style={{ fontSize: "11.5px", color: "#b71c1c", fontWeight: "bold", marginTop: "3px", letterSpacing: "0.6px" }}>
              RECRUITMENT &amp; EXAMINATION PORTAL – 2026
            </div>
          </div>

          {/* Right: BSF Emblem */}
          <div style={{ display: "flex", justifyContent: "flex-end", width: "240px" }}>
            <img
              src="/bsf_logo.jpg"
              alt="BSF Emblem"
              style={{ height: "70px", width: "auto", objectFit: "contain" }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "https://upload.wikimedia.org/wikipedia/commons/e/e0/Border_Security_Force_Logo.png";
              }}
            />
          </div>
        </div>
      </header>

      {/* 3. Official Indian Tricolor Divider */}
      <div style={{ height: "4px", display: "flex", width: "100%" }}>
        <div style={{ flex: 1, backgroundColor: "#FF9933" }} />
        <div style={{ flex: 1, backgroundColor: "#FFFFFF" }} />
        <div style={{ flex: 1, backgroundColor: "#138808" }} />
      </div>

      {/* 4. Center Portal Card */}
      <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 14px" }}>
        <div
          className="animated-border-card"
          style={{ backgroundColor: "#ffffff", borderRadius: "12px", boxShadow: "0 6px 20px rgba(0,0,0,0.08)", width: "100%", maxWidth: wideCard ? "800px" : "520px", padding: "24px 28px", boxSizing: "border-box", border: "1px solid #dbe2ea" }}
        >
          
          {/* Top Switcher Tabs */}
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "12px", borderBottom: "1px solid #e0e0e0", paddingBottom: "10px" }}>
            {[
              { id: "home", label: "Home & Notices" },
              { id: "admitCard", label: "Admit Card Login" },
              { id: "login", label: "Candidate Login" },
              { id: "register", label: "New Registration" },
              { id: "apply", label: "Application Form" },
              { id: "status", label: "Check Status" },
            ].map((tab) => {
              const active = portalMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchMode(tab.id)}
                  style={{
                    flex: "1 1 auto",
                    padding: "8px 10px",
                    background: active ? "#0d47a1" : "#f1f3f5",
                    color: active ? "#ffffff" : "#495057",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontWeight: "bold",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Universal Back & Main Page Bar */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
            <button
              type="button"
              onClick={handleBack}
              style={{
                padding: "6px 12px",
                background: "#eef2f7",
                color: "#0b2e59",
                border: "1px solid #cbd5e1",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: "bold",
              }}
            >
              ← Back
            </button>
            <div style={{ display: "flex", gap: "8px" }}>
              {portalMode !== "home" && (
                <button
                  type="button"
                  onClick={() => switchMode("home")}
                  style={{
                    padding: "6px 12px",
                    background: "#ffffff",
                    color: "#0b2e59",
                    border: "1px solid #cbd5e1",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontWeight: "bold",
                  }}
                >
                  🏠 Main Page
                </button>
              )}
              <button
                type="button"
                onClick={() => (window.location.href = "/")}
                style={{
                  padding: "6px 12px",
                  background: "#ffffff",
                  color: "#475569",
                  border: "1px solid #cbd5e1",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "12px",
                  fontWeight: "bold",
                }}
              >
                Admin Login
              </button>
            </div>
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

          {/* VIEW 0: Home & Live Notifications */}
          {portalMode === "home" && (
            <Home onNavigateMode={(mode) => switchMode(mode)} />
          )}

          {/* VIEW 1: Admit Card Login */}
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
                    BSF Roll Number:
                  </label>
                  <input
                    type="text"
                    placeholder="Enter BSF Roll Number"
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
                      {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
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
                  <tr>
                    <td style={{ padding: "8px", fontWeight: "bold", color: "#455a64", borderBottom: "1px solid #eceff1" }}>Room Number:</td>
                    <td style={{ padding: "8px", color: "#0d47a1", fontWeight: "bold", borderBottom: "1px solid #eceff1" }}>{candidateData.roomNumber || "Room-101"}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: "8px", fontWeight: "bold", color: "#455a64", borderBottom: "1px solid #eceff1" }}>Exam Date / Shift:</td>
                    <td style={{ padding: "8px", color: "#263238", borderBottom: "1px solid #eceff1" }}>{candidateData.examDate || "TBA"} ({candidateData.examShift || "Shift 1"})</td>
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

          {/* VIEW 2B: Candidate Email/Password Login + Forgot Password */}
          {portalMode === "login" && (
            <div>
              {!loggedUser && !forgotMode ? (
                <>
                  <h3 style={{ fontSize: "21px", fontWeight: "bold", textAlign: "center", margin: "0 0 4px 0", color: "#212529" }}>
                    CANDIDATE ACCOUNT LOGIN
                  </h3>
                  <p style={{ fontSize: "13px", textAlign: "center", color: "#5f6c7b", margin: "0 0 18px 0" }}>
                    Sign in with your registered email and password
                  </p>
                  <form onSubmit={handleCandidateUserLogin}>
                    <div style={{ marginBottom: "14px" }}>
                      <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>
                        Registered Email:
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="name@example.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        style={{ width: "100%", padding: "9px 11px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px", boxSizing: "border-box" }}
                      />
                    </div>
                    <div style={{ marginBottom: "16px" }}>
                      <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>
                        Password:
                      </label>
                      {renderPasswordInput({
                        value: loginPassword,
                        onChange: (e) => setLoginPassword(e.target.value),
                        placeholder: "••••••••",
                        show: showLoginPwd,
                        onToggle: () => setShowLoginPwd((v) => !v),
                        name: "loginPassword",
                        autoComplete: "current-password",
                      })}
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <button type="submit" disabled={loadingUserLogin} style={{ backgroundColor: "#1565c0", color: "#fff", border: "none", borderRadius: "5px", padding: "10px 30px", fontSize: "14px", fontWeight: "bold", cursor: "pointer" }}>
                        {loadingUserLogin ? "Signing in..." : "Sign In"}
                      </button>
                    </div>
                  </form>
                  <div style={{ textAlign: "center", marginTop: "14px" }}>
                    <button
                      type="button"
                      onClick={() => {
                        setNotification({ text: "", type: "" });
                        setForgotEmail(loginEmail);
                        setForgotMode(true);
                      }}
                      style={{ background: "none", border: "none", color: "#1565c0", fontSize: "12.5px", fontWeight: "bold", cursor: "pointer", textDecoration: "underline" }}
                    >
                      Forgot Password?
                    </button>
                  </div>
                </>
              ) : !loggedUser && forgotMode ? (
                <>
                  <h3 style={{ fontSize: "20px", fontWeight: "bold", textAlign: "center", margin: "0 0 4px 0", color: "#0d233a" }}>
                    RESET CANDIDATE PASSWORD
                  </h3>
                  <p style={{ fontSize: "12.5px", textAlign: "center", color: "#5f6c7b", margin: "0 0 16px 0" }}>
                    Verify your registered email and mobile number to set a new password
                  </p>
                  <form onSubmit={handleForgotPassword}>
                    <div style={{ marginBottom: "12px" }}>
                      <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>
                        Registered Email:
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="name@example.com"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        style={{ width: "100%", padding: "9px 11px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px", boxSizing: "border-box" }}
                      />
                    </div>
                    <div style={{ marginBottom: "12px" }}>
                      <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>
                        Registered Mobile Number:
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="10-digit registered mobile"
                        value={forgotMobile}
                        onChange={(e) => setForgotMobile(e.target.value)}
                        style={{ width: "100%", padding: "9px 11px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px", boxSizing: "border-box" }}
                      />
                    </div>
                    <div style={{ marginBottom: "12px" }}>
                      <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>
                        New Password (min 6 chars):
                      </label>
                      {renderPasswordInput({
                        value: forgotNewPassword,
                        onChange: (e) => setForgotNewPassword(e.target.value),
                        placeholder: "Enter new password",
                        show: showForgotNewPwd,
                        onToggle: () => setShowForgotNewPwd((v) => !v),
                        name: "forgotNewPassword",
                        autoComplete: "new-password",
                      })}
                      {renderPasswordHints(forgotNewPassword)}
                    </div>
                    <div style={{ marginBottom: "16px" }}>
                      <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>
                        Confirm New Password:
                      </label>
                      {renderPasswordInput({
                        value: forgotConfirmPassword,
                        onChange: (e) => setForgotConfirmPassword(e.target.value),
                        placeholder: "Re-enter new password",
                        show: showForgotConfirmPwd,
                        onToggle: () => setShowForgotConfirmPwd((v) => !v),
                        name: "forgotConfirmPassword",
                        autoComplete: "new-password",
                      })}
                    </div>
                    <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotMode(false);
                          setNotification({ text: "", type: "" });
                        }}
                        style={{ backgroundColor: "#78909c", color: "#fff", border: "none", borderRadius: "5px", padding: "10px 18px", fontSize: "13px", fontWeight: "bold", cursor: "pointer" }}
                      >
                        ← Back to Sign In
                      </button>
                      <button
                        type="submit"
                        disabled={loadingForgot}
                        style={{ backgroundColor: "#2e7d32", color: "#fff", border: "none", borderRadius: "5px", padding: "10px 22px", fontSize: "13.5px", fontWeight: "bold", cursor: "pointer" }}
                      >
                        {loadingForgot ? "Resetting..." : "Reset Password"}
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div style={{ textAlign: "center", padding: "10px 4px" }}>
                  <h3 style={{ margin: "0 0 6px 0", color: "#0d47a1" }}>Welcome, {loggedUser.fullName || loggedUser.email}</h3>
                  <p style={{ fontSize: "13px", color: "#546e7a", margin: "0 0 18px 0" }}>
                    Signed in as {loggedUser.email}
                  </p>
                  <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
                    <button type="button" onClick={() => { setSubmittedAppNo(""); switchMode("apply"); }} style={{ backgroundColor: "#2e7d32", color: "#fff", border: "none", padding: "10px 16px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer" }}>
                      Fill Application Form
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPortalMode("status");
                        handleCheckStatus(null, loggedUser.email);
                      }}
                      style={{ backgroundColor: "#1565c0", color: "#fff", border: "none", padding: "10px 16px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer" }}
                    >
                      Check My Status
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoggedUser(null)}
                      style={{ backgroundColor: "#78909c", color: "#fff", border: "none", padding: "10px 16px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer" }}
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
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

                {/* Step 1: Email / Gmail Address + First OTP Verification */}
                <div style={{ marginBottom: "14px" }}>
                  <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>
                    1. Email / Gmail Address {emailVerified && <span style={{ color: "#2e7d32" }}>✅ Verified</span>}:
                  </label>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <input
                      type="email"
                      name="regEmail"
                      autoComplete="email"
                      required
                      placeholder="name@gmail.com"
                      value={regEmail}
                      onChange={(e) => {
                        setRegEmail(e.target.value);
                        setEmailOtpSent(false);
                        setEmailVerified(false);
                        setEmailOtpTimer(0);
                        setMobileOtpSent(false);
                        setMobileVerified(false);
                        setMobileOtpTimer(0);
                        setRegSuccess(false);
                      }}
                      style={{ flex: 1, padding: "9px 11px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px", boxSizing: "border-box" }}
                    />
                    <button
                      type="button"
                      disabled={sendingEmailOtp || emailVerified || (emailOtpSent && emailOtpTimer > 0)}
                      onClick={handleSendEmailOtp}
                      style={{
                        backgroundColor: emailVerified ? "#2e7d32" : "#0d47a1",
                        color: "#fff",
                        border: "none",
                        borderRadius: "4px",
                        padding: "9px 12px",
                        fontSize: "12px",
                        fontWeight: "bold",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {emailVerified
                        ? "✓ Verified"
                        : sendingEmailOtp
                          ? "Sending..."
                          : emailOtpSent && emailOtpTimer > 0
                            ? `Resend (${emailOtpTimer}s)`
                            : emailOtpSent
                              ? "Resend OTP"
                              : "Send Gmail OTP"}
                    </button>
                  </div>

                  {emailOtpSent && !emailVerified && (
                    <div style={{ marginTop: "8px", padding: "10px", backgroundColor: emailOtpTimer > 0 ? "#f8faff" : "#fff5f5", border: `1px solid ${emailOtpTimer > 0 ? "#bbdefb" : "#ef9a9a"}`, borderRadius: "6px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "6px" }}>
                        <span style={{ fontSize: "11.5px", color: emailOtpTimer > 0 ? "#0d47a1" : "#c62828", fontWeight: "bold" }}>
                          {emailOtpTimer > 0
                            ? `Enter 6-digit OTP sent to ${regEmail.trim()}:`
                            : `⚠️ Gmail OTP expired (1 minute completed). Click Resend OTP to get a new code on ${regEmail.trim()}.`}
                        </span>
                        <span style={{ fontSize: "11.5px", fontWeight: "bold", padding: "2px 8px", borderRadius: "10px", background: emailOtpTimer > 10 ? "#e3f2fd" : emailOtpTimer > 0 ? "#fff3e0" : "#ffebee", color: emailOtpTimer > 10 ? "#0d47a1" : emailOtpTimer > 0 ? "#e65100" : "#c62828" }}>
                          {emailOtpTimer > 0 ? `⏱️ ${emailOtpTimer}s left` : "Expired"}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                        <input
                          type="text"
                          maxLength={6}
                          disabled={emailOtpTimer <= 0}
                          placeholder={emailOtpTimer > 0 ? "Enter 6-digit Gmail OTP" : "OTP expired — click Resend OTP"}
                          value={regEmailOtp}
                          onChange={(e) => setRegEmailOtp(e.target.value)}
                          style={{ flex: 1, minWidth: "150px", padding: "8px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px" }}
                        />
                        {emailOtpTimer > 0 && (
                          <button
                            type="button"
                            disabled={verifyingEmailOtp}
                            onClick={handleVerifyEmailOtp}
                            style={{ backgroundColor: "#2e7d32", color: "#fff", border: "none", borderRadius: "4px", padding: "8px 14px", fontSize: "12px", fontWeight: "bold", whiteSpace: "nowrap" }}
                          >
                            {verifyingEmailOtp ? "Verifying..." : "Verify Gmail OTP"}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={sendingEmailOtp || emailOtpTimer > 0}
                          onClick={handleSendEmailOtp}
                          style={{ backgroundColor: emailOtpTimer > 0 ? "#90a4ae" : "#0d47a1", color: "#fff", border: "none", borderRadius: "4px", padding: "8px 14px", fontSize: "12px", fontWeight: "bold", whiteSpace: "nowrap" }}
                        >
                          {sendingEmailOtp ? "Sending..." : emailOtpTimer > 0 ? `Resend (${emailOtpTimer}s)` : "Resend OTP"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Step 2: Mobile Number + Second OTP Verification (after Gmail verified) */}
                <div style={{ marginBottom: "14px" }}>
                  <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>
                    2. Mobile Number {mobileVerified ? <span style={{ color: "#2e7d32" }}>✅ Verified</span> : !emailVerified ? <span style={{ color: "#78909c", fontWeight: "normal" }}>(Verify Gmail first)</span> : null}:
                  </label>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <input
                      type="tel"
                      name="regMobile"
                      autoComplete="tel-national"
                      required
                      placeholder="10-digit mobile number"
                      value={regMobile}
                      onChange={(e) => {
                        setRegMobile(e.target.value);
                        setMobileOtpSent(false);
                        setMobileVerified(false);
                        setMobileOtpTimer(0);
                        setRegSuccess(false);
                      }}
                      style={{ flex: 1, padding: "9px 11px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px", boxSizing: "border-box" }}
                    />
                    <button
                      type="button"
                      disabled={!emailVerified || sendingMobileOtp || mobileVerified || (mobileOtpSent && mobileOtpTimer > 0)}
                      onClick={handleSendMobileOtp}
                      style={{
                        backgroundColor: mobileVerified ? "#2e7d32" : emailVerified ? "#0d47a1" : "#90a4ae",
                        color: "#fff",
                        border: "none",
                        borderRadius: "4px",
                        padding: "9px 12px",
                        fontSize: "12px",
                        fontWeight: "bold",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {mobileVerified
                        ? "✓ Verified"
                        : sendingMobileOtp
                          ? "Sending..."
                          : mobileOtpSent && mobileOtpTimer > 0
                            ? `Resend (${mobileOtpTimer}s)`
                            : mobileOtpSent
                              ? "Resend OTP"
                              : "Send Mobile OTP"}
                    </button>
                  </div>

                  {mobileOtpSent && !mobileVerified && (
                    <div style={{ marginTop: "8px", padding: "10px", backgroundColor: mobileOtpTimer > 0 ? "#f8faff" : "#fff5f5", border: `1px solid ${mobileOtpTimer > 0 ? "#bbdefb" : "#ef9a9a"}`, borderRadius: "6px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "6px" }}>
                        <span style={{ fontSize: "11.5px", color: mobileOtpTimer > 0 ? "#0d47a1" : "#c62828", fontWeight: "bold" }}>
                          {mobileOtpTimer > 0
                            ? `Enter 6-digit SMS OTP sent to ${regMobile}:`
                            : `⚠️ Mobile SMS OTP expired (1 minute completed). Click Resend OTP to get a new code on ${regMobile}.`}
                        </span>
                        <span style={{ fontSize: "11.5px", fontWeight: "bold", padding: "2px 8px", borderRadius: "10px", background: mobileOtpTimer > 10 ? "#e3f2fd" : mobileOtpTimer > 0 ? "#fff3e0" : "#ffebee", color: mobileOtpTimer > 10 ? "#0d47a1" : mobileOtpTimer > 0 ? "#e65100" : "#c62828" }}>
                          {mobileOtpTimer > 0 ? `⏱️ ${mobileOtpTimer}s left` : "Expired"}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                        <input
                          type="text"
                          maxLength={6}
                          disabled={mobileOtpTimer <= 0}
                          placeholder={mobileOtpTimer > 0 ? "Enter 6-digit Mobile OTP" : "OTP expired — click Resend OTP"}
                          value={regMobileOtp}
                          onChange={(e) => setRegMobileOtp(e.target.value)}
                          style={{ flex: 1, minWidth: "150px", padding: "8px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "4px" }}
                        />
                        {mobileOtpTimer > 0 && (
                          <button
                            type="button"
                            disabled={verifyingMobileOtp}
                            onClick={handleVerifyMobileOtp}
                            style={{ backgroundColor: "#2e7d32", color: "#fff", border: "none", borderRadius: "4px", padding: "8px 14px", fontSize: "12px", fontWeight: "bold", whiteSpace: "nowrap" }}
                          >
                            {verifyingMobileOtp ? "Verifying..." : "Verify Mobile OTP"}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={sendingMobileOtp || mobileOtpTimer > 0}
                          onClick={handleSendMobileOtp}
                          style={{ backgroundColor: mobileOtpTimer > 0 ? "#90a4ae" : "#0d47a1", color: "#fff", border: "none", borderRadius: "4px", padding: "8px 14px", fontSize: "12px", fontWeight: "bold", whiteSpace: "nowrap" }}
                        >
                          {sendingMobileOtp ? "Sending..." : mobileOtpTimer > 0 ? `Resend (${mobileOtpTimer}s)` : "Resend OTP"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: "14px" }}>
                  <label style={{ display: "block", fontSize: "12.5px", color: "#333", fontWeight: "bold", marginBottom: "5px" }}>
                    Create Password:
                  </label>
                  {renderPasswordInput({
                    value: regPassword,
                    onChange: (e) => setRegPassword(e.target.value),
                    placeholder: "••••••••",
                    show: showRegPwd,
                    onToggle: () => setShowRegPwd((v) => !v),
                    name: "regPassword",
                    autoComplete: "new-password",
                  })}
                  {renderPasswordHints(regPassword)}
                </div>

                <div style={{ textAlign: "center", marginTop: "20px" }}>
                  <button
                    type="submit"
                    style={{
                      backgroundColor: emailVerified && mobileVerified ? "#2e7d32" : "#1565c0",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "5px",
                      padding: "10px 32px",
                      fontSize: "14px",
                      fontWeight: "bold",
                      cursor: "pointer",
                    }}
                  >
                    Complete Registration
                  </button>
                </div>
              </form>

              {regSuccess && (
                <div style={{ marginTop: "18px", padding: "14px", backgroundColor: "#e8f5e9", border: "1px solid #a5d6a7", borderRadius: "8px", textAlign: "center" }}>
                  <div style={{ fontWeight: "bold", color: "#1b5e20", fontSize: "14px", marginBottom: "6px" }}>
                    ✅ Registration Completed Successfully!
                  </div>
                  <div style={{ fontSize: "12.5px", color: "#2e7d32", marginBottom: "12px" }}>
                    Registered Account: <strong>{regFullName}</strong> ({regEmail})
                  </div>
                  <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      style={{ backgroundColor: "#1565c0", color: "#fff", border: "none", borderRadius: "5px", padding: "8px 16px", fontSize: "12.5px", fontWeight: "bold", cursor: "pointer" }}
                    >
                      Go to Candidate Login
                    </button>
                    <button
                      type="button"
                      onClick={() => { setSubmittedAppNo(""); switchMode("apply"); }}
                      style={{ backgroundColor: "#2e7d32", color: "#fff", border: "none", borderRadius: "5px", padding: "8px 16px", fontSize: "12.5px", fontWeight: "bold", cursor: "pointer" }}
                    >
                      Open Application Form
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 4: Unified Single-Page Online Application Form */}
          {portalMode === "apply" && (
            <div>
              {!submittedAppNo ? (
                <form onSubmit={handleApplySubmit}>
                  <h3 style={{ fontSize: "20px", fontWeight: "bold", textAlign: "center", margin: "0 0 4px 0", color: "#0d233a" }}>
                    ONLINE APPLICATION FORM
                  </h3>
                  <p style={{ fontSize: "12.5px", textAlign: "center", color: "#5f6c7b", margin: "0 0 18px 0" }}>
                    Fill all candidate details and upload photo, signature, certificates, Aadhaar card &amp; biometric thumb photo
                  </p>

                  {/* Section 1: Candidate Details */}
                  <h4 style={{ color: "#0d47a1", margin: "0 0 10px 0", fontSize: "14.5px", borderBottom: "1px solid #e2e8f0", paddingBottom: "6px" }}>
                    1. Candidate Details
                  </h4>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", marginBottom: "18px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Candidate Name *</label>
                      <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box", border: "1px solid #ced4da", borderRadius: "4px" }} required />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Father&apos;s Name *</label>
                      <input type="text" value={formData.fatherName} onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box", border: "1px solid #ced4da", borderRadius: "4px" }} required />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Mother&apos;s Name *</label>
                      <input type="text" value={formData.motherName} onChange={(e) => setFormData({ ...formData, motherName: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box", border: "1px solid #ced4da", borderRadius: "4px" }} required />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Gender *</label>
                      <select value={formData.gender} onChange={(e) => setFormData({ ...formData, gender: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box", border: "1px solid #ced4da", borderRadius: "4px", background: "#fff" }}>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Date of Birth *</label>
                      <input type="date" value={formData.dob} onChange={(e) => setFormData({ ...formData, dob: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box", border: "1px solid #ced4da", borderRadius: "4px" }} required />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Category *</label>
                      <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box", border: "1px solid #ced4da", borderRadius: "4px", background: "#fff" }}>
                        <option value="General">General</option>
                        <option value="OBC">OBC</option>
                        <option value="SC">SC</option>
                        <option value="ST">ST</option>
                        <option value="EWS">EWS</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Post Applied</label>
                      <input type="text" value={formData.postName} onChange={(e) => setFormData({ ...formData, postName: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box", border: "1px solid #ced4da", borderRadius: "4px" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Aadhaar Number</label>
                      <input type="text" maxLength={12} placeholder="12-digit Aadhaar No." value={formData.aadhaarNumber} onChange={(e) => setFormData({ ...formData, aadhaarNumber: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box", border: "1px solid #ced4da", borderRadius: "4px" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Email Address *</label>
                      <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box", border: "1px solid #ced4da", borderRadius: "4px" }} required />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Mobile Number *</label>
                      <input type="text" placeholder="10-digit mobile" value={formData.mobile} onChange={(e) => setFormData({ ...formData, mobile: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box", border: "1px solid #ced4da", borderRadius: "4px" }} required />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>District *</label>
                      <input type="text" value={formData.district} onChange={(e) => setFormData({ ...formData, district: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box", border: "1px solid #ced4da", borderRadius: "4px" }} required />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>State *</label>
                      <input type="text" value={formData.state} onChange={(e) => setFormData({ ...formData, state: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box", border: "1px solid #ced4da", borderRadius: "4px" }} required />
                    </div>
                    <div style={{ gridColumn: "1 / -1" }}>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Complete Address *</label>
                      <textarea rows={2} value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} style={{ width: "100%", padding: "8px", boxSizing: "border-box", border: "1px solid #ced4da", borderRadius: "4px" }} required />
                    </div>
                  </div>

                  {/* Section 2: Document & Biometric Uploads */}
                  <h4 style={{ color: "#0d47a1", margin: "0 0 10px 0", fontSize: "14.5px", borderBottom: "1px solid #e2e8f0", paddingBottom: "6px" }}>
                    2. Upload Photo, Signature, Certificates, Aadhaar Card &amp; Biometric Thumb Photo
                  </h4>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "12px" }}>
                    {[
                      { label: "Passport Size Photo", accept: "image/*", file: photoFile, onChange: setPhotoFile },
                      { label: "Candidate Signature", accept: "image/*", file: signatureFile, onChange: setSignatureFile },
                      { label: "Educational Certificate (PDF / Image)", accept: "application/pdf,image/*", file: certificateFile, onChange: setCertificateFile },
                      { label: "Aadhaar Card (PDF / Image)", accept: "application/pdf,image/*", file: aadhaarFile, onChange: setAadhaarFile },
                      { label: "Biometric Thumb Impression Photo", accept: "image/*", file: thumbFile, onChange: setThumbFile },
                    ].map((doc) => (
                      <div key={doc.label} style={{ background: "#f8f9fa", border: "1px dashed #90caf9", padding: "12px", borderRadius: "6px" }}>
                        <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "6px", color: "#0d233a" }}>{doc.label}</label>
                        <input
                          type="file"
                          accept={doc.accept}
                          onChange={(e) => doc.onChange(e.target.files[0] || null)}
                          style={{ width: "100%", fontSize: "12px" }}
                        />
                        {doc.file && (
                          <small style={{ color: "#2e7d32", display: "block", marginTop: "5px", fontWeight: "bold", wordBreak: "break-word" }}>
                            ✓ {doc.file.name}
                          </small>
                        )}
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "flex", justifyContent: "center", marginTop: "22px" }}>
                    <button
                      type="submit"
                      disabled={loadingApply}
                      style={{
                        background: "linear-gradient(135deg, #2e7d32, #1b5e20)",
                        color: "#fff",
                        border: "none",
                        padding: "11px 30px",
                        borderRadius: "5px",
                        cursor: "pointer",
                        fontSize: "14px",
                        fontWeight: "bold",
                        opacity: loadingApply ? 0.7 : 1,
                      }}
                    >
                      {loadingApply ? "Uploading & Saving to Database..." : "Confirm & Submit Application →"}
                    </button>
                  </div>
                </form>
              ) : (
                <div style={{ textAlign: "center", padding: "24px 10px" }}>
                  <div style={{ fontSize: "40px", marginBottom: "8px" }}>🎉</div>
                  <h3 style={{ color: "#2e7d32", margin: "0 0 8px 0" }}>Application Submitted Successfully!</h3>
                  <p style={{ color: "#455a64", fontSize: "14px" }}>Your Application Reference Number is:</p>
                  <div style={{ display: "inline-block", background: "#e8f5e9", color: "#1b5e20", border: "1px solid #a5d6a7", padding: "6px 16px", borderRadius: "14px", fontWeight: "bold", fontSize: "15px" }}>
                    {submittedAppNo}
                  </div>
                  <p style={{ color: "#78909c", fontSize: "12px", marginTop: "12px" }}>
                    All candidate details, photo, signature, certificate, Aadhaar card, and biometric thumb photo have been saved in the database. Pay the examination fee below to complete your application.
                  </p>

                  {!paymentReceipt ? (
                    <div style={{ background: "#f8faff", border: "1px solid #bbdefb", borderRadius: "8px", padding: "14px", margin: "14px auto", maxWidth: "420px" }}>
                      <div style={{ fontWeight: "bold", color: "#0d47a1", marginBottom: "8px", fontSize: "13.5px" }}>
                        Online Examination Fee Payment — ₹100
                      </div>
                      <div style={{ display: "flex", gap: "8px", justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
                        <select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          style={{ padding: "8px 10px", borderRadius: "5px", border: "1px solid #ced4da", fontSize: "13px" }}
                        >
                          <option value="UPI">UPI / QR Code</option>
                          <option value="CARD">Debit / Credit Card</option>
                          <option value="NETBANKING">NetBanking</option>
                        </select>
                        <button
                          type="button"
                          disabled={payingFee}
                          onClick={() => handlePayApplicationFee(submittedAppNo)}
                          style={{ backgroundColor: "#0d47a1", color: "#fff", border: "none", borderRadius: "5px", padding: "9px 18px", fontWeight: "bold", cursor: "pointer" }}
                        >
                          {payingFee ? "Processing..." : "💳 Pay ₹100 Now"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ background: "#e8f5e9", border: "1px solid #a5d6a7", borderRadius: "8px", padding: "12px", margin: "14px auto", maxWidth: "420px", fontSize: "12.5px", color: "#1b5e20" }}>
                      <strong>✅ Payment Receipt</strong>
                      <div>Transaction Ref: {paymentReceipt.transactionRef}</div>
                      <div>Payment ID: {paymentReceipt.paymentId} | Method: {paymentReceipt.paymentMethod}</div>
                      <div>Amount Paid: ₹{paymentReceipt.amount} | Status: {paymentReceipt.status}</div>
                    </div>
                  )}

                  <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginTop: "12px", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedAppNo("");
                        switchMode("status");
                        handleCheckStatus(null, submittedAppNo);
                      }}
                      style={{ backgroundColor: "#2e7d32", color: "#ffffff", border: "none", borderRadius: "5px", padding: "10px 22px", fontWeight: "bold", cursor: "pointer" }}
                    >
                      Track Application Status
                    </button>
                    <button
                      type="button"
                      onClick={() => { setSubmittedAppNo(""); switchMode("admitCard"); }}
                      style={{ backgroundColor: "#1565c0", color: "#ffffff", border: "none", borderRadius: "5px", padding: "10px 22px", fontWeight: "bold", cursor: "pointer" }}
                    >
                      Return to Login
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 5: Application Status Tracker */}
          {portalMode === "status" && (
            <div>
              <h3 style={{ fontSize: "20px", fontWeight: "bold", textAlign: "center", margin: "0 0 4px 0", color: "#0d233a" }}>
                CHECK APPLICATION STATUS
              </h3>
              <p style={{ fontSize: "13px", textAlign: "center", color: "#5f6c7b", margin: "0 0 16px 0" }}>
                Track verification, payment, exam center, room, and roll number allocation
              </p>

              <form onSubmit={handleCheckStatus} style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
                <input
                  type="text"
                  placeholder="Enter Application No (APP...), Email, or Roll Number"
                  value={statusQuery}
                  onChange={(e) => setStatusQuery(e.target.value)}
                  style={{ flex: 1, padding: "9px 12px", fontSize: "13px", border: "1px solid #ced4da", borderRadius: "5px" }}
                  required
                />
                <button type="submit" disabled={loadingStatus} style={{ backgroundColor: "#1565c0", color: "#fff", border: "none", padding: "9px 18px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer" }}>
                  {loadingStatus ? "Checking..." : "Check Status"}
                </button>
              </form>

              {statusResult && (
                <div style={{ border: "1px solid #cfd8dc", borderRadius: "8px", padding: "14px 16px", background: "#f8faff" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                    <strong style={{ fontSize: "15px", color: "#0d233a" }}>{statusResult.name || "Applicant"}</strong>
                    <span style={{ background: "#e3f2fd", color: "#0d47a1", padding: "4px 10px", borderRadius: "12px", fontWeight: "bold", fontSize: "11.5px" }}>
                      {statusResult.applicationStatus || "PENDING"}
                    </span>
                  </div>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                    <tbody>
                      <tr>
                        <td style={{ padding: "6px 0", fontWeight: "bold", color: "#546e7a", width: "38%" }}>Application No:</td>
                        <td style={{ padding: "6px 0", color: "#263238" }}>{statusResult.applicationNumber || "—"}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: "6px 0", fontWeight: "bold", color: "#546e7a" }}>Roll Number:</td>
                        <td style={{ padding: "6px 0", color: "#b71c1c", fontWeight: "bold" }}>{statusResult.rollNumber || "PENDING"}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: "6px 0", fontWeight: "bold", color: "#546e7a" }}>Payment Status:</td>
                        <td style={{ padding: "6px 0", color: "#263238" }}>{statusResult.paymentStatus || "UNPAID"}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: "6px 0", fontWeight: "bold", color: "#546e7a" }}>Exam Center / Room:</td>
                        <td style={{ padding: "6px 0", color: "#263238" }}>
                          {statusResult.examCenter || "Not Allocated Yet"} {statusResult.roomNumber ? `(${statusResult.roomNumber})` : ""}
                        </td>
                      </tr>
                      {statusResult.remarks && (
                        <tr>
                          <td style={{ padding: "6px 0", fontWeight: "bold", color: "#546e7a" }}>Admin Remarks:</td>
                          <td style={{ padding: "6px 0", color: "#37474f" }}>{statusResult.remarks}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  {statusResult.paymentStatus !== "PAID" && statusResult.applicationNumber && (
                    <div style={{ marginTop: "12px", padding: "10px 12px", background: "#fff8e1", border: "1px solid #ffe082", borderRadius: "6px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "12.5px", fontWeight: "bold", color: "#e65100" }}>
                        Fee Pending (₹100)
                      </span>
                      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          style={{ padding: "6px 8px", borderRadius: "4px", border: "1px solid #ced4da", fontSize: "12px" }}
                        >
                          <option value="UPI">UPI</option>
                          <option value="CARD">Card</option>
                          <option value="NETBANKING">NetBanking</option>
                        </select>
                        <button
                          type="button"
                          disabled={payingFee}
                          onClick={() => handlePayApplicationFee(statusResult.applicationNumber)}
                          style={{ backgroundColor: "#ef6c00", color: "#fff", border: "none", padding: "7px 14px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer", fontSize: "12px" }}
                        >
                          {payingFee ? "Processing..." : "Pay ₹100 Fee"}
                        </button>
                      </div>
                    </div>
                  )}

                  {statusResult.rollNumber && statusResult.rollNumber !== "PENDING" && (
                    <div style={{ marginTop: "12px", textAlign: "right" }}>
                      <button
                        type="button"
                        onClick={() => {
                          setBsfRoll(statusResult.rollNumber);
                          setCandidateData(statusResult);
                          setPortalMode("admitCard");
                        }}
                        style={{ backgroundColor: "#2e7d32", color: "#fff", border: "none", padding: "8px 14px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer", fontSize: "12.5px" }}
                      >
                        View &amp; Download Admit Card →
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* 5. Official Government Footer */}
      <footer style={{ backgroundColor: "#ffffff", borderTop: "1px solid #cfd8dc", padding: "16px 20px", textAlign: "center", marginTop: "auto" }}>
        <div style={{ fontSize: "12px", fontWeight: "600", color: "#37474f" }}>
          <span>Website Policies</span> | <span>Terms &amp; Conditions</span> | <span>Helpdesk: 011-24364851</span> | <span>Contact Us</span>
        </div>
        <p style={{ margin: "4px 0 0 0", fontSize: "11px", color: "#607d8b" }}>
          Content Owned &amp; Provided by Directorate General Border Security Force, Ministry of Home Affairs, Government of India.
        </p>
        <p style={{ margin: "2px 0 0 0", fontSize: "10.5px", color: "#90a4ae" }}>
          Designed and Maintained for Central Armed Police Forces Recruitment Examination.
        </p>
      </footer>
    </div>
  );
}
