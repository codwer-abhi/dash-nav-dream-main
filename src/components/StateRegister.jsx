import React, { useEffect, useState } from "react";
import { useAuth } from "./authcontext";
import "../styles/StateRegister.css";
import toast from "react-hot-toast";
import API_URL from "../utils/apiUrl.jsx";
export default function StateRegister() {
  const { auth } = useAuth();

  const [form, setForm] = useState({
    stateName: "",
    stateCode: "",
    countryId: "",
  });

  const [states, setStates] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);

  /* ---------------- INPUT ---------------- */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /* ---------------- FETCH COUNTRIES ---------------- */
  const fetchCountries = async () => {
    const res = await fetch(`http://localhost:4000/country`, {
      headers: { Authorization: auth.token },
    });
    const data = await res.json();
    setCountries(data.data || []);
  };

  /* ---------------- FETCH STATES ---------------- */
  const fetchStates = async () => {
    try {
      const res = await fetch(`http://localhost:4000/state`, {
        headers: { Authorization: auth.token },
      });
      const data = await res.json();
      setStates(data.data || []);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (auth.isAuthenticated) {
      fetchCountries();
      fetchStates();
    }
  }, [auth.isAuthenticated]);

  /* ---------------- SUBMIT ---------------- */
const handleSubmit = async () => {
  if (!form.stateName || !form.stateCode || !form.countryId) {
    toast.error("Please fill all required fields");
    return;
  }

  const payload = {
    ...form,
    stateName: form.stateName.trim(),
    stateCode: form.stateCode.trim()
  };

  const url = editId
    ? `http://localhost:4000/state/${editId}`
    : `http://localhost:4000/state`;

  const method = editId ? "PUT" : "POST";

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: auth.token,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok) {
    toast.error(data.message || "Operation failed");
    return;
  }

  toast.success(editId ? "State Updated" : "State Created");
  setForm({ stateName: "", stateCode: "", countryId: "" });
  setEditId(null);
  fetchStates();
};

  /* ---------------- EDIT ---------------- */
  const handleEdit = (row) => {
    setEditId(row.id);
    setForm({
      stateName: row.stateName,
      stateCode: row.stateCode,
      countryId: row.countryId?.id,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ---------------- DELETE ---------------- */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this state?")) return;

    const res = await fetch(`http://localhost:4000/state/${id}`, {
      method: "DELETE",
      headers: { Authorization: auth.token },
    });

    if (res.ok) fetchStates();
  };

  return (
    <div className="state-wrapper fade-in">

      {/* -------- FORM -------- */}
      <div className="state-form-card slide-down">
        <div className="field">
          <label>State Name</label>
          <input
            name="stateName"
            value={form.stateName}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label>State Code</label>
        <input
  name="stateCode"
  value={form.stateCode}
  onChange={(e) =>
    setForm({ ...form, stateCode: e.target.value.toUpperCase() })
  }
/>

        </div>

        <div className="field">
          <label>Country *</label>
          <select
            name="countryId"
            value={form.countryId}
            onChange={handleChange}
          >
            <option value="">Select Country</option>
            {countries.map((c) => (
              <option key={c.id} value={c.id}>
                {c.countryName}
              </option>
            ))}
          </select>
        </div>

        <button className="submit-btn" onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* -------- TABLE -------- */}
      <div className="state-table-card slide-up">
        <table>
          <thead>
            <tr>
              <th>Sn.</th>
              <th>Name</th>
              <th>Country</th>
              <th>State Code</th>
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
              states.map((row, i) => (
                <tr key={row.id}>
                  <td>{i + 1}</td>
                  <td>{row.stateName}</td>
                  <td>{row.countryId?.countryName}</td>
                  <td>{row.stateCode}</td>
                  <td>{row.hotelCode}</td>
                  <td>{row.createdBy?.username || "Admin"}</td>
                  <td className="actions">
                    <button className="edit" onClick={() => handleEdit(row)}>Edit</button>
                    <button className="delete" onClick={() => handleDelete(row.id)}>Delete</button>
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
