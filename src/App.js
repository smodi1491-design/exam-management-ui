import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AdminPage from "./pages/AdminPage";
import CandidatePortal from "./components/CandidatePortal";
import Home from "./components/Home";
import "./App.css";

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Admin Desk Route */}
        <Route path="/" element={<AdminPage />} />
        <Route path="/admin" element={<AdminPage />} />

        {/* Home & Notifications Route */}
        <Route path="/home" element={<Home standalone />} />

        {/* Candidate Portal Route */}
        <Route
          path="/candidate"
          element={<CandidatePortal onBackToDashboard={() => (window.location.href = "/admin")} />}
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}