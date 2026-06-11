import React, { useEffect, useState } from "react";
import "../styles/TaxMaster.css";
import { useAuth } from "./authcontext";
import toast from "react-hot-toast";
import API_URL from "../utils/apiUrl.jsx";
export default function TaxMaster() {
  const { auth } = useAuth();
const [ledgerList, setLedgerList] = useState([]);
const [sundryList, setSundryList] = useState([]);
  const [taxes, setTaxes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    taxName: "",
    accountName: "",
    sundryName: "",
    payableAccount: "",
    unregisteredAccount: "",
    isActive: true
  });

  // ---------- HANDLE INPUT ----------
  const handleChange = (e) => {
    const { name, value, type } = e.target;

    setFormData({
      ...formData,
      [name]: type === "radio" ? value === "true" : value
    });
  };

  // ---------- FETCH TAX LIST ----------
  const fetchTaxes = async () => {
    try {
      const res = await fetch(`${API_URL}/tax-master/list`, {
        headers: { Authorization: auth.token }
      });

      const data = await res.json();
      setTaxes(data.data || []);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  const fetchLedgers = async () => {
  try {
    const res = await fetch(`${API_URL}/ledger/list`, {
      headers: { Authorization: auth.token }
    });

    const data = await res.json();
    setLedgerList(data.data || []);
  } catch (err) {
    console.log(err);
  }
};

const fetchSundries = async () => {
  try {
    const res = await fetch(`${API_URL}/sundry/list`, {
      headers: { Authorization: auth.token }
    });

    const data = await res.json();
    setSundryList(data.data || []);
  } catch (err) {
    console.log(err);
  }
};
useEffect(() => {
  if (auth.isAuthenticated) {
    fetchTaxes();
    fetchLedgers();
    fetchSundries(); // ✅ SundryMaster data
  }
}, [auth.isAuthenticated]);

  // ---------- CREATE / UPDATE ----------
  const handleSubmit = async () => {
    if (!formData.taxName.trim()) {
      return toast.error("Tax Name is required");
    }

    const url = editId
      ? `${API_URL}/tax-master/update/${editId}`
      : `${API_URL}/tax-master/create`;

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
        toast.success(editId ? "Tax Updated" : "Tax Created");
        resetForm();
        fetchTaxes();
      } else {
        toast.error(data.message || "Operation failed");
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ---------- EDIT ----------
const startEdit = (row) => {
  setEditId(row._id);
  setFormData({
    taxName: row.taxName,
    accountName: row.accountName?._id || "",
    sundryName: row.sundryName?._id || "",
    payableAccount: row.payableAccount?._id || "",
    unregisteredAccount: row.unregisteredAccount?._id || "",
    isActive: row.isActive
  });
};


  // ---------- DELETE ----------
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this tax?")) return;

    try {
      const res = await fetch(
        `${API_URL}/tax-master/delete/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: auth.token }
        }
      );

      if (res.ok) {
        setTaxes((prev) => prev.filter((t) => t._id !== id));
      }
    } catch (err) {
      console.log(err);
    }
  };

  const resetForm = () => {
    setEditId(null);
    setFormData({
      taxName: "",
      accountName: "",
      sundryName: "",
      payableAccount: "",
      unregisteredAccount: "",
      isActive: true
    });
  };

  // ---------- FILTER ----------
const filtered = taxes.filter(
  (t) =>
    t.taxName &&
    t.taxName.toLowerCase().includes(search.toLowerCase())
);


  return (
    <div className="tax-wrapper">
      {/* FORM */}
      <div className="tax-form">
        <h3>Tax Master</h3>

      <div className="grid">
  <div className="form-field">
    <label>Tax Name</label>
    <input
      name="taxName"
      value={formData.taxName}
      onChange={handleChange}
    />
  </div>

  <div className="form-field">
    <label>Account Name</label>
  <select
  name="accountName"
  value={formData.accountName}
  onChange={handleChange}
>
  <option value="">Select Account</option>
  {ledgerList.map((l) => (
    <option key={l._id} value={l._id}>
      {l.accountName}
    </option>
  ))}
</select>

  </div>

  <div className="form-field">
    <label>Sundry Name</label>
   <select
  name="sundryName"
  value={formData.sundryName}
  onChange={handleChange}
>
  <option value="">Select Sundry</option>
  {sundryList.map((s) => (
    <option key={s._id} value={s._id}>
      {s.sundryName}
    </option>
  ))}
</select>

  </div>

 <div className="form-field">
  <label>Payable Account</label>
  <select
    name="payableAccount"
    value={formData.payableAccount}
    onChange={handleChange}
  >
    <option value="">Select Payable Account</option>
    {ledgerList.map((l) => (
      <option key={l._id} value={l._id}>
        {l.accountName}
      </option>
    ))}
  </select>
</div>


 <div className="form-field">
  <label>Unregistered Account</label>
  <select
    name="unregisteredAccount"
    value={formData.unregisteredAccount}
    onChange={handleChange}
  >
    <option value="">Select Unregistered Account</option>
    {ledgerList.map((l) => (
      <option key={l._id} value={l._id}>
        {l.accountName}
      </option>
    ))}
  </select>
</div>

</div>


        <div className="radio-row">
          <label>
            <input
              type="radio"
              name="isActive"
              value="true"
              checked={formData.isActive === true}
              onChange={handleChange}
            />
            Active
          </label>

          <label>
            <input
              type="radio"
              name="isActive"
              value="false"
              checked={formData.isActive === false}
              onChange={handleChange}
            />
            Inactive
          </label>
        </div>

        <button onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* TABLE */}
      <div className="tax-table">
        <div className="search">
          <input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <table>
          <thead>
            <tr>
              <th>Sn</th>
              <th>Name</th>
              <th>Account</th>
              <th>Sundry</th>
              <th>Defined</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7">Loading...</td>
              </tr>
            ) : filtered.length ? (
              filtered.map((row, i) => (
                <tr key={row._id}>
                  <td>{i + 1}</td>
                  <td>{row.taxName}</td>
<td>{row.accountName?.accountName || "—"}</td>
<td>{row.sundryName?.sundryName || "—"}</td>


                  <td>{row.defined || "System"}</td>
                  <td>
                    <button className="edit" onClick={() => startEdit(row)}>
                      Edit
                    </button>
                    <button
                      className="delete"
                      onClick={() => handleDelete(row._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7">No records found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
