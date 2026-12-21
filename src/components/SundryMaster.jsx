import React, { useEffect, useState } from "react";
import "../styles/SundryMaster.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function SundryMaster() {
  const { auth } = useAuth();

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    sundryName: "",
    nature: "Addition",
    calcSign: "+"
  });

  // ---------------- FETCH LIST ----------------
  const fetchList = async () => {
    try {
      const res = await fetch(`http://localhost:4000/sundry/list`, {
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
    if (auth.isAuthenticated) fetchList();
  }, [auth.isAuthenticated]);

  // ---------------- FORM CHANGE ----------------
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ---------------- SUBMIT ----------------
  const handleSubmit = async () => {
    if (!formData.sundryName.trim()) {
      return toast.error("Please enter Sundry Name");
    }

    const url = editId
      ? `http://localhost:4000/sundry/update/${editId}`
      : `http://localhost:4000/sundry/create`;

    const method = editId ? "PUT" : "POST";

    try {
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
        setFormData({ sundryName: "", nature: "Addition", calcSign: "+" });
        setEditId(null);
        fetchList();
      } else {
        toast.error(data.message || "Something went wrong");
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- EDIT ----------------
  const startEdit = (row) => {
    setEditId(row.id);
    setFormData({
      sundryName: row.sundryName,
      nature: row.nature,
      calcSign: row.calcSign
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ---------------- DELETE ----------------
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this sundry?")) return;

    try {
      const res = await fetch(
        `http://localhost:4000/sundry/delete/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: auth.token }
        }
      );

      if (res.ok) fetchList();
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- UI ----------------
  return (
    <div className="sundry-wrapper fade-in">

      {/* FORM */}
      <div className="sundry-form">
        <div className="form-group">
          <label>Sundry Name</label>
          <input
            type="text"
            name="sundryName"
            value={formData.sundryName}
            onChange={handleChange}
            placeholder="Enter sundry name"
          />
        </div>

        <div className="form-group">
          <label>Nature</label>
          <select name="nature" value={formData.nature} onChange={handleChange}>
            <option>Addition</option>
            <option>Advance</option>
            <option>Amount</option>
            <option>CGST</option>
            <option>Deduction</option>
            <option>Discount</option>
            <option>IGST</option>
            <option>Net Amount</option>
            <option>Redemption</option>
            <option>Round Off</option>
            <option>Sale Tax</option>
            <option>Service Charge</option>
            <option>SGST</option>
          </select>
        </div>

        <div className="form-group">
          <label>Calc Sign</label>
          <select name="calcSign" value={formData.calcSign} onChange={handleChange}>
            <option value="+">+</option>
            <option value="-">-</option>
          </select>
        </div>

        <button className="submit-btn" onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* TABLE */}
      <div className="sundry-table">
        <table>
          <thead>
            <tr>
              <th>Sn.</th>
              <th>Name</th>
              <th>Nature</th>
              <th>Calc Sign</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5">Loading...</td>
              </tr>
            ) : list.length ? (
              list.map((row, i) => (
                <tr key={row.id} className="row-animate">
                  <td>{i + 1}</td>
                  <td>{row.sundryName}</td>
                  <td>{row.nature}</td>
                  <td>{row.calcSign}</td>
                  <td>
                    <button className="edit" onClick={() => startEdit(row)}>Edit</button>
                    <button className="delete" onClick={() => handleDelete(row.id)}>Delete</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5">No records found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
