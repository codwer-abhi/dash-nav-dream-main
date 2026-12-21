import React, { useEffect, useState } from "react";
import "../styles/UserPermission.css";
import axios from "axios";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
const ACTIONS = ["view", "insert", "edit", "delete"];
import toast from "react-hot-toast";
export default function UserPermission() {
  const { auth } = useAuth();

  const [users, setUsers] = useState([]);
  const [sections, setSections] = useState([]);
  const [permissions, setPermissions] = useState([]);

  const [userMasterId, setUserMasterId] = useState("");
  const [section, setSection] = useState("");

  /* ================= LOAD USERS ================= */
  useEffect(() => {
    if (!auth.isAuthenticated) return;

    axios
      .get(`http://localhost:4000/user-permission/users`, {
        headers: { Authorization: auth.token }
      })
      .then(res => setUsers(res.data.data))
      .catch(() => setUsers([]));
  }, [auth.isAuthenticated]);

  /* ================= LOAD SECTIONS (SIDEBAR) ================= */
  useEffect(() => {
    if (!auth.isAuthenticated) return;

    axios
      .get(`http://localhost:4000/sidebar-data/sidebar`, {
        headers: { Authorization: auth.token }
      })
      .then(res => {
        const raw = res.data;
        const uniqueSections = new Set();

        Object.values(raw).forEach(group => {
          Object.values(group).forEach(item => {
            uniqueSections.add(item.section);
          });
        });

        setSections([...uniqueSections]);
      })
      .catch(() => setSections([]));
  }, [auth.isAuthenticated]);

  /* ================= LOAD SCREENS FOR SELECTED SECTION ================= */
  useEffect(() => {
    if (!section || !auth.isAuthenticated) return;

    axios
      .get(`http://localhost:4000/sidebar-data/sidebar`, {
        headers: { Authorization: auth.token }
      })
      .then(res => {
        const raw = res.data;
        const rows = [];

        Object.values(raw).forEach(group => {
          Object.values(group).forEach(item => {
            if (item.section === section) {
              rows.push({
                screen: item.screen,
                view: false,
                insert: false,
                edit: false,
                delete: false
              });
            }
          });
        });

        setPermissions(rows);
      });
  }, [section, auth.isAuthenticated]);

  /* ================= MERGE SAVED PERMISSIONS ================= */
 /* ================= MERGE SAVED PERMISSIONS ================= */
useEffect(() => {
  if (!userMasterId || !section || !auth.isAuthenticated) return;

  axios
    .get(`http://localhost:4000/user-permission`, {
      params: {
        userMasterId,
        section
      },
      headers: {
        Authorization: auth.token
      }
    })
    .then(res => {
      const saved = res.data.data || [];

      console.log("Saved permissions from API:", saved);

      setPermissions(prev =>
        prev.map(row => {

          const match = saved.find(
            p => p.screenName === row.screen
          );

          if (!match) {
            return row;
          }

          return {
            ...row,

            view: Boolean(match.canView),
            insert: Boolean(match.canInsert),
            edit: Boolean(match.canEdit),
            delete: Boolean(match.canDelete)
          };
        })
      );
    })
    .catch(err => {
      console.error(
        "Fetch permissions error:",
        err.response?.data || err.message
      );
    });

}, [userMasterId, section, auth.isAuthenticated]);

  /* ================= TOGGLE ================= */
  const togglePermission = (index, action) => {
    const updated = [...permissions];
    updated[index][action] = !updated[index][action];
    setPermissions(updated);
  };

  const toggleAll = (action, value) => {
    setPermissions(prev =>
      prev.map(p => ({ ...p, [action]: value }))
    );
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    try {
      for (const row of permissions) {
      await axios.post(
  `http://localhost:4000/user-permission`,
  {
    userMasterId,
    firmName: "Analysis Demonstration Package 2025-26",
    section,
    screenName: row.screen,

    canView: row.view,
    canInsert: row.insert,
    canEdit: row.edit,
    canDelete: row.delete,
    canPrint: false
  },
  {
    headers: {
      Authorization: auth.token
    }
  }
);
      }

      toast.success("Permissions saved successfully");
    } catch (err) {
      toast.error("Save failed");
    }
  };

  const ready = userMasterId && section;

  return (
    <div className="permission-wrapper">
      {/* ================= FILTERS ================= */}
      <div className="top-filters">
        <select
          value={userMasterId}
          onChange={e => setUserMasterId(e.target.value)}
        >
          <option value="">Select User</option>
          {users.map(u => (
            <option key={u.id} value={u.id}>
              {u.username}
            </option>
          ))}
        </select>

        <input
          type="text"
          value="Analysis Demonstration Package 2025-26"
          disabled
        />

        <select
          value={section}
          disabled={!userMasterId}
          onChange={e => setSection(e.target.value)}
        >
          <option value="">Select Section</option>
          {sections.map(sec => (
            <option key={sec} value={sec}>
              {sec}
            </option>
          ))}
        </select>

        <button onClick={handleSubmit} disabled={!ready}>
          Submit
        </button>
      </div>

      {/* ================= BULK ================= */}
      {ready && (
        <div className="bulk-actions">
          <button onClick={() => toggleAll("view", true)}>View All</button>
          <button onClick={() => toggleAll("insert", true)}>Add All</button>
          <button onClick={() => toggleAll("edit", true)}>Edit All</button>
          <button onClick={() => toggleAll("delete", true)}>Delete All</button>
          <button onClick={() => toggleAll("view", false)}>Revoke All</button>
        </div>
      )}

      {/* ================= TABLE ================= */}
      {ready && (
        <table className="permission-table">
          <thead>
            <tr>
              <th>Sr</th>
              <th>Screen</th>
              {ACTIONS.map(a => (
                <th key={a}>{a.toUpperCase()}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {permissions.map((row, i) => (
              <tr key={row.screen}>
                <td>{i + 1}</td>
                <td>{row.screen}</td>
                {ACTIONS.map(a => (
                  <td key={a}>
                    <input
                      type="checkbox"
                      checked={row[a]}
                      onChange={() => togglePermission(i, a)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
