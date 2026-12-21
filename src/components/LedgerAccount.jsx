import React, { useEffect, useState } from "react";
import "../styles/LedgerAccount.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
export default function LedgerAccount() {
  const { auth } = useAuth();

  const [formData, setFormData] = useState({
    accountName: "",
    underGroup: "",
    nature: "Others",
    contactPerson: "",
    address: "",
    city: "",
    state: "",
    pinCode: "",
    mobile: "",
    email: "",
    gstNo: "",
    panNo: "",
    openingBalance: "",
    openingType: "Dr",
    isActive: true
  });

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [groupList, setGroupList] = useState([]);

  // ---------------- INPUT ----------------
 const handleChange = (e) => {
  const { name, value, type, checked } = e.target;

  if (name === "underGroup") {
    const selectedGroup = groupList.find(
      (g) => g._id === value
    );

    setFormData((prev) => ({
      ...prev,
      underGroup: value,
      nature: selectedGroup ? selectedGroup.nature : "Others"
    }));
  } else {
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  }
};

  // ---------------- FETCH ----------------
  const fetchLedgers = async () => {
    try {
      const res = await fetch(`http://localhost:4000/ledger-account/list`, {
        headers: { Authorization: auth.token }
      });
      const data = await res.json();
      setList(data.data || []);
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };
const fetchGroups = async () => {
  try {
    const res = await fetch(`http://localhost:4000/group-account/list`, {
      headers: {
        Authorization: auth.token
      }
    });
    const data = await res.json();
    setGroupList(data.data || []);
  } catch (err) {
    console.log("Group fetch error", err);
  }
};

 useEffect(() => {
  if (auth.isAuthenticated) {
    fetchLedgers();
    fetchGroups();   // 👈 ADD THIS
  }
}, [auth.isAuthenticated]);

  // ---------------- SUBMIT ----------------
  const handleSubmit = async () => {
    const url = editId
      ? `http://localhost:4000/ledger-account/update/${editId}`
      : `http://localhost:4000/ledger-account/create`;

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

      if (res.ok) {
        resetForm();
        fetchLedgers();
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- EDIT ----------------
  const startEdit = (row) => {
    setEditId(row._id);
    setFormData({
      ...row,
      openingBalance: row.openingBalance || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ---------------- DELETE ----------------
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this account?")) return;
    await fetch(`http://localhost:4000/ledger-account/delete/${id}`, {
      method: "DELETE",
      headers: { Authorization: auth.token }
    });
    fetchLedgers();
  };

  const resetForm = () => {
    setEditId(null);
    setFormData({
      accountName: "",
      underGroup: "",
      nature: "Others",
      contactPerson: "",
      address: "",
      city: "",
      state: "",
      pinCode: "",
      mobile: "",
      email: "",
      gstNo: "",
      panNo: "",
      openingBalance: "",
      openingType: "Dr",
      isActive: true
    });
  };

  const filtered = list.filter((i) =>
    i.accountName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="ledger-wrapper fade-in">
      {/* FORM */}
      <div className="ledger-card">
        <h3>Ledger Account</h3>

        <div className="ledger-grid">
          <input name="accountName" placeholder="Account Name" value={formData.accountName} onChange={handleChange} />
<select
  name="underGroup"
  value={formData.underGroup}
  onChange={handleChange}
>
  <option value="">Select Under Group</option>
  {groupList.map((grp) => (
    <option key={grp._id} value={grp._id}>
      {grp.groupName}
    </option>
  ))}
</select>


<input
  name="nature"
  value={formData.nature}
  readOnly
  className="readonly-input"
  placeholder="Nature (Auto from Group)"
/>


          <input name="contactPerson" placeholder="Contact Person" value={formData.contactPerson} onChange={handleChange} />
          <input name="mobile" placeholder="Mobile" value={formData.mobile} onChange={handleChange} />
          <input name="email" placeholder="Email" value={formData.email} onChange={handleChange} />
          <input name="address" placeholder="Address" value={formData.address} onChange={handleChange} />
          <input name="city" placeholder="City" value={formData.city} onChange={handleChange} />
          <input name="state" placeholder="State" value={formData.state} onChange={handleChange} />
          <input name="gstNo" placeholder="GST No" value={formData.gstNo} onChange={handleChange} />
          <input name="panNo" placeholder="PAN No" value={formData.panNo} onChange={handleChange} />

          <div className="balance-box">
            <input
              type="number"
              name="openingBalance"
              placeholder="Opening Balance"
              value={formData.openingBalance}
              onChange={handleChange}
            />
            <select name="openingType" value={formData.openingType} onChange={handleChange}>
              <option>Dr</option>
              <option>Cr</option>
            </select>
          </div>

          <label className="active-box">
            <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} />
            Active
          </label>
        </div>

        <button className="ledger-btn" onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* SEARCH */}
      <div className="ledger-search">
        <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {/* TABLE */}
      <table className="ledger-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Nature</th>
            <th>Contact</th>
            <th>GST</th>
            <th>Opening</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan="6">Loading...</td></tr>
          ) : filtered.map((row) => (
            <tr key={row._id}>
              <td>{row.accountName}</td>
              <td>{row.nature}</td>
              <td>{row.mobile}</td>
              <td>{row.gstNo}</td>
              <td>{row.openingBalance} {row.openingType}</td>
              <td>
                <button className="edit" onClick={() => startEdit(row)}>Edit</button>
                <button className="delete" onClick={() => handleDelete(row._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
