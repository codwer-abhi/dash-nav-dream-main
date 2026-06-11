import React, { useEffect, useState } from "react";
import "../styles/TableMaster.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function TableMaster() {
  const { auth } = useAuth();

  const [outlets, setOutlets] = useState([]);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    outletId: "",
    tableName: "",
    tableCode: ""
  });

  /* ================= HANDLE CHANGE ================= */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /* ================= FETCH OUTLETS ================= */
  const fetchOutlets = async () => {
    const res = await fetch(`${API_URL}/outlet/`, {
      headers: { Authorization: auth.token }
    });
    const data = await res.json();
    setOutlets(data.data || []);
  };

  /* ================= FETCH TABLE LIST ================= */
  const fetchTables = async () => {
    const res = await fetch(`${API_URL}/table-master/list`, {
      headers: { Authorization: auth.token }
    });
    const data = await res.json();
    setTables(data.data || []);
    setLoading(false);
  };

  useEffect(() => {
    if (auth.isAuthenticated) {
      fetchOutlets();
      fetchTables();
    }
  }, [auth.isAuthenticated]);

  /* ================= CREATE / UPDATE ================= */
  const handleSubmit = async () => {
    if (!formData.outletId || !formData.tableName || !formData.tableCode) {
      return toast.error("All fields are required");
    }

    const url = editId
      ? `${API_URL}/table-master/update/${editId}`
      : `${API_URL}/table-master/create`;

    const method = editId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: auth.token
      },
      body: JSON.stringify(formData)
    });

    const data = await res.json();

    if (res.ok) {
      toast.success(editId ? "Updated Successfully" : "Created Successfully");
      setEditId(null);
      setFormData({ outletId: "", tableName: "", tableCode: "" });
      fetchTables();
    } else {
      toast.error(data.message || "Something went wrong");
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this table?")) return;

    await fetch(`${API_URL}/table-master/delete/${id}`, {
      method: "DELETE",
      headers: { Authorization: auth.token }
    });

    fetchTables();
  };

  /* ================= EDIT ================= */
  const startEdit = (row) => {
    setEditId(row._id);
    setFormData({
      outletId: row.outletId?._id,
      tableName: row.tableName,
      tableCode: row.tableCode
    });
  };

  /* ================= UI ================= */
  return (
    <div className="tm-wrapper">

      {/* FORM */}
      <div className="tm-form">
        <div className="field">
          <label>Outlet Name</label>
          <select
            name="outletId"
            value={formData.outletId}
            onChange={handleChange}
          >
            <option value="">Select</option>
            {outlets.map((o) => (
              <option key={o._id} value={o._id}>
                {o.outletName}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Table Name</label>
          <input
            name="tableName"
            value={formData.tableName}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label>Table Code</label>
          <input
            name="tableCode"
            value={formData.tableCode}
            onChange={handleChange}
          />
        </div>

        <button className="submit-btn" onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* TABLE */}
      <div className="tm-table-box">
        <table className="tm-table">
          <thead>
            <tr>
              <th>Sn.</th>
              <th>Name</th>
              <th>Table Code</th>
              <th>Outlet</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="center">Loading...</td>
              </tr>
            ) : (
              tables.map((row, i) => (
                <tr key={row._id}>
                  <td>{i + 1}</td>
                  <td>{row.tableName}</td>
                  <td>{row.tableCode}</td>
                  <td>{row.outletId?.outletName}</td>
                  <td className="actions">
                    <button className="edit" onClick={() => startEdit(row)}>Edit</button>
                    <button className="delete" onClick={() => handleDelete(row._id)}>Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
