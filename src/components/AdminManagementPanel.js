import React, { useState, useEffect, useCallback } from "react";
import api, { API_BASE_URL, clearAdminToken } from "../services/api";

/**
 * Tabbed Admin management console for candidate verification, center/room allocation,
 * sequential roll number generation, district reports, and exam notifications.
 */
export default function AdminManagementPanel({ onViewAdmitCard, onAuthExpired }) {
  const [activeTab, setActiveTab] = useState("verify"); // "verify" | "allocate" | "reports" | "notifications"
  const [summary, setSummary] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [centers, setCenters] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState({ text: "", type: "" });

  // Filters
  const [statusFilter, setStatusFilter] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [searchFilter, setSearchFilter] = useState("");

  // Center creation form
  const [newCenter, setNewCenter] = useState({
    centerCode: "",
    centerName: "",
    district: "",
    state: "",
    address: "",
    totalRooms: 10,
    capacityPerRoom: 24,
  });

  // Allocation & roll generation form
  const [allocForm, setAllocForm] = useState({
    centerId: "",
    roomNumber: "",
    examDate: "15-08-2026",
    examTime: "09:30 AM - 12:30 PM",
    reportingDate: "15-08-2026",
    reportingTime: "08:30 AM",
    gateClosingTime: "09:15 AM",
    examShift: "Shift 1",
  });
  const [rollPrefix, setRollPrefix] = useState("BSF26");

  // Notification form
  const [newNotification, setNewNotification] = useState({
    title: "",
    postName: "Constable (GD)",
    advertisementNo: "",
    applicationFee: 100,
    startDate: "",
    lastDate: "",
    examDate: "",
    description: "",
  });

  const handleApiError = useCallback(
    (err, fallbackMsg) => {
      const status = err?.response?.status;
      if (status === 401) {
        clearAdminToken();
        if (onAuthExpired) onAuthExpired();
        return;
      }
      const msg =
        err?.response?.data?.message ||
        (status === 403 || status === 404
          ? `${fallbackMsg} (Make sure the updated Spring Boot backend with Step 4-5 APIs is running/deployed.)`
          : fallbackMsg);
      setBanner({ text: msg, type: "error" });
    },
    [onAuthExpired]
  );

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (districtFilter.trim()) params.district = districtFilter.trim();
      if (paymentFilter) params.paymentStatus = paymentFilter;
      if (searchFilter.trim()) params.search = searchFilter.trim();

      const [sumRes, candRes, cenRes, distRes, notifRes, payRes] = await Promise.all([
        api.get("/api/admin/reports/summary"),
        api.get("/api/admin/candidates", { params }),
        api.get("/api/admin/centers"),
        api.get("/api/admin/reports/districts"),
        api.get("/api/admin/notifications"),
        api.get("/api/admin/payments"),
      ]);

      setSummary(sumRes.data);
      setCandidates(candRes.data || []);
      setCenters(cenRes.data || []);
      setDistricts(distRes.data || []);
      setNotifications(notifRes.data || []);
      setPayments(payRes.data || []);
    } catch (err) {
      handleApiError(err, "Could not load admin management data.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, districtFilter, paymentFilter, searchFilter, handleApiError]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === candidates.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(candidates.map((c) => c.candidateId));
    }
  };

  const handleVerify = async (candidateId, status) => {
    const remarks =
      status === "REJECTED"
        ? window.prompt("Optional rejection reason:", "Documents incomplete") || ""
        : "Verified by Admin";
    try {
      await api.put(`/api/admin/candidates/${encodeURIComponent(candidateId)}/verify`, {
        status,
        remarks,
      });
      setBanner({ text: `Candidate ${candidateId} marked as ${status}.`, type: "success" });
      loadAllData();
    } catch (err) {
      handleApiError(err, "Failed to update candidate status.");
    }
  };

  const handleVerifyPayment = async (txId, status) => {
    try {
      await api.put(`/api/admin/payments/${txId}/verify`, {
        status,
        verifiedBy: "admin",
      });
      setBanner({ text: `Payment #${txId} marked as ${status}.`, type: "success" });
      loadAllData();
    } catch (err) {
      handleApiError(err, "Failed to verify payment.");
    }
  };

  const handleCreateCenter = async (e) => {
    e.preventDefault();
    try {
      await api.post("/api/admin/centers", {
        ...newCenter,
        totalRooms: Number(newCenter.totalRooms) || 10,
        capacityPerRoom: Number(newCenter.capacityPerRoom) || 24,
        active: true,
      });
      setBanner({ text: `Exam Center ${newCenter.centerCode.toUpperCase()} saved.`, type: "success" });
      setNewCenter({
        centerCode: "",
        centerName: "",
        district: "",
        state: "",
        address: "",
        totalRooms: 10,
        capacityPerRoom: 24,
      });
      loadAllData();
    } catch (err) {
      handleApiError(err, "Could not save exam center.");
    }
  };

  const handleAllocateCenter = async (e) => {
    e.preventDefault();
    if (selectedIds.length === 0) {
      setBanner({ text: "Select at least one candidate in the Verify tab first.", type: "error" });
      return;
    }
    if (!allocForm.centerId) {
      setBanner({ text: "Please select an Exam Center.", type: "error" });
      return;
    }
    try {
      const res = await api.post("/api/admin/allocate-center", {
        candidateIds: selectedIds,
        centerId: Number(allocForm.centerId),
        roomNumber: allocForm.roomNumber.trim() || null,
        examDate: allocForm.examDate,
        examTime: allocForm.examTime,
        reportingDate: allocForm.reportingDate,
        reportingTime: allocForm.reportingTime,
        gateClosingTime: allocForm.gateClosingTime,
        examShift: allocForm.examShift,
      });
      setBanner({
        text: `Allocated center & rooms to ${res.data?.updatedCount || selectedIds.length} candidate(s).`,
        type: "success",
      });
      loadAllData();
    } catch (err) {
      handleApiError(err, "Center allocation failed.");
    }
  };

  const handleGenerateRolls = async () => {
    try {
      const res = await api.post("/api/admin/generate-rolls", {
        prefix: rollPrefix.trim() || "BSF26",
        candidateIds: selectedIds.length > 0 ? selectedIds : null,
      });
      setBanner({
        text: `Generated sequential Roll Numbers for ${res.data?.generatedCount || 0} candidate(s).`,
        type: "success",
      });
      loadAllData();
    } catch (err) {
      handleApiError(err, "Roll number generation failed.");
    }
  };

  const handleCreateNotification = async (e) => {
    e.preventDefault();
    try {
      await api.post("/api/admin/notifications", {
        ...newNotification,
        applicationFee: Number(newNotification.applicationFee) || 0,
        active: true,
      });
      setBanner({ text: "Recruitment notification published.", type: "success" });
      setNewNotification({
        title: "",
        postName: "Constable (GD)",
        advertisementNo: "",
        applicationFee: 100,
        startDate: "",
        lastDate: "",
        examDate: "",
        description: "",
      });
      loadAllData();
    } catch (err) {
      handleApiError(err, "Could not publish notification.");
    }
  };

  return (
    <div style={styles.container}>
      {/* Summary KPI Row */}
      {summary && (
        <div style={styles.kpiGrid}>
          <KpiCard label="Total Candidates" value={summary.totalCandidates} color="#0d47a1" />
          <KpiCard label="Pending Review" value={summary.pending} color="#ef6c00" />
          <KpiCard label="Verified / Approved" value={(summary.verified || 0) + (summary.approved || 0)} color="#2e7d32" />
          <KpiCard label="Rolls Assigned" value={summary.rollAssigned} color="#6a1b9a" />
          <KpiCard label="Fees Paid" value={summary.paid} color="#00838f" />
          <KpiCard label="Exam Centers" value={summary.totalCenters} color="#37474f" />
        </div>
      )}

      {banner.text && (
        <div
          style={{
            ...styles.banner,
            backgroundColor: banner.type === "success" ? "#e8f5e9" : "#ffebee",
            color: banner.type === "success" ? "#1b5e20" : "#c62828",
            borderColor: banner.type === "success" ? "#a5d6a7" : "#ef9a9a",
          }}
        >
          <span>{banner.text}</span>
          <button type="button" onClick={() => setBanner({ text: "", type: "" })} style={styles.closeBtn}>
            ×
          </button>
        </div>
      )}

      {/* Sub-Tabs */}
      <div style={styles.tabBar}>
        <TabButton active={activeTab === "verify"} onClick={() => setActiveTab("verify")}>
          1. Verify Applications ({candidates.length})
        </TabButton>
        <TabButton active={activeTab === "allocate"} onClick={() => setActiveTab("allocate")}>
          2. Centers, Rooms &amp; Roll Generation
        </TabButton>
        <TabButton active={activeTab === "reports"} onClick={() => setActiveTab("reports")}>
          3. District-Wise Reports ({districts.length})
        </TabButton>
        <TabButton active={activeTab === "notifications"} onClick={() => setActiveTab("notifications")}>
          4. Exam Notifications ({notifications.length})
        </TabButton>
        <TabButton active={activeTab === "payments"} onClick={() => setActiveTab("payments")}>
          5. Payment Verification ({payments.length})
        </TabButton>
      </div>

      {/* TAB 1: VERIFY APPLICATIONS */}
      {activeTab === "verify" && (
        <div style={styles.panel}>
          <div style={styles.filterRow}>
            <input
              type="text"
              placeholder="Search name, app no, roll, email, district..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              style={styles.filterInput}
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={styles.filterSelect}>
              <option value="">All Statuses</option>
              <option value="PENDING">PENDING</option>
              <option value="VERIFIED">VERIFIED</option>
              <option value="APPROVED">APPROVED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
            <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} style={styles.filterSelect}>
              <option value="">All Payments</option>
              <option value="PAID">PAID</option>
              <option value="UNPAID">UNPAID</option>
            </select>
            <input
              type="text"
              placeholder="Filter district"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              style={{ ...styles.filterInput, maxWidth: "150px" }}
            />
            <button type="button" onClick={loadAllData} style={styles.refreshBtn}>
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          <div style={styles.selectionBar}>
            <span>
              Selected: <strong>{selectedIds.length}</strong> candidate(s)
            </span>
            {selectedIds.length > 0 && (
              <div style={{ display: "flex", gap: "8px" }}>
                <button type="button" onClick={() => setActiveTab("allocate")} style={styles.btnPrimarySmall}>
                  Allocate Center / Generate Rolls →
                </button>
                <button type="button" onClick={() => setSelectedIds([])} style={styles.btnNeutralSmall}>
                  Clear
                </button>
              </div>
            )}
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>
                    <input
                      type="checkbox"
                      checked={candidates.length > 0 && selectedIds.length === candidates.length}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th style={styles.th}>Applicant</th>
                  <th style={styles.th}>App / Roll No</th>
                  <th style={styles.th}>District / Center</th>
                  <th style={styles.th}>Docs</th>
                  <th style={styles.th}>Payment</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((c) => {
                  const idOrRoll = c.rollNumber && c.rollNumber !== "PENDING" ? c.rollNumber : c.candidateId;
                  return (
                    <tr key={c.candidateId}>
                      <td style={styles.td}>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(c.candidateId)}
                          onChange={() => toggleSelect(c.candidateId)}
                        />
                      </td>
                      <td style={styles.td}>
                        <strong>{c.name || "—"}</strong>
                        <div style={styles.muted}>{c.email || c.mobile || c.candidateId}</div>
                        <div style={styles.muted}>{c.postName || c.course || ""}</div>
                      </td>
                      <td style={styles.td}>
                        <div>App: {c.applicationNumber || "—"}</div>
                        <div style={{ fontWeight: "bold", color: "#0d47a1" }}>
                          Roll: {c.rollNumber || "PENDING"}
                        </div>
                      </td>
                      <td style={styles.td}>
                        <div>{c.district || "—"}, {c.state || ""}</div>
                        <div style={styles.muted}>
                          {c.examCenter || "Unassigned"} {c.roomNumber ? `(${c.roomNumber})` : ""}
                        </div>
                      </td>
                      <td style={styles.td}>
                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                          {[
                            { label: "Photo", path: "photo" },
                            { label: "Sign", path: "signature" },
                            { label: "Cert", path: "certificate" },
                            { label: "Aadhaar", path: "aadhaar" },
                            { label: "Thumb", path: "thumb" },
                          ].map((doc) => (
                            <a
                              key={doc.path}
                              href={`${API_BASE_URL}/api/admitcard/${doc.path}/${encodeURIComponent(idOrRoll)}`}
                              target="_blank"
                              rel="noreferrer"
                              style={styles.docLink}
                            >
                              {doc.label}
                            </a>
                          ))}
                        </div>
                      </td>
                      <td style={styles.td}>
                        <StatusBadge value={c.paymentStatus || "UNPAID"} />
                      </td>
                      <td style={styles.td}>
                        <StatusBadge value={c.applicationStatus || "PENDING"} />
                      </td>
                      <td style={styles.td}>
                        <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
                          <button type="button" onClick={() => handleVerify(c.candidateId, "VERIFIED")} style={styles.btnBlueSmall}>
                            Verify
                          </button>
                          <button type="button" onClick={() => handleVerify(c.candidateId, "APPROVED")} style={styles.btnGreenSmall}>
                            Approve
                          </button>
                          <button type="button" onClick={() => handleVerify(c.candidateId, "REJECTED")} style={styles.btnRedSmall}>
                            Reject
                          </button>
                          {c.rollNumber && c.rollNumber !== "PENDING" && onViewAdmitCard && (
                            <button
                              type="button"
                              onClick={() => onViewAdmitCard(c.rollNumber)}
                              style={styles.btnPurpleSmall}
                            >
                              Card
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {candidates.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ ...styles.td, textAlign: "center", padding: "20px", color: "#607d8b" }}>
                      No candidates match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: CENTERS, ROOM ALLOCATION & ROLL GENERATION */}
      {activeTab === "allocate" && (
        <div style={styles.twoCol}>
          <div style={styles.panel}>
            <h3 style={styles.sectionTitle}>Add Exam Center</h3>
            <form onSubmit={handleCreateCenter} style={styles.formGrid}>
              <input
                placeholder="Center Code (e.g. CEN101)"
                value={newCenter.centerCode}
                onChange={(e) => setNewCenter({ ...newCenter, centerCode: e.target.value })}
                style={styles.input}
                required
              />
              <input
                placeholder="Center Name"
                value={newCenter.centerName}
                onChange={(e) => setNewCenter({ ...newCenter, centerName: e.target.value })}
                style={styles.input}
                required
              />
              <input
                placeholder="District"
                value={newCenter.district}
                onChange={(e) => setNewCenter({ ...newCenter, district: e.target.value })}
                style={styles.input}
                required
              />
              <input
                placeholder="State"
                value={newCenter.state}
                onChange={(e) => setNewCenter({ ...newCenter, state: e.target.value })}
                style={styles.input}
                required
              />
              <input
                placeholder="Total Rooms"
                type="number"
                value={newCenter.totalRooms}
                onChange={(e) => setNewCenter({ ...newCenter, totalRooms: e.target.value })}
                style={styles.input}
              />
              <input
                placeholder="Capacity / Room"
                type="number"
                value={newCenter.capacityPerRoom}
                onChange={(e) => setNewCenter({ ...newCenter, capacityPerRoom: e.target.value })}
                style={styles.input}
              />
              <input
                placeholder="Full Center Address"
                value={newCenter.address}
                onChange={(e) => setNewCenter({ ...newCenter, address: e.target.value })}
                style={{ ...styles.input, gridColumn: "span 2" }}
              />
              <button type="submit" style={{ ...styles.btnPrimary, gridColumn: "span 2" }}>
                Save Exam Center
              </button>
            </form>

            <h4 style={{ marginTop: "18px", marginBottom: "8px", color: "#0d233a" }}>Available Centers</h4>
            <div style={{ maxHeight: "220px", overflowY: "auto" }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Code</th>
                    <th style={styles.th}>Center</th>
                    <th style={styles.th}>District</th>
                    <th style={styles.th}>Capacity</th>
                  </tr>
                </thead>
                <tbody>
                  {centers.map((cen) => (
                    <tr key={cen.id}>
                      <td style={styles.td}><strong>{cen.centerCode}</strong></td>
                      <td style={styles.td}>{cen.centerName}</td>
                      <td style={styles.td}>{cen.district}, {cen.state}</td>
                      <td style={styles.td}>{cen.totalRooms} × {cen.capacityPerRoom}</td>
                    </tr>
                  ))}
                  {centers.length === 0 && (
                    <tr>
                      <td colSpan={4} style={{ ...styles.td, textAlign: "center", color: "#607d8b" }}>
                        No exam centers added yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div style={styles.panel}>
            <h3 style={styles.sectionTitle}>
              Allocate Center &amp; Rooms ({selectedIds.length} Selected)
            </h3>
            <form onSubmit={handleAllocateCenter} style={styles.formGrid}>
              <select
                value={allocForm.centerId}
                onChange={(e) => setAllocForm({ ...allocForm, centerId: e.target.value })}
                style={{ ...styles.input, gridColumn: "span 2" }}
                required
              >
                <option value="">-- Select Exam Center --</option>
                {centers.map((cen) => (
                  <option key={cen.id} value={cen.id}>
                    {cen.centerCode} - {cen.centerName} ({cen.district})
                  </option>
                ))}
              </select>
              <input
                placeholder="Room No (blank = auto Room-101...)"
                value={allocForm.roomNumber}
                onChange={(e) => setAllocForm({ ...allocForm, roomNumber: e.target.value })}
                style={styles.input}
              />
              <input
                placeholder="Exam Shift"
                value={allocForm.examShift}
                onChange={(e) => setAllocForm({ ...allocForm, examShift: e.target.value })}
                style={styles.input}
              />
              <input
                placeholder="Exam Date"
                value={allocForm.examDate}
                onChange={(e) => setAllocForm({ ...allocForm, examDate: e.target.value })}
                style={styles.input}
              />
              <input
                placeholder="Exam Time"
                value={allocForm.examTime}
                onChange={(e) => setAllocForm({ ...allocForm, examTime: e.target.value })}
                style={styles.input}
              />
              <input
                placeholder="Reporting Time"
                value={allocForm.reportingTime}
                onChange={(e) => setAllocForm({ ...allocForm, reportingTime: e.target.value })}
                style={styles.input}
              />
              <input
                placeholder="Gate Closing Time"
                value={allocForm.gateClosingTime}
                onChange={(e) => setAllocForm({ ...allocForm, gateClosingTime: e.target.value })}
                style={styles.input}
              />
              <button type="submit" style={{ ...styles.btnPrimary, gridColumn: "span 2" }}>
                Assign Center &amp; Room to Selected Candidates
              </button>
            </form>

            <div style={styles.rollBox}>
              <h4 style={{ margin: "0 0 8px 0", color: "#4a148c" }}>
                Sequential Roll Number &amp; Hall Ticket Generator
              </h4>
              <p style={{ margin: "0 0 10px 0", fontSize: "12px", color: "#546e7a" }}>
                Assigns sequential Roll Numbers (e.g. {rollPrefix || "BSF26"}0001) to{" "}
                {selectedIds.length > 0
                  ? `${selectedIds.length} selected candidate(s)`
                  : "all pending non-rejected candidates"}
                .
              </p>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  value={rollPrefix}
                  onChange={(e) => setRollPrefix(e.target.value)}
                  placeholder="Prefix (e.g. BSF26)"
                  style={{ ...styles.input, maxWidth: "160px" }}
                />
                <button type="button" onClick={handleGenerateRolls} style={styles.btnPurple}>
                  Generate Roll Numbers
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DISTRICT-WISE REPORTS */}
      {activeTab === "reports" && (
        <div style={styles.panel}>
          <h3 style={styles.sectionTitle}>District-Wise Candidate Breakdown</h3>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>District</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Pending</th>
                <th style={styles.th}>Verified</th>
                <th style={styles.th}>Approved</th>
                <th style={styles.th}>Rejected</th>
                <th style={styles.th}>Fees Paid</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {districts.map((d) => (
                <tr key={d.district}>
                  <td style={styles.td}><strong>{d.district}</strong></td>
                  <td style={styles.td}>{d.totalCandidates}</td>
                  <td style={styles.td}>{d.pending}</td>
                  <td style={styles.td}>{d.verified}</td>
                  <td style={styles.td}>{d.approved}</td>
                  <td style={styles.td}>{d.rejected}</td>
                  <td style={styles.td}>{d.paid}</td>
                  <td style={styles.td}>
                    <button
                      type="button"
                      onClick={() => {
                        setDistrictFilter(d.district === "Unassigned" ? "" : d.district);
                        setActiveTab("verify");
                      }}
                      style={styles.btnBlueSmall}
                    >
                      View List
                    </button>
                  </td>
                </tr>
              ))}
              {districts.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ ...styles.td, textAlign: "center", color: "#607d8b" }}>
                    No candidate records available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: EXAM NOTIFICATIONS */}
      {activeTab === "notifications" && (
        <div style={styles.twoCol}>
          <div style={styles.panel}>
            <h3 style={styles.sectionTitle}>Publish Recruitment Notification</h3>
            <form onSubmit={handleCreateNotification} style={styles.formGrid}>
              <input
                placeholder="Notification Title"
                value={newNotification.title}
                onChange={(e) => setNewNotification({ ...newNotification, title: e.target.value })}
                style={{ ...styles.input, gridColumn: "span 2" }}
                required
              />
              <input
                placeholder="Advertisement No (e.g. EMS/2026/01)"
                value={newNotification.advertisementNo}
                onChange={(e) => setNewNotification({ ...newNotification, advertisementNo: e.target.value })}
                style={styles.input}
                required
              />
              <input
                placeholder="Post Name"
                value={newNotification.postName}
                onChange={(e) => setNewNotification({ ...newNotification, postName: e.target.value })}
                style={styles.input}
                required
              />
              <input
                placeholder="Application Fee (INR)"
                type="number"
                value={newNotification.applicationFee}
                onChange={(e) => setNewNotification({ ...newNotification, applicationFee: e.target.value })}
                style={styles.input}
              />
              <input
                placeholder="Exam Date (e.g. 15-08-2026)"
                value={newNotification.examDate}
                onChange={(e) => setNewNotification({ ...newNotification, examDate: e.target.value })}
                style={styles.input}
              />
              <input
                placeholder="Start Date"
                value={newNotification.startDate}
                onChange={(e) => setNewNotification({ ...newNotification, startDate: e.target.value })}
                style={styles.input}
              />
              <input
                placeholder="Last Date"
                value={newNotification.lastDate}
                onChange={(e) => setNewNotification({ ...newNotification, lastDate: e.target.value })}
                style={styles.input}
              />
              <textarea
                rows={3}
                placeholder="Description / Eligibility summary"
                value={newNotification.description}
                onChange={(e) => setNewNotification({ ...newNotification, description: e.target.value })}
                style={{ ...styles.input, gridColumn: "span 2" }}
              />
              <button type="submit" style={{ ...styles.btnPrimary, gridColumn: "span 2" }}>
                Publish Notification
              </button>
            </form>
          </div>

          <div style={styles.panel}>
            <h3 style={styles.sectionTitle}>Published Notifications</h3>
            {notifications.map((n) => (
              <div key={n.id} style={styles.notifCard}>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", color: "#0d47a1" }}>
                  <span>{n.title}</span>
                  <span>₹{n.applicationFee}</span>
                </div>
                <div style={styles.muted}>
                  Advt: {n.advertisementNo} | Post: {n.postName} | Exam: {n.examDate || "TBA"}
                </div>
                {n.description && <p style={{ margin: "6px 0 0 0", fontSize: "12px", color: "#37474f" }}>{n.description}</p>}
              </div>
            ))}
            {notifications.length === 0 && (
              <p style={{ color: "#607d8b", fontSize: "13px" }}>No notifications published yet.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: PAYMENT VERIFICATION */}
      {activeTab === "payments" && (
        <div style={styles.panel}>
          <h3 style={styles.sectionTitle}>Online Fee Payment Verification</h3>
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Transaction Ref</th>
                  <th style={styles.th}>Application No</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Amount</th>
                  <th style={styles.th}>Method</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td style={styles.td}>
                      <strong>{p.transactionRef}</strong>
                      <div style={styles.muted}>{p.paymentId || p.orderId}</div>
                    </td>
                    <td style={styles.td}>{p.applicationNumber || "—"}</td>
                    <td style={styles.td}>{p.candidateEmail || "—"}</td>
                    <td style={styles.td}><strong>₹{p.amount}</strong></td>
                    <td style={styles.td}>{p.paymentMethod || "UPI"}</td>
                    <td style={styles.td}>
                      <StatusBadge value={p.status || "CREATED"} />
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button type="button" onClick={() => handleVerifyPayment(p.id, "VERIFIED")} style={styles.btnGreenSmall}>
                          Verify
                        </button>
                        <button type="button" onClick={() => handleVerifyPayment(p.id, "FAILED")} style={styles.btnRedSmall}>
                          Mark Failed
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {payments.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ ...styles.td, textAlign: "center", color: "#607d8b", padding: "20px" }}>
                      No payment transactions recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({ label, value, color }) {
  return (
    <div style={{ ...styles.kpiCard, borderTop: `4px solid ${color}` }}>
      <div style={{ fontSize: "22px", fontWeight: "900", color }}>{value ?? 0}</div>
      <div style={{ fontSize: "11.5px", fontWeight: "bold", color: "#546e7a", marginTop: "3px" }}>{label}</div>
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: "9px 14px",
        borderRadius: "6px",
        border: active ? "1px solid #0d47a1" : "1px solid #cfd8dc",
        backgroundColor: active ? "#0d47a1" : "#ffffff",
        color: active ? "#ffffff" : "#37474f",
        fontWeight: "bold",
        fontSize: "12.5px",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

function StatusBadge({ value }) {
  const upper = String(value || "").toUpperCase();
  const palette = {
    APPROVED: { bg: "#e8f5e9", fg: "#1b5e20" },
    VERIFIED: { bg: "#e3f2fd", fg: "#0d47a1" },
    PAID: { bg: "#e8f5e9", fg: "#1b5e20" },
    REJECTED: { bg: "#ffebee", fg: "#c62828" },
    FAILED: { bg: "#ffebee", fg: "#c62828" },
    PENDING: { bg: "#fff8e1", fg: "#ef6c00" },
    CREATED: { bg: "#fff8e1", fg: "#ef6c00" },
    UNPAID: { bg: "#eceff1", fg: "#455a64" },
  }[upper] || { bg: "#eceff1", fg: "#455a64" };

  return (
    <span
      style={{
        backgroundColor: palette.bg,
        color: palette.fg,
        padding: "3px 8px",
        borderRadius: "10px",
        fontSize: "10.5px",
        fontWeight: "bold",
        display: "inline-block",
      }}
    >
      {upper}
    </span>
  );
}

const styles = {
  container: { maxWidth: "1100px", margin: "0 auto" },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "12px",
    marginBottom: "16px",
  },
  kpiCard: {
    background: "#ffffff",
    borderRadius: "8px",
    padding: "12px 14px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
    textAlign: "center",
  },
  banner: {
    border: "1px solid",
    borderRadius: "6px",
    padding: "10px 14px",
    marginBottom: "14px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "13px",
    fontWeight: "bold",
  },
  closeBtn: { background: "none", border: "none", fontSize: "18px", cursor: "pointer", fontWeight: "bold" },
  tabBar: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" },
  panel: {
    background: "#ffffff",
    borderRadius: "8px",
    padding: "16px 18px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
  },
  twoCol: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "16px" },
  filterRow: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" },
  filterInput: {
    flex: 1,
    minWidth: "180px",
    padding: "8px 10px",
    border: "1px solid #cfd8dc",
    borderRadius: "5px",
    fontSize: "13px",
  },
  filterSelect: { padding: "8px 10px", border: "1px solid #cfd8dc", borderRadius: "5px", fontSize: "13px" },
  refreshBtn: {
    background: "#1565c0",
    color: "#fff",
    border: "none",
    padding: "8px 14px",
    borderRadius: "5px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  selectionBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#f8faff",
    border: "1px solid #dbe2ea",
    borderRadius: "6px",
    padding: "8px 12px",
    marginBottom: "12px",
    fontSize: "12.5px",
  },
  table: { width: "100%", borderCollapse: "collapse", fontSize: "12.5px" },
  th: {
    textAlign: "left",
    padding: "8px",
    background: "#f1f5f9",
    color: "#0d233a",
    borderBottom: "2px solid #cbd5e1",
  },
  td: { padding: "8px", borderBottom: "1px solid #e2e8f0", verticalAlign: "top" },
  muted: { fontSize: "11px", color: "#607d8b", marginTop: "2px" },
  docLink: {
    fontSize: "11px",
    color: "#1565c0",
    fontWeight: "bold",
    textDecoration: "none",
    border: "1px solid #bbdefb",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  sectionTitle: { margin: "0 0 12px 0", fontSize: "16px", color: "#0d233a" },
  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" },
  input: {
    width: "100%",
    padding: "8px 10px",
    border: "1px solid #cfd8dc",
    borderRadius: "5px",
    fontSize: "13px",
    boxSizing: "border-box",
  },
  rollBox: {
    marginTop: "18px",
    padding: "14px",
    background: "#faf5ff",
    border: "1px solid #e9d5ff",
    borderRadius: "8px",
  },
  notifCard: {
    border: "1px solid #e2e8f0",
    borderRadius: "6px",
    padding: "10px 12px",
    marginBottom: "10px",
    background: "#f8fafc",
  },
  btnPrimary: {
    background: "#1565c0",
    color: "#fff",
    border: "none",
    padding: "10px",
    borderRadius: "6px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  btnPurple: {
    background: "#7b1fa2",
    color: "#fff",
    border: "none",
    padding: "8px 14px",
    borderRadius: "6px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  btnPrimarySmall: {
    background: "#1565c0",
    color: "#fff",
    border: "none",
    padding: "5px 10px",
    borderRadius: "4px",
    fontSize: "11.5px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  btnNeutralSmall: {
    background: "#78909c",
    color: "#fff",
    border: "none",
    padding: "5px 10px",
    borderRadius: "4px",
    fontSize: "11.5px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  btnBlueSmall: {
    background: "#1976d2",
    color: "#fff",
    border: "none",
    padding: "4px 8px",
    borderRadius: "4px",
    fontSize: "11px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  btnGreenSmall: {
    background: "#2e7d32",
    color: "#fff",
    border: "none",
    padding: "4px 8px",
    borderRadius: "4px",
    fontSize: "11px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  btnRedSmall: {
    background: "#c62828",
    color: "#fff",
    border: "none",
    padding: "4px 8px",
    borderRadius: "4px",
    fontSize: "11px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  btnPurpleSmall: {
    background: "#7b1fa2",
    color: "#fff",
    border: "none",
    padding: "4px 8px",
    borderRadius: "4px",
    fontSize: "11px",
    fontWeight: "bold",
    cursor: "pointer",
  },
};
