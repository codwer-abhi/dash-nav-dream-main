import React, { useEffect, useState } from "react";
import { useAuth } from "./authcontext";
import "../styles/NightAuditProcess.css";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function NightAuditProcess() {
  const { auth } = useAuth();

  const [businessDate, setBusinessDate] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔹 Load current business date
 

 useEffect(() => {
  const today = new Date().toISOString().split("T")[0];
  setBusinessDate(today);
}, []);

  // 🔥 Run Night Audit
  const handleNightAudit = async () => {
    if (!businessDate) return;

    const confirmRun = window.confirm(
      `Are you sure you want to run Night Audit for ${businessDate}?`
    );
    if (!confirmRun) return;

    try {
      setLoading(true);

      const res = await fetch(
        `http://localhost:4000/night-audit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: auth.token
          }
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Night Audit failed");
        return;
      }

      toast.success(
        `Night Audit Completed Successfully\n\nClosed Date: ${data.closedDate}\nNew Business Date: ${data.newBusinessDate}`
      );

      // ✅ update date on UI
      setBusinessDate(data.newBusinessDate);

    } catch (err) {
      console.error(err);
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="night-audit-wrapper">
      <div className="night-audit-box fade-in">

        <div className="date-label">
          <span>For Date:</span>
          <strong>{businessDate || "Loading..."}</strong>
        </div>

        <button
          className="night-audit-btn"
          onClick={handleNightAudit}
          disabled={loading}
        >
          {loading ? "Processing..." : "Night Audit Process →"}
        </button>

      </div>
    </div>
  );
}
