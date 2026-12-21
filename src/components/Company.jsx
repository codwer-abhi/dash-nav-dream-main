// CompanyMaster.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "./authcontext"; // 🔐 auth context
import "../styles/Company.css";
import API_URL from "../utils/apiUrl.jsx"; // 🌐 API URL
const emptyOpeningRow = {
  refDate: "",
  narration: "",
  amount: "",
  crDr: ""
};

export default function CompanyMaster() {
  const { auth } = useAuth(); // 👉 token, hotelCode, user

  const [form, setForm] = useState({
    accountName: "",
    underGroup: "",
    companyType: "",
    allowCredit: "",
    mapCode: "",
    contactPerson: "",
    discountType: "",
    address: "",
    city: "",
    mobile: "",
    email: "",
    panNo: "",
    gstin: "",
    isActive: "Active",
    openingBalances: [{ ...emptyOpeningRow }]
  });

  const [list, setList] = useState([]);
  const [editId, setEditId] = useState(null);

  // ================= HEADERS =================
  const headers = {
    headers: {
      Authorization: `Bearer ${auth?.token}`
    }
  };

  // ================= HANDLERS =================
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleOpeningChange = (index, e) => {
    const { name, value } = e.target;
    const updated = [...form.openingBalances];
    updated[index][name] = value;
    setForm({ ...form, openingBalances: updated });
  };

  const addOpeningRow = () => {
    setForm({
      ...form,
      openingBalances: [...form.openingBalances, { ...emptyOpeningRow }]
    });
  };

  // ================= API CALLS =================

  const fetchCompanies = async () => {
    const res = await axios.get(`http://localhost:4000/company/list`, headers);
    setList(res.data.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (editId) {
      await axios.put(`http://localhost:4000/company/update/${editId}`, form, headers);
    } else {
      await axios.post(`http://localhost:4000/company/create`, form, headers);
    }

    resetForm();
    fetchCompanies();
  };

  const handleEdit = (item) => {
    setEditId(item.id);
    setForm(item);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this company?")) return;
    await axios.delete(`http://localhost:4000/company/delete/${id}`, headers);
    fetchCompanies();
  };

  const resetForm = () => {
    setEditId(null);
    setForm({
      accountName: "",
      underGroup: "",
      companyType: "",
      allowCredit: "",
      mapCode: "",
      contactPerson: "",
      discountType: "",
      address: "",
      city: "",
      mobile: "",
      email: "",
      panNo: "",
      gstin: "",
      isActive: "Active",
      openingBalances: [{ ...emptyOpeningRow }]
    });
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  return (
    <div className="company-wrapper">
      <h2 className="title">Company / Account Master</h2>

      <form onSubmit={handleSubmit}>
        <div className="grid">
          <div>
            <label>Account Name</label>
            <input name="accountName" value={form.accountName} onChange={handleChange} />
          </div>
          <div>
            <label>Under Group</label>
            <select name="underGroup" value={form.underGroup} onChange={handleChange}>
              <option value="">Select</option>
              <option>Sundry Debtors</option>
              <option>Sundry Creditors</option>
            </select>
          </div>

          <div>
            <label>Company Type</label>
            <select name="companyType" value={form.companyType} onChange={handleChange}>
              <option value="">Select</option>
              <option>Customer</option>
              <option>Supplier</option>
            </select>
          </div>
          <div>
            <label>Allow Credit</label>
            <select name="allowCredit" value={form.allowCredit} onChange={handleChange}>
              <option value="">Select</option>
              <option>Yes</option>
              <option>No</option>
            </select>
          </div>

          <div>
            <label>Map Code</label>
            <input name="mapCode" value={form.mapCode} onChange={handleChange} />
          </div>
          <div>
            <label>Contact Person</label>
            <input name="contactPerson" value={form.contactPerson} onChange={handleChange} />
          </div>

          <div>
            <label>Discount Type</label>
            <select name="discountType" value={form.discountType} onChange={handleChange}>
              <option value="">Select</option>
              <option>Flat</option>
              <option>Percentage</option>
            </select>
          </div>

          <div className="full">
            <label>Address</label>
            <input name="address" value={form.address} onChange={handleChange} />
          </div>

          <div>
            <label>City</label>
            <input name="city" value={form.city} onChange={handleChange} />
          </div>
          <div>
            <label>Mobile</label>
            <input name="mobile" value={form.mobile} onChange={handleChange} />
          </div>

          <div>
            <label>Email</label>
            <input name="email" value={form.email} onChange={handleChange} />
          </div>
          <div>
            <label>PAN No</label>
            <input name="panNo" value={form.panNo} onChange={handleChange} />
          </div>

          <div>
            <label>GSTIN</label>
            <input name="gstin" value={form.gstin} onChange={handleChange} />
          </div>

          <div className="radio">
            <label>Status</label>
            <div>
              <label><input type="radio" name="isActive" value="Active" checked={form.isActive === "Active"} onChange={handleChange} /> Active</label>
              <label><input type="radio" name="isActive" value="In Active" checked={form.isActive === "In Active"} onChange={handleChange} /> In Active</label>
            </div>
          </div>
        </div>

        <h4>Opening Balance</h4>
        <table className="opening-table">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Ref Date</th>
              <th>Narration</th>
              <th>Amount</th>
              <th>Cr/Dr</th>
            </tr>
          </thead>
          <tbody>
            {form.openingBalances.map((row, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td><input type="date" name="refDate" value={row.refDate} onChange={(e) => handleOpeningChange(i, e)} /></td>
                <td><input name="narration" value={row.narration} onChange={(e) => handleOpeningChange(i, e)} /></td>
                <td><input name="amount" value={row.amount} onChange={(e) => handleOpeningChange(i, e)} /></td>
                <td>
                  <select name="crDr" value={row.crDr} onChange={(e) => handleOpeningChange(i, e)}>
                    <option value="">Select</option>
                    <option value="Cr">Cr</option>
                    <option value="Dr">Dr</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button type="submit" className="submit-btn">
          {editId ? "Update" : "Submit"}
        </button>
      </form>

      {/* ================= LIST ================= */}
      <table className="opening-table">
        <thead>
          <tr>
            <th>S.No</th>
            <th>Name</th>
            <th>Nature</th>
            <th>Contact</th>
            <th>GSTIN</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {list.map((item, i) => (
            <tr key={item.id}>
              <td>{i + 1}</td>
              <td>{item.accountName}</td>
              <td>{item.companyType}</td>
              <td>{item.contactPerson}</td>
              <td>{item.gstin}</td>
              <td>
                <button onClick={() => handleEdit(item)}>Edit</button>
                <button onClick={() => handleDelete(item.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
