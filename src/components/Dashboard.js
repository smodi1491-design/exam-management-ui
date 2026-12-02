import React from "react";

export default function Dashboard({ rollInput, setRollInput, onSearchAdmitCard }) {
const BASE_URL = "https://exam-management-backend-5s1p.onrender.com";

  const getCleanInput = () => {
    return rollInput ? rollInput.trim() : "";
  };

  const handleAdmitCard = () => {
    const input = getCleanInput();
    if (!input) {
      alert("Please enter a Roll Number (e.g. RL700001)!");
      return;
    }
    const firstRoll = input.split(",")[0].trim();
    onSearchAdmitCard(firstRoll);
  };

  const handleAttendance = () => {
    const input = getCleanInput();
    if (!input) {
      alert("Please enter Roll Number(s)!");
      return;
    }
    window.open(`${BASE_URL}/api/attendance/download?rollNumbers=${encodeURIComponent(input)}`, "_blank");
  };

  const handleStickers = () => {
    const input = getCleanInput();
    if (!input) {
      alert("Please enter Roll Number(s)!");
      return;
    }
    window.open(`${BASE_URL}/api/stickers/download?rollNumbers=${encodeURIComponent(input)}`, "_blank");
  };

  const handleDownloadZip = (e) => {
    if (e) e.stopPropagation();
    const roll = rollInput ? rollInput.trim().split(",")[0].trim() : "";
    if (!roll) {
      alert("Please enter a Roll Number first!");
      return;
    }
    window.open(`${BASE_URL}/api/bundle/download-zip/${encodeURIComponent(roll)}`, "_blank");
  };

  return (
    <div style={styles.wrapper}>
      {/* SINGLE INPUT */}
      <div style={styles.searchBar}>
        <label style={styles.label}>Roll / Hall Ticket No(s):</label>
        <input
          type="text"
          placeholder="e.g. RL700001 or RL700001, RL700020"
          value={rollInput}
          onChange={(e) => setRollInput(e.target.value)}
          style={styles.input}
        />
      </div>

      {/* 4 ACTION BOXES */}
      <div style={styles.grid}>
        <div style={{ ...styles.card, borderTop: "4px solid #1a73e8" }} onClick={handleAdmitCard}>
          <div style={styles.icon}>🪪</div>
          <h4 style={styles.title}>1. Admit Card</h4>
          <p style={styles.desc}>View & save to \Admit_Cards\</p>
          <button style={styles.btnBlue}>View & Save Admit Card</button>
        </div>

        <div style={{ ...styles.card, borderTop: "4px solid #1e8e3e" }} onClick={handleAttendance}>
          <div style={{ ...styles.icon, background: "#e6f4ea" }}>📋</div>
          <h4 style={styles.title}>2. Attendance Sheet</h4>
          <p style={styles.desc}>Save to \Attendance_Sheet\</p>
          <button style={styles.btnGreen}>Download Sheet</button>
        </div>

        <div style={{ ...styles.card, borderTop: "4px solid #f9ab00" }} onClick={handleStickers}>
          <div style={{ ...styles.icon, background: "#fef7e0" }}>🏷️</div>
          <h4 style={styles.title}>3. Bench Stickers</h4>
          <p style={styles.desc}>Save to \strickers_Sheet\</p>
          <button style={styles.btnOrange}>Download Stickers</button>
        </div>

        <div style={{ ...styles.card, borderTop: "4px solid #9334e6", background: "#faf7ff" }} onClick={handleDownloadZip}>
          <div style={{ ...styles.icon, background: "#f3e8fd" }}>📦</div>
          <h4 style={styles.title}>4. All-in-One Folder</h4>
          <p style={styles.desc}>Generate all 3 & download ZIP</p>
          <button style={styles.btnPurple} onClick={handleDownloadZip}>Download All (ZIP)</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: { maxWidth: "860px", margin: "0 auto 20px auto" },
  searchBar: {
    background: "#fff",
    padding: "16px 20px",
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    marginBottom: "16px",
  },
  label: { fontSize: "14px", fontWeight: "bold", color: "#333", display: "block", marginBottom: "8px" },
  input: {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "6px",
    border: "1.5px solid #d0d7de",
    fontSize: "15px",
    outline: "none",
    boxSizing: "border-box",
  },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "14px" },
  card: {
    background: "#fff",
    padding: "16px",
    borderRadius: "8px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    cursor: "pointer",
  },
  icon: {
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    background: "#e8f0fe",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    margin: "0 auto 8px auto",
  },
  title: { margin: "0 0 4px 0", fontSize: "15px", color: "#202124" },
  desc: { fontSize: "12px", color: "#5f6368", margin: "0 0 12px 0" },
  btnBlue: { background: "#1a73e8", color: "#fff", border: "none", padding: "8px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer", fontSize: "12px" },
  btnGreen: { background: "#1e8e3e", color: "#fff", border: "none", padding: "8px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer", fontSize: "12px" },
  btnOrange: { background: "#f9ab00", color: "#fff", border: "none", padding: "8px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer", fontSize: "12px" },
  btnPurple: { background: "#9334e6", color: "#fff", border: "none", padding: "8px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer", fontSize: "12px" },
};
