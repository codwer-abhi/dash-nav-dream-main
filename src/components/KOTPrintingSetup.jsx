import React, { useEffect, useState } from "react";
import "../styles/KOTPrintingSetup.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function KOTPrintingSetup() {
  const { auth } = useAuth();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  // -------- FETCH KOT LIST --------
  const fetchKOTList = async () => {
    try {
      const res = await fetch(
        `${API_URL}/printing/kot/list`,
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const data = await res.json();
      setRows(data.data || []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (auth.isAuthenticated) fetchKOTList();
  }, [auth.isAuthenticated]);

  // -------- HANDLE INPUT --------
  const handleChange = (index, field, value) => {
    const updated = [...rows];
    updated[index][field] = value;
    setRows(updated);
  };

  // -------- SUBMIT --------
  const handleSubmit = async () => {
    try {
      const res = await fetch(
        `${API_URL}/printing/kot/save`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: auth.token,
          },
          body: JSON.stringify({ rows }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        toast.success("KOT Printing Saved Successfully");
        fetchKOTList();
      } else {
        toast.error(data.message || "Save failed");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="kot-wrapper">
      <h2 className="kot-title">KOT PRINTING</h2>

      <table className="kot-table">
        <thead>
          <tr>
            <th>Sn</th>
            <th>Outlet</th>
            <th>KOT Type</th>
            <th>Description</th>
            <th>Printing Path</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan="5" align="center">Loading...</td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr key={index}>
                <td>{index + 1}</td>

                <td>
                  <input
                    value={row.outlet || ""}
                    onChange={(e) =>
                      handleChange(index, "outlet", e.target.value)
                    }
                  />
                </td>

                <td>
                  <input
                    value={row.kotType || ""}
                    onChange={(e) =>
                      handleChange(index, "kotType", e.target.value)
                    }
                  />
                </td>

                <td>
                  <input
                    value={row.description || ""}
                    onChange={(e) =>
                      handleChange(index, "description", e.target.value)
                    }
                  />
                </td>

                <td>
                  <input
                    value={row.printPath || ""}
                    onChange={(e) =>
                      handleChange(index, "printPath", e.target.value)
                    }
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className="kot-submit-wrap">
        <button className="kot-submit" onClick={handleSubmit}>
          Submit
        </button>
      </div>
    </div>
  );
}
