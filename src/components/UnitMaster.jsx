import React, { useEffect, useState } from "react";
import { useAuth } from "./authcontext";
import "../styles/UnitMaster.css";
import toast from "react-hot-toast";
import API_URL from "../utils/apiUrl.jsx";
export default function UnitMaster() {
  const { auth } = useAuth();

  const [form, setForm] = useState({
    unitName: "",
    isActive: true
  });

  const [list, setList] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  // ---------------- INPUT ----------------
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // ---------------- FETCH LIST ----------------
  const fetchUnits = async () => {
    try {
      const res = await fetch(`http://localhost:4000/unit/list`, {
        headers: { Authorization: auth.token }
      });
      const data = await res.json();
      setList(data.data || []);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (auth.isAuthenticated) fetchUnits();
  }, [auth.isAuthenticated]);

  // ---------------- SUBMIT ----------------
  const handleSubmit = async () => {
    if (!form.unitName) {
      toast.error("Unit Name is required");
      return;
    }

    const url = editId
      ? `http://localhost:4000/unit/update/${editId}`
      : `http://localhost:4000/unit/create`;

    const method = editId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: auth.token
        },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        toast.success(editId ? "Unit Updated" : "Unit Created");
        setForm({ unitName: "", isActive: true });
        setEditId(null);
        fetchUnits();
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- EDIT ----------------
  const handleEdit = (row) => {
    setEditId(row.id);
    setForm({
      unitName: row.unitName,
      isActive: row.isActive
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ---------------- DELETE ----------------
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this unit?")) return;

    try {
      const res = await fetch(
        `http://localhost:4000/unit/delete/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: auth.token }
        }
      );
      if (res.ok) fetchUnits();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="unit-wrapper">

      {/* ---------- FORM ---------- */}
      <div className="unit-form-card">
        <div className="unit-grid">

          <div className="form-field">
            <label>Unit Master Name</label>
            <input
              name="unitName"
              value={form.unitName}
              onChange={handleChange}
              placeholder="Enter unit name"
            />
          </div>

          <div className="form-field">
            <label>Active Or Not</label>
            <select
              name="isActive"
              value={form.isActive}
              onChange={(e) =>
                setForm({
                  ...form,
                  isActive: e.target.value === "true"
                })
              }
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>

        </div>

        <button className="submit-btn" onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* ---------- TABLE ---------- */}
      <div className="unit-table-card">
        <table>
          <thead>
            <tr>
              <th>Sn.</th>
              <th>Name</th>
              <th>Defined</th>
              <th>Active</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" align="center">Loading...</td>
              </tr>
            ) : (
              list.map((row, i) => (
                <tr key={row.id}>
                  <td>{i + 1}</td>
                  <td>{row.unitName}</td>
                  <td>{row.defined}</td>
                  <td>{row.isActive ? "Yes" : "No"}</td>
                  <td className="actions">
                    <button className="edit" onClick={() => handleEdit(row)}>
                      Edit
                    </button>
                    <button
                      className="delete"
                      onClick={() => handleDelete(row.id)}
                    >
                      Delete
                    </button>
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
