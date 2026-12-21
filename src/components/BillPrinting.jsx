import React, { useEffect, useState } from "react";
import "../styles/BillPrintingSetup.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function BillPrintingSetup() {
  const { auth } = useAuth();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  // ---------- FETCH LIST ----------
  const fetchPrintingList = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/printing/bill/list`,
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
    if (auth.isAuthenticated) fetchPrintingList();
  }, [auth.isAuthenticated]);

  // ---------- INPUT CHANGE ----------
  const handleChange = (index, field, value) => {
    const updated = [...rows];
    updated[index][field] = value;
    setRows(updated);
  };

  // ---------- SUBMIT ----------
  const handleSubmit = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/printing/bill/save`,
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
        toast.success("Bill Printing Saved Successfully");
        fetchPrintingList();
      } else {
        toast.error(data.message || "Save failed");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bp-wrapper">
      <h2 className="bp-title">BILL PRINTING</h2>

      <table className="bp-table">
        <thead>
          <tr>
            <th>Sn</th>
            <th>Module</th>
            <th>Depart Name</th>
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
                    value={row.module || ""}
                    onChange={(e) =>
                      handleChange(index, "module", e.target.value)
                    }
                  />
                </td>

                <td>
                  <input
                    value={row.department || ""}
                    onChange={(e) =>
                      handleChange(index, "department", e.target.value)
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

      <div className="bp-submit-wrap">
        <button className="bp-submit" onClick={handleSubmit}>
          Submit
        </button>
      </div>
    </div>
  );
}
