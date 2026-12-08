import React from "react";
import { API_BASE_URL } from "../services/api";

export default function Dashboard({ rollInput, setRollInput, onSearchAdmitCard }) {
  const BASE_URL = API_BASE_URL;

  const parseRollList = () => {
    if (!rollInput) return [];
    return rollInput
      .split(/[,;\r\n]+/)
      .map((r) => r.trim())
      .filter(Boolean);
  };

  const getNormalizedRolls = () => parseRollList().join(",");

  const handleAdmitCard = () => {
    const rolls = parseRollList();
    if (rolls.length === 0) {
      alert("Please enter Roll Number(s) (e.g. BSF260001)!");
      return;
    }
    onSearchAdmitCard(rolls[0]);
  };

  const handleBulkAdmitCards = (e) => {
    if (e) e.stopPropagation();
    const rolls = getNormalizedRolls();
    if (!rolls) {
      alert("Please paste one or more Roll Numbers!");
      return;
    }
    window.open(`${BASE_URL}/api/admitcard/download-bulk?rollNumbers=${encodeURIComponent(rolls)}`, "_blank");
  };

  const handleAttendance = () => {
    const rolls = getNormalizedRolls();
    if (!rolls) {
      alert("Please enter Roll Number(s)!");
      return;
    }
    window.open(`${BASE_URL}/api/attendance/download?rollNumbers=${encodeURIComponent(rolls)}`, "_blank");
  };

  const handleStickers = () => {
    const rolls = getNormalizedRolls();
    if (!rolls) {
      alert("Please enter Roll Number(s)!");
      return;
    }
    window.open(`${BASE_URL}/api/stickers/download?rollNumbers=${encodeURIComponent(rolls)}`, "_blank");
  };

  const handleDownloadZip = (e) => {
    if (e) e.stopPropagation();
    const rolls = parseRollList();
    if (rolls.length === 0) {
      alert("Please enter Roll Number(s) first!");
      return;
    }
    if (rolls.length > 1) {
      window.open(`${BASE_URL}/api/bundle/download-zip?rollNumbers=${encodeURIComponent(rolls.join(","))}`, "_blank");
      return;
    }
    window.open(`${BASE_URL}/api/bundle/download-zip/${encodeURIComponent(rolls[0])}`, "_blank");
  };

  return (
    <div style={styles.wrapper}>
      {/* MULTI-LINE / COMMA-SEPARATED INPUT */}
      <div style={styles.searchBar}>
        <label style={styles.label}>Roll / Hall Ticket No(s) — paste comma-separated or one per line:</label>
        <textarea
          rows={2}
          placeholder={"e.g. BSF260001, BSF260002 or paste:\nBSF260001\nBSF260002"}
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
          <p style={styles.desc}>Preview single or download bulk merged PDF</p>
          <div style={{ display: "flex", gap: "6px", flexDirection: "column" }}>
            <button type="button" style={styles.btnBlue}>Preview Admit Card</button>
            <button type="button" style={styles.btnDarkBlue} onClick={handleBulkAdmitCards}>
              Download Admit Cards (PDF)
            </button>
          </div>
        </div>

        <div style={{ ...styles.card, borderTop: "4px solid #1e8e3e" }} onClick={handleAttendance}>
          <div style={{ ...styles.icon, background: "#e6f4ea" }}>📋</div>
          <h4 style={styles.title}>2. Attendance Sheet</h4>
          <p style={styles.desc}>Auto-filled center, room, photo &amp; sign boxes</p>
          <button type="button" style={styles.btnGreen}>Download Attendance Sheet</button>
        </div>

        <div style={{ ...styles.card, borderTop: "4px solid #f9ab00" }} onClick={handleStickers}>
          <div style={{ ...styles.icon, background: "#fef7e0" }}>🏷️</div>
          <h4 style={styles.title}>3. Bench Stickers</h4>
          <p style={styles.desc}>A4 stickers with QR, Barcode, Room &amp; Center</p>
          <button type="button" style={styles.btnOrange}>Download Stickers</button>
        </div>

        <div style={{ ...styles.card, borderTop: "4px solid #9334e6", background: "#faf7ff" }} onClick={handleDownloadZip}>
          <div style={{ ...styles.icon, background: "#f3e8fd" }}>📦</div>
          <h4 style={styles.title}>4. All-in-One Folder</h4>
          <p style={styles.desc}>Generate all 3 &amp; download ZIP</p>
          <button type="button" style={styles.btnPurple} onClick={handleDownloadZip}>Download All (ZIP)</button>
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
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
    resize: "vertical",
    fontFamily: "inherit",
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
  btnDarkBlue: { background: "#0d47a1", color: "#fff", border: "none", padding: "8px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer", fontSize: "12px" },
  btnGreen: { background: "#1e8e3e", color: "#fff", border: "none", padding: "8px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer", fontSize: "12px" },
  btnOrange: { background: "#f9ab00", color: "#fff", border: "none", padding: "8px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer", fontSize: "12px" },
  btnPurple: { background: "#9334e6", color: "#fff", border: "none", padding: "8px", borderRadius: "5px", fontWeight: "bold", cursor: "pointer", fontSize: "12px" },
};
