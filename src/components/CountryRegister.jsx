import React, { useEffect, useState } from "react";
import { useAuth } from "./authcontext";
import "../styles/CountryRegister.css";
import API_URL from "../utils/apiUrl.jsx";
export default function CountryRegister() {
  const { auth } = useAuth();

  const [form, setForm] = useState({
    countryName: "",
    countryCode: "",
    nationality: "",
  });

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);

  // ---------------- HANDLE INPUT ----------------
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ---------------- FETCH LIST ----------------
  const fetchCountries = async () => {
    try {
      const res = await fetch(`${API_URL}/country`, {
        headers: { Authorization: auth.token },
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
    if (auth.isAuthenticated) fetchCountries();
  }, [auth.isAuthenticated]);

  // ---------------- SUBMIT ----------------
  const handleSubmit = async () => {
    const url = editId
      ? `${API_URL}/country/${editId}`
      : `${API_URL}/country`;

    const method = editId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: auth.token,
        },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        alert(editId ? "Updated Successfully" : "Saved Successfully");
        setForm({ countryName: "", countryCode: "", nationality: "" });
        setEditId(null);
        fetchCountries();
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- EDIT ----------------
  const handleEdit = (row) => {
    setEditId(row._id);
    setForm({
      countryName: row.countryName,
      countryCode: row.countryCode,
      nationality: row.nationality,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ---------------- DELETE ----------------
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this country?")) return;

    try {
      const res = await fetch(`${API_URL}/country/${id}`, {
        method: "DELETE",
        headers: { Authorization: auth.token },
      });

      if (res.ok) fetchCountries();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="country-wrapper">

      {/* ---------- FORM ---------- */}
      <div className="country-form-card fade-in">
        <div className="field">
          <label>Country Name</label>
          <input
            name="countryName"
            value={form.countryName}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label>Country Code</label>
          <input
            name="countryCode"
            value={form.countryCode}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label>Nationality</label>
          <input
            name="nationality"
            value={form.nationality}
            onChange={handleChange}
          />
        </div>

        <button className="submit-btn" onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* ---------- TABLE ---------- */}
      <div className="country-table-card slide-up">
        <table>
          <thead>
            <tr>
              <th>Sn.</th>
              <th>Name</th>
              <th>Country Code</th>
              <th>Nationality</th>
              <th>Prop Id</th>
              <th>Username</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" align="center">Loading...</td>
              </tr>
            ) : (
              list.map((row, i) => (
                <tr key={row._id}>
                  <td>{i + 1}</td>
                  <td>{row.countryName}</td>
                  <td>{row.countryCode}</td>
                  <td>{row.nationality}</td>
                  <td>{row.hotelCode}</td>
                  <td>{row.createdBy?.username || "Admin"}</td>
                  <td className="actions">
                    <button className="edit" onClick={() => handleEdit(row)}>Edit</button>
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
