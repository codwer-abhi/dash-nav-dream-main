import React, { useEffect, useState } from "react";
import { useAuth } from "./authcontext";
import "../styles/DepartmentRegister.css";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function DepartmentRegister() {
  const { auth } = useAuth();

  const [form, setForm] = useState({
    departmentName: "",
    shortName: "",
    departmentNature: ""
  });

  const [list, setList] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  // ---------- INPUT ----------
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ---------- FETCH ----------
  const fetchDepartments = async () => {
    try {
      const res = await fetch(`http://localhost:4000/department/list`, {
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
  console.log("all list data",list);
  
  useEffect(() => {
    if (auth.isAuthenticated) fetchDepartments();
  }, [auth.isAuthenticated]);

  // ---------- SUBMIT ----------
  const handleSubmit = async () => {
    const url = editId
      ? `http://localhost:4000/department/update/${editId}`
      : `http://localhost:4000/department/create`;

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
        toast.success(editId ? "Department Updated" : "Department Created");
        setForm({ departmentName: "", shortName: "", departmentNature: "" });
        setEditId(null);
        fetchDepartments();
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ---------- EDIT ----------
  const handleEdit = (row) => {
    setEditId(row.id);
    setForm({
      departmentName: row.departmentName,
      shortName: row.shortName,
      departmentNature: row.departmentNature
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ---------- DELETE ----------
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this department?")) return;

    try {
      const res = await fetch(
        `http://localhost:4000/department/delete/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: auth.token }
        }
      );

      if (res.ok) fetchDepartments();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="dept-wrapper">

      {/* ---------- FORM ---------- */}
      <div className="dept-form-card fade-in">

        <div className="row">
          <div className="field">
            <label>Department Name *</label>
            <input
              name="departmentName"
              value={form.departmentName}
              onChange={handleChange}
              placeholder="Department Name"
            />
          </div>

          <div className="">
            <label>Department Nature *</label>
            <select
              name="departmentNature"
              value={form.departmentNature}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option value="Kitchen">Kitchen</option>
              <option value="Service">Service</option>
              <option value="Admin">Admin</option>
              <option value="Store">Store</option>
              <option value="Others">Others</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label>Short Name *</label>
          <input
            name="shortName"
            value={form.shortName}
            onChange={handleChange}
            placeholder="Short Name"
          />
        </div>

        <button className="submit-btn" onClick={handleSubmit}>
          💾 {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* ---------- TABLE ---------- */}
      <div className="dept-table-card slide-up">
        <table>
          <thead>
            <tr>
              <th>Sn.</th>
              <th>Name</th>
              <th>Short Name</th>
              <th>Nature</th>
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
                  <td>{row.departmentName}</td>
                  <td>{row.shortName}</td>
                  <td>{row.departmentNature}</td>
                  <td className="actions">
                    <button className="edit" onClick={() => handleEdit(row)}>
                      ✏️ Edit
                    </button>
                    <button
                      className="delete"
                      onClick={() => handleDelete(row.id)}
                    >
                      🗑 Delete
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
