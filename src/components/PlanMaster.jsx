import React, { useState, useEffect } from "react";
import "../styles/PlanMaster.css";
import { useAuth } from "./authcontext";
import toast from "react-hot-toast";
import API_URL from "../utils/apiUrl.jsx";
export default function PlanMaster() {
  const { auth } = useAuth(); // token access
  console.log("TOKEN:", auth.token);
 const [categoryList, setCategoryList] = useState([]);
  const [search, setSearch] = useState("");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  // ---------------- FORM DATA ----------------
  // --- Add inside formData ---
const [formData, setFormData] = useState({
  planName: "",
  planAmount: "0.00",
  tariff: "",
  discountApplicable: "",
  roomCategory: "",
  taxIncluded: "",
  taxStructure: "",
  active: "Yes",
  adult: "",
  desc1: "",
  child: "",
  desc2: "",
  mapCode: "",
  netAmount: "",     // NEW
  totalAmount: "",   // NEW
});


  // ---------------- HANDLE INPUT ----------------
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ---------------- FETCH LIST ----------------
  const fetchList = async () => {
    try {
      const res = await fetch(`${API_URL}/plan-master/list`, {
        headers: { Authorization: auth.token },
      });

      const data = await res.json();
      console.log("Plan List:", data);

      setList(data.data || []);
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (auth.isAuthenticated) fetchList();
  }, [auth.isAuthenticated]);

  // ---------------- CREATE ----------------
  const handleSubmit = async () => {
    if (!formData.planName.trim()) return toast.error("Enter Plan Name");

    const payload = {
      ...formData,
      active: formData.active === "Yes",
    };

    try {
      const res = await fetch(`${API_URL}/plan-master/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: auth.token,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Plan Created Successfully!");
        setFormData({
  planName: "",
  planAmount: "",
  tariff: "",
  discountApplicable: "",
  roomCategory: "",
  taxIncluded: "",
  taxStructure: "",
  active: "Yes",
  adult: "",
  desc1: "",
  child: "",
  desc2: "",
  mapCode: "",
  netAmount: "",      // NEW
  totalAmount: "",    // NEW
});

        fetchList();
      } else {
        toast.error(data.message || "Error creating plan");
      }
    } catch (error) {
      console.log(error);
    }
  };

  // ---------------- DELETE ----------------
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure to delete?")) return;

    try {
      await fetch(`${API_URL}/plan-master/delete/${id}`, {
        method: "DELETE",
        headers: { Authorization: auth.token },
      });

      setList((prev) => prev.filter((x) => x._id !== id));
    } catch (error) {
      console.log(error);
    }
  };

  // ---------------- EDIT MODE ----------------
  const startEdit = (row) => {
    setEditMode(true);
    setEditId(row._id);

    setFormData({
  planName: row.planName,
  planAmount: row.planAmount,
  tariff: row.tariff,
  discountApplicable: row.discountApplicable,
  roomCategory: row.roomCategory,
  taxIncluded: row.taxIncluded,
  taxStructure: row.taxStructure,
  active: row.active ? "Yes" : "No",
  adult: row.adult,
  desc1: row.desc1,
  child: row.child,
  desc2: row.desc2,
  mapCode: row.mapCode,
  netAmount: row.netAmount,        // NEW
  totalAmount: row.totalAmount,    // NEW
});
  };
  // ---------------- UPDATE ----------------
  const handleUpdate = async () => {
    const payload = {
      ...formData,
      active: formData.active === "Yes",
    };

    try {
      const res = await fetch(
        `${API_URL}/plan-master/update/${editId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: auth.token,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();

      if (res.ok) {
        toast.success("Updated Successfully");
        setEditMode(false);
        setEditId(null);

        setFormData({
          planName: "",
          planAmount: "",
          tariff: "",
          discountApplicable: "",
          roomCategory: "",
          taxIncluded: "",
          taxStructure: "",
          active: "Yes",
          adult: "",
          desc1: "",
          child: "",
          desc2: "",
          mapCode: "",
        });

        fetchList();
      } else {
        toast.error(data.message || "Update failed");
      }
    } catch (error) {
      console.log(error);
    }
  };

  // ---------------- SEARCH FILTER ----------------
  const filtered = list.filter((row) =>
    Object.values(row).some((val) =>
      String(val || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  );
    // ---------------- FETCH CATEGORY ----------------
 const fetchCategories = async () => {
  const res = await fetch(`${API_URL}/room-category-data/room-category`, {
    headers: { Authorization: auth.token },
  });

  const data = await res.json();
  console.log("CATEGORY API DATA:", data);

  // Set array correctly
  setCategoryList(data.data || []);

};
useEffect(() => {
  const amount = Number(formData.planAmount) || 0;

  setFormData((prev) => ({
    ...prev,
    totalAmount: amount.toFixed(2),
    netAmount: amount.toFixed(2), // abhi same rakhenge
  }));
}, [formData.planAmount]);

 useEffect(() => {
    if (auth.isAuthenticated) {
      fetchCategories();
    }
  }, [auth.isAuthenticated]);
  return (
    <div className="pm-wrapper">
      {/* FORM CARD */}
      <div className="pm-card">
        <div className="pm-grid">
          <div className="pm-field">
            <label>Plan Name</label>
            <input type="text" name="planName" value={formData.planName} onChange={handleChange} />
          </div>

          <div className="pm-field">
            <label>Plan Amount</label>
            <input type="text" name="planAmount" value={formData.planAmount} onChange={handleChange} />
          </div>

          <div className="pm-field">
            <label>Tariff</label>
            <input type="text" name="tariff" value={formData.tariff} onChange={handleChange} />
          </div>

          <div className="pm-field">
            <label>Discount Applicable</label>
            <select name="discountApplicable" value={formData.discountApplicable} onChange={handleChange}>
              <option value="">Select</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          <div className="pm-field">
            <label>Room Category</label>
            <select name="roomCategory" value={formData.roomCategory} onChange={handleChange}>
  <option value="">Select</option>

  {categoryList.map((c) => (
    <option key={c._id} value={c.roomType}>
      {c.roomType}   {/* <-- THIS IS WHAT YOU WANT */}
    </option>
  ))}

</select>
          </div>

          <div className="pm-field">
            <label>Room Tax Include</label>
            <select name="taxIncluded" value={formData.taxIncluded} onChange={handleChange}>
              <option value="">Select</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          <div className="pm-field">
            <label>Tax Structure</label>
            <input type="text" name="taxStructure" value={formData.taxStructure} onChange={handleChange} />
          </div>

          <div className="pm-field">
            <label>Active Y/N</label>
            <select name="active" value={formData.active} onChange={handleChange}>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          <div className="pm-field">
            <label>Adult</label>
            <input type="text" name="adult" value={formData.adult} onChange={handleChange} />
          </div>

          <div className="pm-field">
            <label>Desc 1</label>
            <input type="text" name="desc1" value={formData.desc1} onChange={handleChange} />
          </div>

          <div className="pm-field">
            <label>Child</label>
            <input type="text" name="child" value={formData.child} onChange={handleChange} />
          </div>

          <div className="pm-field">
            <label>Desc 2</label>
            <input type="text" name="desc2" value={formData.desc2} onChange={handleChange} />
          </div>

          <div className="pm-field full">
            <label>Map Code</label>
            <input type="text" name="mapCode" value={formData.mapCode} onChange={handleChange} />
          </div>
        </div>
        <div className="pm-field">
  <label>Net Amount</label>
 <input
  type="text"
  name="netAmount"
  value={formData.netAmount}
  readOnly
/>

</div>

<div className="pm-field">
  <label>Total Amount</label>
<input
  type="text"
  name="totalAmount"
  value={formData.totalAmount}
  readOnly
/>
</div>


        <button className="pm-submit" onClick={editMode ? handleUpdate : handleSubmit}>
          {editMode ? "Update" : "Submit"}
        </button>
      </div>

      {/* SEARCH */}
      <div className="pm-search">
        <label>Search:</label>
        <input value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {/* TABLE */}
      <table className="pm-table">
        <thead>
          <tr>
            <th>Sn.</th>
            <th>Plan Code</th>
            <th>Map Code</th>
            <th>Name</th>
            <th>Category</th>
            <th>Adult</th>
            <th>Package</th>
            <th>Child</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr><td colSpan="10" style={{ textAlign: "center" }}>Loading...</td></tr>
          ) : filtered.length > 0 ? (
            filtered.map((row, index) => (
              <tr key={row._id}>
                <td>{index + 1}</td>
                <td>{row.planCode}</td>
                <td>{row.mapCode}</td>
                <td>{row.planName}</td>
                <td>{row.roomCategory}</td>
                <td>{row.adult}</td>
                <td>{row.planAmount}</td>
                <td>{row.child}</td>

                <td>
                  <button className="pm-edit" onClick={() => startEdit(row)}>Edit</button>
                  <button className="pm-delete" onClick={() => handleDelete(row._id)}>Delete</button>
                </td>
              </tr>
            ))
          ) : (
            <tr><td colSpan="10" style={{ textAlign: "center" }}>No record found</td></tr>
          )}
        </tbody>
      </table>

      <div className="pm-pagination">
        Showing {filtered.length} of {list.length} entries
      </div>
    </div>
  );
}
