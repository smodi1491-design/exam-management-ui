import React, { useState } from "react";
import Dashboard from "../components/Dashboard";
import "../App.css";

export default function AdminPage() {
  const [candidate, setCandidate] = useState(null);
  const [rollInput, setRollInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [photoLoaded, setPhotoLoaded] = useState(false);
  const [signLoaded, setSignLoaded] = useState(false);

const BASE_URL = "https://exam-management-backend-5s1p.onrender.com";

  const handleSearch = async (roll) => {
    const raw = roll || rollInput;
    const targetRoll = raw ? raw.trim().split(",")[0].trim() : "";

    if (!targetRoll) {
      alert("Please enter a Roll Number!");
      return;
    }

    setPhotoLoaded(false);
    setSignLoaded(false);

    try {
      let response = await fetch(`${BASE_URL}/api/admitcard/get/${encodeURIComponent(targetRoll)}`);

      if (!response.ok) {
        response = await fetch(`${BASE_URL}/api/candidates/rollnumber/${encodeURIComponent(targetRoll)}`);
      }

      if (!response.ok) {
        response = await fetch(`${BASE_URL}/api/candidates/hallticket/${encodeURIComponent(targetRoll)}`);
      }

      if (!response.ok) {
        throw new Error("Candidate not found");
      }

      const data = await response.json();
      setCandidate(data);
      setErrorMsg("");
    } catch (err) {
      setErrorMsg("Candidate not found for: " + targetRoll);
      setCandidate(null);
    }
  };

  const currentIdentifier = candidate?.rollNumber || candidate?.hallTicketNo;

  return (
    <div style={{ backgroundColor: "#eef2f6", minHeight: "100vh", padding: "24px 12px" }}>
      {/* 1. TOP SINGLE SEARCH BAR + 4 ACTION BOXES */}
      <Dashboard
        rollInput={rollInput}
        setRollInput={setRollInput}
        onSearchAdmitCard={handleSearch}
      />

      {/* 2. ADMIT CARD DISPLAY AREA */}
      <div style={{ maxWidth: "860px", margin: "0 auto" }}>
        {errorMsg && (
          <div
            style={{
              color: "#c62828",
              backgroundColor: "#ffebee",
              border: "1px solid #ffcdd2",
              padding: "10px",
              borderRadius: "6px",
              textAlign: "center",
              marginBottom: "14px",
              fontWeight: "bold",
            }}
          >
            {errorMsg}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }} className="no-print">
          <button
            type="button"
            onClick={() => (window.location.href = "/candidate")}
            style={{
              background: "#ffffff",
              color: "#0d47a1",
              border: "1px solid #90caf9",
              padding: "9px 16px",
              borderRadius: "6px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Candidate Portal →
          </button>
          <button
            onClick={() => window.print()}
            style={{
              background: "linear-gradient(135deg, #1565c0, #0d47a1)",
              color: "#fff",
              border: "none",
              padding: "10px 20px",
              borderRadius: "6px",
              fontWeight: "bold",
              cursor: "pointer",
              boxShadow: "0 2px 6px rgba(13,71,161,0.3)",
            }}
          >
            🖨️ Print Admit Card
          </button>
        </div>

        {/* Printable Colorful Card */}
        <div id="admit-card" style={styles.cardContainer}>
          {/* Header Row */}
          <div style={styles.headerGrid}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div style={{ width: "52px", height: "52px", borderRadius: "10px", background: "linear-gradient(135deg, #0d47a1, #1976d2)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "900", fontSize: "16px" }}>
                EMS
              </div>
            </div>

            <div style={{ textAlign: "center" }}>
              <p style={{ fontSize: "11px", margin: 0, fontWeight: "bold", color: "#37474f", letterSpacing: "0.5px" }}>
                EXAM MANAGEMENT SYSTEM
              </p>
              <p style={{ fontSize: "11px", margin: "1px 0", fontWeight: "bold", color: "#455a64" }}>
                EXAMINATION &amp; ADMIT CARD PORTAL (DEMO)
              </p>
              <h2 style={{ color: "#b71c1c", margin: "4px 0", fontSize: "17.5px", fontWeight: "900", letterSpacing: "0.5px" }}>
                CENTRAL EXAMINATION BOARD
              </h2>
              <h4 style={{ margin: "2px 0", fontSize: "12px", color: "#263238", fontWeight: "700" }}>
                RECRUITMENT &amp; ASSESSMENT EXAMINATION – 2026
              </h4>
              <div style={styles.admitBadge}>
                ADMIT CARD
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "center" }}>
              <div style={{ width: "52px", height: "52px", borderRadius: "50%", border: "2px solid #0d47a1", color: "#0d47a1", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "900", fontSize: "11px" }}>
                2026
              </div>
            </div>
          </div>

          {/* Details Table */}
          <table style={styles.table}>
            <tbody>
              <tr>
                <td style={styles.th}>Hall Ticket No:</td>
                <td style={{ ...styles.td, fontWeight: "bold", color: "#0d47a1" }}>
                  {candidate?.hallTicketNo || candidate?.rollNumber || "—"}
                </td>
                <td style={styles.th}>Registration No:</td>
                <td style={styles.td}>{candidate?.registrationNo || candidate?.applicationNumber || "—"}</td>

                {/* Photo & Signature Column */}
                <td rowSpan={7} style={styles.photoTd}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <div style={styles.photoBox}>
                      {currentIdentifier && (
                        <img
                          src={`${BASE_URL}/api/admitcard/photo/${encodeURIComponent(currentIdentifier)}`}
                          alt="Candidate"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: photoLoaded ? "block" : "none",
                          }}
                          onLoad={() => setPhotoLoaded(true)}
                          onError={() => setPhotoLoaded(false)}
                        />
                      )}
                      {!photoLoaded && (
                        <span style={{ fontSize: "11px", color: "#90a4ae", fontWeight: "bold" }}>PHOTO</span>
                      )}
                    </div>

                    <div style={styles.signBox}>
                      {currentIdentifier && (
                        <img
                          src={`${BASE_URL}/api/admitcard/signature/${encodeURIComponent(currentIdentifier)}`}
                          alt="Signature"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                            display: signLoaded ? "block" : "none",
                          }}
                          onLoad={() => setSignLoaded(true)}
                          onError={() => setSignLoaded(false)}
                        />
                      )}
                      {!signLoaded && (
                        <span style={{ fontSize: "9px", color: "#90a4ae", fontWeight: "bold" }}>SIGNATURE</span>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td style={styles.th}>Application No:</td>
                <td style={styles.td}>{candidate?.applicationNumber || "—"}</td>
                <td style={styles.th}>Roll Number:</td>
                <td style={{ ...styles.td, fontWeight: "bold", color: "#b71c1c" }}>
                  {candidate?.rollNumber || "—"}
                </td>
              </tr>
              <tr>
                <td style={styles.th}>Candidate Name:</td>
                <td style={{ ...styles.td, fontWeight: "bold" }}>{candidate?.name || "—"}</td>
                <td style={styles.th}>Gender:</td>
                <td style={styles.td}>{candidate?.gender || "—"}</td>
              </tr>
              <tr>
                <td style={styles.th}>Post Name:</td>
                <td style={styles.td}>{candidate?.postName || "Assistant Engineer"}</td>
                <td style={styles.th}>Category:</td>
                <td style={styles.td}>{candidate?.category || "General"}</td>
              </tr>
              <tr>
                <td style={styles.th}>Father Name:</td>
                <td style={styles.td}>{candidate?.fatherName || "—"}</td>
                <td style={styles.th}>Mother Name:</td>
                <td style={styles.td}>{candidate?.motherName || "—"}</td>
              </tr>
              <tr>
                <td style={styles.th}>Date of Birth:</td>
                <td style={styles.td}>{candidate?.dateOfBirth || "—"}</td>
                <td style={styles.th}>ID Verification Ref:</td>
                <td style={{ ...styles.td, color: "#1b5e20", fontWeight: "bold" }}>
                  [ID Verified]
                </td>
              </tr>
              <tr>
                <td style={styles.th}>Mobile / Email:</td>
                <td colSpan={3} style={styles.td}>
                  {candidate ? `${candidate.mobile || "—"} / ${candidate.email || "—"}` : "—"}
                </td>
              </tr>

              {/* Section 1 */}
              <tr>
                <td colSpan={5} style={styles.secHead}>
                  EXAMINATION SCHEDULE & SHIFT DETAILS
                </td>
              </tr>
              <tr>
                <td style={styles.th}>Reporting Date:</td>
                <td style={{ ...styles.td, fontWeight: "bold" }}>
                  {candidate?.reportingDate || candidate?.examDate || "—"}
                </td>
                <td style={styles.th}>Reporting Time:</td>
                <td colSpan={2} style={{ ...styles.td, fontWeight: "bold", color: "#b71c1c" }}>
                  {candidate?.reportingTime || "08:30 AM"}
                </td>
              </tr>
              <tr>
                <td style={styles.th}>Gate Closing Time:</td>
                <td style={{ ...styles.td, color: "#c62828", fontWeight: "bold" }}>
                  {candidate?.gateClosingTime || "09:15 AM"}
                </td>
                <td style={styles.th}>Exam Time:</td>
                <td colSpan={2} style={styles.td}>
                  {candidate?.examTime || "09:30 AM - 12:30 PM"}
                </td>
              </tr>
              <tr>
                <td style={styles.th}>Exam Shift:</td>
                <td colSpan={4} style={styles.td}>
                  {candidate?.examShift || "Shift 2"}
                </td>
              </tr>

              {/* Section 2 */}
              <tr>
                <td colSpan={5} style={styles.secHead}>
                  TEST CENTER VENUE DETAILS
                </td>
              </tr>
              <tr>
                <td style={styles.th}>Center Code:</td>
                <td style={{ ...styles.td, fontWeight: "bold" }}>{candidate?.centerCode || "—"}</td>
                <td style={styles.th}>District:</td>
                <td colSpan={2} style={styles.td}>{candidate?.district || "Nellore"}</td>
              </tr>
              <tr>
                <td style={styles.th}>State:</td>
                <td style={styles.td}>{candidate?.state || "Andhra Pradesh"}</td>
                <td style={styles.th}>Exam Center:</td>
                <td colSpan={2} style={{ ...styles.td, fontWeight: "bold" }}>
                  {candidate?.examCenter || "—"}
                </td>
              </tr>
              <tr>
                <td style={styles.th}>Full Venue Address:</td>
                <td colSpan={4} style={styles.td}>
                  {candidate
                    ? `${candidate.candidateAddress || ""}, ${candidate.district || ""}, ${candidate.state || ""}`
                    : "—"}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Footer Barcode Row */}
          <div style={styles.footerRow}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "monospace", fontSize: "24px", letterSpacing: "2px", color: "#1a237e" }}>
                ||| | |||| | ||||| ||||
              </div>
              <small style={{ fontWeight: "bold", letterSpacing: "1px", color: "#37474f" }}>
                {candidate?.hallTicketNo || candidate?.rollNumber || "0000000000"}
              </small>
            </div>

            <div style={{ textAlign: "center" }}>
              <div style={styles.qrBox}>
                <span style={{ fontSize: "9px", fontWeight: "bold", color: "#0d47a1" }}>QR CODE</span>
              </div>
              <small style={{ fontWeight: "bold", color: "#0d47a1", display: "block", marginTop: "2px" }}>
                VERIFY QR
              </small>
            </div>

            <div style={{ textAlign: "center" }}>
              <p style={{ margin: 0, fontWeight: "900", fontSize: "13px", color: "#0d47a1" }}>Controller of Exam</p>
              <small style={{ color: "#546e7a", fontWeight: "600" }}>Authorized Signatory (EMS)</small>
            </div>
          </div>

          {/* Instructions Box */}
          <div style={styles.instrBox}>
            <p style={{ margin: "0 0 4px 0", fontWeight: "bold", fontSize: "11px", color: "#b71c1c" }}>
              IMPORTANT INSTRUCTIONS FOR CANDIDATES:
            </p>
            <ol style={{ margin: 0, paddingLeft: "16px", fontSize: "10.5px", color: "#37474f", lineHeight: "1.35" }}>
              <li>Bring a printed color copy of this Admit Card along with an original valid Photo Identity Card.</li>
              <li>Candidates must arrive strictly before Gate Closing Time. Late entry is strictly prohibited.</li>
              <li>Electronic items including cell phones, smartwatches, and Bluetooth devices are banned.</li>
              <li>Retain this Admit Card safely for subsequent verification stages.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  cardContainer: {
    background: "#ffffff",
    border: "2.5px solid #0d47a1",
    boxShadow: "0 4px 18px rgba(0,0,0,0.08)",
    padding: "18px 22px",
    borderRadius: "8px",
  },
  headerGrid: {
    display: "grid",
    gridTemplateColumns: "70px 1fr 70px",
    alignItems: "center",
    marginBottom: "10px",
    paddingBottom: "8px",
    borderBottom: "2px solid #e0e6ed",
  },
  admitBadge: {
    display: "inline-block",
    background: "linear-gradient(135deg, #0d47a1, #1976d2)",
    color: "#ffffff",
    padding: "3px 18px",
    borderRadius: "14px",
    fontWeight: "900",
    fontSize: "14px",
    letterSpacing: "1.5px",
    marginTop: "4px",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "4px",
    fontSize: "11px",
    border: "1px solid #90caf9",
  },
  th: {
    border: "1px solid #bbdefb",
    padding: "5px 7px",
    fontWeight: "bold",
    background: "#f0f7ff",
    color: "#0d47a1",
    width: "18%",
  },
  td: {
    border: "1px solid #e0e0e0",
    padding: "5px 7px",
    color: "#263238",
    width: "25%",
  },
  photoTd: {
    border: "1px solid #90caf9",
    width: "115px",
    textAlign: "center",
    verticalAlign: "middle",
    padding: "4px",
    background: "#fafbfd",
  },
  photoBox: {
    width: "95px",
    height: "115px",
    border: "1.5px solid #1976d2",
    borderRadius: "3px",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#e3f2fd",
  },
  signBox: {
    width: "95px",
    height: "32px",
    border: "1.5px solid #1976d2",
    borderRadius: "3px",
    marginTop: "5px",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f5f5f5",
  },
  secHead: {
    border: "1px solid #1565c0",
    background: "linear-gradient(90deg, #0d47a1, #1976d2)",
    color: "#ffffff",
    fontWeight: "bold",
    textAlign: "center",
    padding: "4px",
    fontSize: "10.5px",
    letterSpacing: "0.8px",
  },
  footerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "12px",
    padding: "6px 12px",
    background: "#f8faff",
    border: "1px dashed #90caf9",
    borderRadius: "6px",
  },
  qrBox: {
    width: "44px",
    height: "44px",
    border: "1.5px solid #0d47a1",
    borderRadius: "4px",
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#e8eaf6",
  },
  instrBox: {
    marginTop: "12px",
    padding: "8px 12px",
    background: "#fffde7",
    border: "1px solid #fff59d",
    borderRadius: "6px",
  },
};
