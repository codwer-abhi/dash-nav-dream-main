import React, { useEffect, useState } from "react";
import "../styles/MenuItem.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function MenuItem() {
  const { auth } = useAuth(); // ✅ token from context

  /* ================= STATES ================= */
  const [list, setList] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    outletId: "",
    itemGroup: "",
    name: "",
    code: "",
    hsnCode: "",
    barCode: "",
    unit: "",
    category: "",
    rate: "",
    discountApplicable: "Yes",
    rateEditable: "No",
    rateInclTax: "No",
    serviceCharge: "No",
    kitchen: "MAIN KITCHEN",
    dishType: "Veg",
    favourite: "No",
    type: "Other",
    active: "Yes",
    applyDate: ""
  });

  /* ================= HANDLERS ================= */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /* ================= FETCH LIST ================= */
  const fetchMenuItems = async () => {
    try {
      const res = await fetch(`${API_URL}/menu-item`, {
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
    if (auth.isAuthenticated) fetchMenuItems();
  }, [auth.isAuthenticated]);

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    const url = editId
      ? `${API_URL}/menu-item/${editId}`
      : `${API_URL}/menu-item`;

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
        setEditId(null);
        setFormData({
          outletId: "",
          itemGroup: "",
          name: "",
          code: "",
          hsnCode: "",
          barCode: "",
          unit: "",
          category: "",
          rate: "",
          discountApplicable: "Yes",
          rateEditable: "No",
          rateInclTax: "No",
          serviceCharge: "No",
          kitchen: "MAIN KITCHEN",
          dishType: "Veg",
          favourite: "No",
          type: "Other",
          active: "Yes",
          applyDate: ""
        });
        fetchMenuItems();
      } else {
        toast.error(data.message || "Failed");
      }
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item?")) return;

    await fetch(`${API_URL}/menu-item/${id}`, {
      method: "DELETE",
      headers: { Authorization: auth.token }
    });

    fetchMenuItems();
  };

  /* ================= EDIT ================= */
  const startEdit = (row) => {
    setEditId(row._id);
    setFormData({
      ...row,
      active: row.active ? "Yes" : "No"
    });
  };

  const filtered = list.filter((i) =>
    i.name?.toLowerCase().includes(search.toLowerCase())
  );

  /* ================= UI ================= */
  return (
    <div className="menu-wrapper">
      {/* ================= FORM ================= */}
      <div className="menu-form">
        <div className="grid">
          <div>
            <label>Restaurant</label>
            <input name="outletId" value={formData.outletId} onChange={handleChange} />
          </div>

          <div>
            <label>Item Group</label>
            <input name="itemGroup" value={formData.itemGroup} onChange={handleChange} />
          </div>

          <div>
            <label>Name</label>
            <input name="name" value={formData.name} onChange={handleChange} />
          </div>

          <div>
            <label>Code</label>
            <input name="code" value={formData.code} onChange={handleChange} />
          </div>

          <div>
            <label>HSN Code</label>
            <input name="hsnCode" value={formData.hsnCode} onChange={handleChange} />
          </div>

          <div>
            <label>Bar Code</label>
            <input name="barCode" value={formData.barCode} onChange={handleChange} />
          </div>

          <div>
            <label>Unit</label>
            <input name="unit" value={formData.unit} onChange={handleChange} />
          </div>

          <div>
            <label>Category</label>
            <input name="category" value={formData.category} onChange={handleChange} />
          </div>

          <div>
            <label>Sale Rate</label>
            <input name="rate" value={formData.rate} onChange={handleChange} />
          </div>
        </div>

        <button className="submit-btn" onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* ================= TABLE ================= */}
      <div className="menu-table">
        <div className="table-top">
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
              <th>Unit</th>
              <th>Group</th>
              <th>Category</th>
              <th>Rate</th>
              <th>Active</th>
              <th>Kitchen</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr><td colSpan="9">Loading...</td></tr>
            ) : (
              filtered.map((row, i) => (
                <tr key={row._id}>
                  <td>{i + 1}</td>
                  <td>{row.name}</td>
                  <td>{row.unit}</td>
                  <td>{row.itemGroup}</td>
                  <td>{row.category}</td>
                  <td>{row.rate}</td>
                  <td>{row.active ? "Yes" : "No"}</td>
                  <td>{row.kitchen}</td>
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
