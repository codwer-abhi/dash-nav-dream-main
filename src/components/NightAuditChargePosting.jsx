import React, { useEffect, useState } from "react";
import { useAuth } from "./authcontext";
import "../styles/NightAuditChargePosting.css";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function NightAuditChargePosting() {
  const { auth } = useAuth();

  const [postDate, setPostDate] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔹 Load Audit / Business Date
  useEffect(() => {
    const loadBusinessDate = async () => {
      try {
        const res = await fetch(
          `http://localhost:4000/night-audit/business-date`,
          {
            headers: {
              Authorization: auth.token,
            },
          }
        );

        const data = await res.json();
        if (res.ok) {
          setPostDate(data.businessDate);
        }
      } catch (err) {
        console.error(err);
      }
    };

    loadBusinessDate();
  }, [auth.token]);

  // ---------------- SUBMIT ----------------
  const handleChargePosting = async () => {
    if (!postDate) {
      toast.error("Business date not available");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(
        `http://localhost:4000/night-audit/charge-posting`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: auth.token,
          },
          body: JSON.stringify({ postDate }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Charge posting failed");
        return;
      }

      toast.success(
        `Charge Posted Successfully\n\nTotal Check-ins: ${data.totalCheckins}\nPosted: ${data.postedCount}`
      );
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="night-audit-wrapper">
      <div className="night-audit-card fade-in">

        <div className="field">
          <label>For Date:</label>
          <strong>{postDate || "Loading..."}</strong>
        </div>

        <button
          className="charge-btn"
          onClick={handleChargePosting}
          disabled={loading}
        >
          {loading ? "Posting..." : "Charge Posting"}
        </button>

      </div>
    </div>
  );
}
