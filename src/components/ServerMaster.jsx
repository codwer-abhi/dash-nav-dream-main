import React, { useEffect, useState } from "react";
import "../styles/ServerMaster.css";
import { useAuth } from "./authcontext";
import toast from "react-hot-toast";
import API_URL from "../utils/apiUrl.jsx";
export default function ServerMaster() {
  const { auth } = useAuth();

  const [name, setName] = useState("");
  const [active, setActive] = useState("Yes");
  const [list, setList] = useState([]);
  const [editId, setEditId] = useState(null);

  /* ================= FETCH LIST ================= */
  const fetchServers = async () => {
    try {
      const res = await fetch(`${API_URL}/server-master/list`, {
        headers: { Authorization: auth.token }
      });
      const data = await res.json();
      setList(data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (auth.isAuthenticated) fetchServers();
  }, [auth.isAuthenticated]);

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    if (!name.trim()) return toast.error("Name is required");

    const payload = {
      name,
      active: active === "Yes"
    };

    const url = editId
      ? `${API_URL}/server-master/update/${editId}`
      : `${API_URL}/server-master/create`;

    const method = editId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: auth.token
      },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      setName("");
      setActive("Yes");
      setEditId(null);
      fetchServers();
    }
  };

  /* ================= EDIT ================= */
  const handleEdit = (row) => {
    setEditId(row._id);
    setName(row.name);
    setActive(row.active ? "Yes" : "No");
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this server?")) return;

    await fetch(`${API_URL}/server-master/delete/${id}`, {
      method: "DELETE",
      headers: { Authorization: auth.token }
    });

    fetchServers();
  };

  return (
    <div className="server-wrapper">
      {/* ================= FORM ================= */}
      <div className="server-form">
        <div className="form-row">
          <div className="field">
            <label>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter server name"
            />
          </div>

          <div className="field">
            <label>Active Or Not</label>
            <select
              value={active}
              onChange={(e) => setActive(e.target.value)}
            >
              <option value="Yes">Active</option>
              <option value="No">Inactive</option>
            </select>
          </div>
        </div>

        <button className="submit-btn" onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* ================= TABLE ================= */}
      <div className="server-table-box">
        <table className="server-table">
          <thead>
            <tr>
              <th>Sn.</th>
              <th>Name</th>
              <th>ActiveYN</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {list.length ? (
              list.map((row, i) => (
                <tr key={row._id}>
                  <td>{i + 1}</td>
                  <td>{row.name}</td>
                  <td>{row.active ? "Yes" : "No"}</td>
                  <td className="actions">
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(row)}
                    >
                      ✏ Edit
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(row._id)}
                    >
                      🗑 Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="no-data">
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
