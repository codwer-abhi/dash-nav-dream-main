import React, { useEffect, useState } from "react";
import { useAuth } from "./authcontext";
import "../styles/LedgerRegister.css";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function LedgerRegister() {
  const { auth } = useAuth();
const [natureMap, setNatureMap] = useState({});

  const [form, setForm] = useState({
    accountName: "",
    userGroup: "",
    tdsCategory: "",
    debitPeriod: "",
    address: "",
    city: "",
    state: "",
    email: "",
    mobile: "",
    creditDays: "",
    panNo: "",
    gstin: "",
    region: "",
    openingBalance: "",
    isActive: true
  });

  const [list, setList] = useState([]);
  const [groupList, setGroupList] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  // ---------------- INPUT ----------------
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // ---------------- FETCH LEDGERS ----------------
  const fetchLedgers = async () => {
    try {
      const res = await fetch(`http://localhost:4000/ledger/list`, {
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

  // ---------------- FETCH GROUP ACCOUNTS ----------------
 const fetchGroups = async () => {
  try {
    const res = await fetch(`http://localhost:4000/group-account/list`, {
      headers: { Authorization: auth.token }
    });
    const data = await res.json();

    const groups = data.data || [];
    setGroupList(groups);

    // 🔥 groupName -> nature mapping
    const map = {};
    groups.forEach(g => {
      map[g.id] = g.nature;

    });
    setNatureMap(map);

  } catch (err) {
    console.log(err);
  }
};


  useEffect(() => {
    if (auth.isAuthenticated) {
      fetchLedgers();
      fetchGroups();
    }
  }, [auth.isAuthenticated]);

  // ---------------- SUBMIT ----------------
  const handleSubmit = async () => {
    const url = editId
      ? `http://localhost:4000/ledger/update/${editId}`
      : `http://localhost:4000/ledger/create`;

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
        toast.success(editId ? "Ledger Updated" : "Ledger Created");
        setForm({
          accountName: "",
          userGroup: "",
          tdsCategory: "",
          debitPeriod: "",
          address: "",
          city: "",
          state: "",
          email: "",
          mobile: "",
          creditDays: "",
          panNo: "",
          gstin: "",
          region: "",
          openingBalance: "",
          isActive: true
        });
        setEditId(null);
        fetchLedgers();
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- EDIT ----------------
const handleEdit = (row) => {
  setEditId(row.id);

  setForm({
    ...row,
    userGroup: row.userGroup?.id || ""
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
};


  // ---------------- DELETE ----------------
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this ledger?")) return;

    try {
      const res = await fetch(`http://localhost:4000/ledger/delete/${id}`, {
        method: "DELETE",
        headers: { Authorization: auth.token }
      });
      if (res.ok) fetchLedgers();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="ledger-wrapper">

      {/* ---------- FORM ---------- */}
      <div className="ledger-form fade-in">
        <h3>Ledger / Account Master</h3>

        <div className="grid">

          <div className="form-field">
            <label>Account Name *</label>
            <input name="accountName" value={form.accountName} onChange={handleChange} />
          </div>

          <div className="form-field">
            <label>User Group</label>
            <select name="userGroup" value={form.userGroup} onChange={handleChange}>
              <option value="">Select Group</option>
              {groupList.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.groupName}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>TDS Category</label>
            <input name="tdsCategory" value={form.tdsCategory} onChange={handleChange} />
          </div>

          <div className="form-field">
            <label>Contact Person</label>
            <input name="debitPeriod" value={form.debitPeriod} onChange={handleChange} />
          </div>

          <div className="form-field">
            <label>Address</label>
            <input name="address" value={form.address} onChange={handleChange} />
          </div>

          <div className="form-field">
            <label>City</label>
            <input name="city" value={form.city} onChange={handleChange} />
          </div>

          <div className="form-field">
            <label>State</label>
            <input name="state" value={form.state} onChange={handleChange} />
          </div>

          <div className="form-field">
            <label>Email</label>
            <input name="email" value={form.email} onChange={handleChange} />
          </div>

          <div className="form-field">
            <label>Mobile</label>
            <input name="mobile" value={form.mobile} onChange={handleChange} />
          </div>

          <div className="form-field">
            <label>Credit Days</label>
            <input name="creditDays" value={form.creditDays} onChange={handleChange} />
          </div>

          <div className="form-field">
            <label>PAN No</label>
            <input name="panNo" value={form.panNo} onChange={handleChange} />
          </div>

          <div className="form-field">
            <label>GSTIN</label>
            <input name="gstin" value={form.gstin} onChange={handleChange} />
          </div>

          <div className="form-field">
            <label>Region</label>
            <input name="region" value={form.region} onChange={handleChange} />
          </div>

          <div className="form-field">
            <label>Opening Balance</label>
            <input name="openingBalance" value={form.openingBalance} onChange={handleChange} />
          </div>

        </div>

        {/* STATUS */}
        <div className="status status-toggle">
          <label className="status-option">
            <input
              type="radio"
              checked={form.isActive}
              onChange={() => setForm({ ...form, isActive: true })}
            />
            <span>Active</span>
          </label>

          <label className="status-option">
            <input
              type="radio"
              checked={!form.isActive}
              onChange={() => setForm({ ...form, isActive: false })}
            />
            <span>Inactive</span>
          </label>
        </div>

        <button className="submit-btn" onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* ---------- TABLE ---------- */}
      <div className="ledger-table slide-up">
        <table>
          <thead>
            <tr>
  <th>Sn</th>
  <th>Name</th>
  <th>Nature</th>
  <th>Contact Person</th>
  <th>Address</th>
  <th>GSTIN</th>
  <th>Prop</th>
  <th>User</th>
  <th>Action</th>
</tr>

          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" align="center">Loading...</td>
              </tr>
            ) : (
              list.map((row, i) => (
                <tr key={row.id}>
                  <td>{i + 1}</td>
                  <td>{row.accountName}</td>
              <td>{row.userGroup?.nature || "Other"}</td>
<td>{row.debitPeriod}</td>
                  <td>{row.address}</td>
                  <td>{row.gstin}</td>
                  <td>{row.hotelCode}</td>
                  <td>{row.createdBy?.username || "Admin"}</td>
                  <td>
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
