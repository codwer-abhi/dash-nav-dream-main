import React, { useEffect, useState } from "react";
import "../styles/MenuCategory.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function MenuCategory() {
  const { auth } = useAuth(); // 🔐 token from context
console.log(auth.token);

  const [loading, setLoading] = useState(true);
  const [list, setList] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
const [outlets, setOutlets] = useState([]);

  const [formData, setFormData] = useState({
    outletId: "",
    categoryName: "",
    categoryType: "CATEGORY",
    departType: "",
    accountId: "",
    taxStructureId: ""
  });

  /* ================= HANDLE CHANGE ================= */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /* ================= FETCH LIST ================= */
  const fetchList = async () => {
    try {
      const res = await fetch(`${API_URL}/menu-category`, {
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

 
const fetchOutlets = async () => {
  try {
    const res = await fetch(`${API_URL}/outlet`, {
      headers: { Authorization: auth.token }
    });
    const data = await res.json();
    setOutlets(data.data || []);
  } catch (err) {
    console.log(err);
  }
};
useEffect(() => {
  if (auth.isAuthenticated) {
    fetchList();
    fetchOutlets();
  }
}, [auth.isAuthenticated]);

  /* ================= CREATE ================= */
  const handleSubmit = async () => {
  if (!formData.categoryName) return toast.error("Category name required");

  const payload = {
    ...formData,
    hotelId: auth.user._id,
    hotelCode: auth.user.hotelCode
  };

  try {
    const res = await fetch(`${API_URL}/menu-category/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: auth.token
      },
      body: JSON.stringify(payload)
    });
   
    const data = await res.json();

    if (res.ok) {
      toast.success("Category created");
      resetForm();
      fetchList();
    } else {
      toast.error(data.message);
    }
  } catch (err) {
    console.log(err);
  }
};
  /* ================= EDIT ================= */
  const startEdit = (row) => {
    setEditMode(true);
    setEditId(row._id);
    setFormData({
      outletId: row.outletId?._id,
      categoryName: row.categoryName,
      categoryType: row.categoryType,
      departType: row.departType,
      accountId: row.accountId?._id,
      taxStructureId: row.taxStructureId?._id
    });
  };

  /* ================= UPDATE ================= */
  const handleUpdate = async () => {
    try {
      const res = await fetch(
        `${API_URL}/menu-category/update/${editId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: auth.token
          },
          body: JSON.stringify(formData)
        }
      );

      if (res.ok) {
        toast.success("Updated successfully");
        resetForm();
        fetchList();
      }
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this category?")) return;

    try {
      const res = await fetch(
        `${API_URL}/menu-category/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: auth.token }
        }
      );

      if (res.ok) {
        setList((prev) => prev.filter((i) => i._id !== id));
      }
    } catch (err) {
      console.log(err);
    }
  };

  const resetForm = () => {
    setEditMode(false);
    setEditId(null);
    setFormData({
      outletId: "",
      categoryName: "",
      categoryType: "CATEGORY",
      departType: "",
      accountId: "",
      taxStructureId: ""
    });
  };
const accountList = [
  { _id: "BANQUET_FOOD_SALE", accountName: "BANQUET FOOD SALE" },
  { _id: "LAUNDRY_SALE", accountName: "Laundry Sale" },
  { _id: "LIQUER_SALE", accountName: "LIQUER SALE" },
  { _id: "ROOM_CHARGE", accountName: "ROOM CHARGE" },
  { _id: "RS_BEVERAGE", accountName: "RS-BEVERAGE" },
  { _id: "RS_CONFECTIONARY", accountName: "RS-CONFECTIONARY" },
  { _id: "RS_FOOD", accountName: "RS-FOOD" },
  { _id: "RS_MISC", accountName: "RS-MISC" },
  { _id: "RS_TOBACCO", accountName: "RS-TOBACCO" }
];
const taxStructureList = [
  { _id: "TAXES_MISC", taxName: "TAXES MISC." },
  { _id: "TAXES_TOBACCO", taxName: "TAXES TOBACCO" },
  { _id: "TAXES_BEVERAGE", taxName: "TAXES BEVERAGE" },
  { _id: "TAXES_FOOD", taxName: "Taxes Food" },
  { _id: "EXTRA_BED_TAX", taxName: "EXTRA BED TAX" },
  { _id: "LAUNDRY_TAX", taxName: "LAUNDRY TAX" },
  { _id: "PUR_GST_5", taxName: "PUR GST 5%" },
  { _id: "PUR_GST_28", taxName: "PUR GST 28%" },
  { _id: "TAXES_FOOD_18", taxName: "Taxes Food 18" },
  { _id: "MEAL_PLAN_TAX", taxName: "MEAL PLAN TAX" },
  { _id: "ROOM_TAX", taxName: "ROOM TAX" },
  { _id: "TAXES_CONFECTIONARY", taxName: "TAXES CONFECTIONARY" },
  { _id: "NO_TAXES", taxName: "NO TAXES" }
];

  /* ================= UI ================= */
  return (
    <div className="mc-wrapper">

      {/* ================= FORM ================= */}
      <div className="mc-form">
        <div className="grid">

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
            <label>Category Name</label>
            <input
              type="text"
              name="categoryName"
              value={formData.categoryName}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label>Category / Charge</label>
            <select name="categoryType" value={formData.categoryType} onChange={handleChange}>
              <option value="CATEGORY">Category</option>
              <option value="CHARGE">Charge</option>
            </select>
          </div>

<div className="field">
  <label>Type</label>
  <select
    name="departType"
    value={formData.departType}
    onChange={handleChange}
  >
    <option value="">Select</option>
    <option value="TOBACCO">Tobacco</option>
    <option value="FOOD">Food</option>
    <option value="BEVERAGE">Beverage</option>
    <option value="LIQUOR">Liquor</option>
    <option value="CONFECTIONARY">Confectionary</option>
    <option value="MISCELLANEOUS">Miscellaneous</option>
  </select>
</div>

<div className="field">
  <label>Post In Account</label>
  <select
    name="accountId"
    value={formData.accountId}
    onChange={handleChange}
  >
    <option value="">Select</option>
    {accountList.map((acc) => (
      <option key={acc._id} value={acc._id}>
        {acc.accountName}
      </option>
    ))}
  </select>
</div>


<div className="field">
  <label>Tax Structure</label>
  <select
    name="taxStructureId"
    value={formData.taxStructureId}
    onChange={handleChange}
  >
    <option value="">Select</option>
    {taxStructureList.map((tax) => (
      <option key={tax._id} value={tax._id}>
        {tax.taxName}
      </option>
    ))}
  </select>
</div>
 
        </div>

        <button className="submit-btn" onClick={editMode ? handleUpdate : handleSubmit}>
          {editMode ? "Update" : "Submit"}
        </button>
      </div>

      {/* ================= TABLE ================= */}
      <div className="mc-table">
        <table>
          <thead>
            <tr>
              <th>Sn.</th>
              <th>Name</th>
              <th>Depart</th>
              <th>Tax Stru</th>
              <th>Account Name</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr><td colSpan="6">Loading...</td></tr>
            ) : (
              list.map((row, i) => (
                <tr key={row._id}>
                  <td>{i + 1}</td>
                  <td>{row.categoryName}</td>
                  <td>{row.departType}</td>
                  <td>{row.taxStructureId?.taxName || "-"}</td>
                  <td>{row.accountId?.accountName || "-"}</td>
                  <td>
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
