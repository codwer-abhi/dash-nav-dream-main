import React, { useState, useEffect } from "react";
import "../styles/ChargeMaster.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function ChargeMaster() {
  const { auth } = useAuth();

  const [search, setSearch] = useState("");
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
const [ledgerList, setLedgerList] = useState([]);
const [taxStructureList, setTaxStructureList] = useState([]);

  // ---------------- FORM DATA ----------------
  const [formData, setFormData] = useState({
    chargeName: "",
    natureOfCharge: "",
    hsnCode: "",
    accountName: "",
    taxStructure: "",
    seqNo: "",
    taxInclusive: "Yes",
    postingType: "DR",
    type: "CR",
    saleRate: 0.0,
    defined: "User",
    active: "Yes",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ---------------- FETCH LIST ----------------
  const fetchList = async () => {
    try {
      const res = await fetch(`http://localhost:4000/charge-master/list`, {
        headers: { Authorization: auth.token },
      });
      const data = await res.json();
      console.log("data",data);
      
      setTableData(data.data || []);
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };
console.log("tabledata",tableData);


const fetchLedgers = async () => {
  try {
    const res = await fetch(`http://localhost:4000/ledger/list`, {
      headers: { Authorization: auth.token }
    });
    const data = await res.json();
    setLedgerList(data.data || []);
  } catch (err) {
    console.log(err);
  }
};

const fetchTaxStructures = async () => {
  try {
    const res = await fetch(`http://localhost:4000/tax-structure/list`, {
      headers: { Authorization: auth.token },
    });
    const data = await res.json();
    setTaxStructureList(data.data || []);
  } catch (err) {
    console.log(err);
  }
};
useEffect(() => {
  if (auth.isAuthenticated) {
    fetchList();
    fetchLedgers();
    fetchTaxStructures(); // 🔥 ADD THIS
  }
}, [auth.isAuthenticated]);

  // ---------------- CREATE ----------------
  const handleSubmit = async () => {
    if (!formData.chargeName.trim()) return toast.error("Enter charge name");

    const payload = { ...formData, active: formData.active === "Yes" };

    try {
      const res = await fetch(`http://localhost:4000/charge-master/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: auth.token },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Charge Added Successfully!");
        resetForm();
        fetchList();
      } else toast.error(data.message || "Something went wrong");
    } catch (error) {
      console.log(error);
    }
  };

  const resetForm = () => {
    setFormData({
      chargeName: "",
      natureOfCharge: "",
      hsnCode: "",
      accountName: "",
      taxStructure: "",
      seqNo: "",
      taxInclusive: "Yes",
      postingType: "DR",
      type: "CR",
      saleRate: 0.0,
      defined: "User",
      active: "Yes",
    });
    setEditMode(false);
    setEditId(null);
  };

  // ---------------- START EDIT ----------------
 const startEdit = (row) => {
  setEditMode(true);
  setEditId(row.id);

  setFormData({
    chargeName: row.chargeName || "",
    natureOfCharge: row.natureOfCharge || "",
    hsnCode: row.hsnCode || "",
    accountName: row.accountName?.id || "",
    taxStructure: row.taxStructure?.id || "",
    seqNo: row.seqNo || "",
    taxInclusive: row.taxInclusive || "Yes",
    postingType: row.postingType || "DR",
    type: row.type || "CR",
    saleRate: row.saleRate || 0,
    defined: row.defined || "User",
    active: row.active ? "Yes" : "No",
  });
};


  // ---------------- UPDATE ----------------
  const handleUpdate = async () => {
    if (!editId) return;

    const payload = { ...formData, active: formData.active === "Yes" };

    try {
      const res = await fetch(`http://localhost:4000/charge-master/update/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: auth.token },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Updated Successfully!");
        resetForm();
        fetchList();
      } else toast.error(data.message || "Update failed");
    } catch (error) {
      console.log(error);
    }
  };

  // ---------------- DELETE ----------------
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      const res = await fetch(`http://localhost:4000/charge-master/delete/${id}`, {
        method: "DELETE",
        headers: { Authorization: auth.token },
      });
      if (res.ok) setTableData((prev) => prev.filter((i) => i.id !== id));
    } catch (error) {
      console.log(error);
    }
  };

  // ---------------- SEARCH FILTER ----------------
const filtered = tableData.filter((item) =>
  item.chargeName?.toLowerCase().includes(search.toLowerCase()) ||
  (item.accountName &&
    item.accountName.accountName &&
    item.accountName.accountName.toLowerCase().includes(search.toLowerCase())) ||
  (item.taxStructure &&
    item.taxStructure.taxStructureName &&
    item.taxStructure.taxStructureName.toLowerCase().includes(search.toLowerCase()))
);


const natureOptions = [
  "Room Charge",
  "Meal Charge",
  "Laundry Charge",
  "Telephone Charge",
  "Internet Charge",
  "Vehicle Charge",
];
// 🔹 Ledger ID → Name map
const ledgerMap = {};
ledgerList.forEach((l) => {
  ledgerMap[l.id] = l.accountName;
});

// 🔹 TaxStructure ID → Name map
const taxMap = {};
taxStructureList.forEach((t) => {
  taxMap[t.id] = t.taxStructureName;
});

  return (
    <div className="cm-wrapper">
      {/* --------- FORM --------- */}
      <div className="cm-card">
        <div className="cm-grid">
          <div className="cm-field">
            <label>Charge Name</label>
            <input type="text" name="chargeName" value={formData.chargeName} onChange={handleChange} />
          </div>

          <div className="cm-field">
            <label>Nature of Charge</label>
            <select
  name="natureOfCharge"
  value={formData.natureOfCharge}
  onChange={handleChange}
>
  <option value="">Select</option>
  {natureOptions.map((item, index) => (
    <option key={index} value={item}>
      {item}
    </option>
  ))}
</select>

          </div>

          <div className="cm-field">
            <label>HSN Code</label>
            <input type="text" name="hsnCode" value={formData.hsnCode} onChange={handleChange} />
          </div>

          <div className="cm-field">
            <label>Account Name</label>
            <select
  name="accountName"
  value={formData.accountName}
  onChange={handleChange}
>
  <option value="">Select Account</option>
  {ledgerList.map((ledger) => (
    <option key={ledger.id} value={ledger.id}>
      {ledger.accountName}
    </option>
  ))}
</select>

          </div>

          <div className="cm-field">
            <label>Tax Structure</label>
             <select
    name="taxStructure"
    value={formData.taxStructure}
    onChange={handleChange}
  >
    <option value="">Select</option>
    {taxStructureList.map((tax) => (
      <option key={tax.id} value={tax.id}>
        {tax.taxStructureName}
      </option>
    ))}
  </select>
          </div>

          <div className="cm-field">
            <label>Seq No</label>
            <input type="number" name="seqNo" value={formData.seqNo} onChange={handleChange} />
          </div>

          <div className="cm-field">
            <label>Tax Inclusive</label>
            <select name="taxInclusive" value={formData.taxInclusive} onChange={handleChange}>
              <option>Yes</option>
              <option>No</option>
            </select>
          </div>

          <div className="cm-field">
            <label>Posting Type</label>
            <select name="postingType" value={formData.postingType} onChange={handleChange}>
              <option>DR</option>
              <option>CR</option>
            </select>
          </div>

          <div className="cm-field">
            <label>Type</label>
            <select name="type" value={formData.type} onChange={handleChange}>
              <option>CR</option>
              <option>DR</option>
            </select>
          </div>

          <div className="cm-field">
            <label>Sale Rate</label>
            <input type="number" name="saleRate" value={formData.saleRate} onChange={handleChange} />
          </div>

          <div className="cm-field">
            <label>Defined</label>
            <select name="defined" value={formData.defined} onChange={handleChange}>
              <option>User</option>
              <option>System</option>
            </select>
          </div>
        </div>

        <div className="cm-radio-box">
          <label>Active Or Not</label>
          <div className="cm-radio-group">
            <label>
              <input type="radio" name="active" value="Yes" checked={formData.active === "Yes"} onChange={handleChange} />
              Active
            </label>
            <label>
              <input type="radio" name="active" value="No" checked={formData.active === "No"} onChange={handleChange} />
              Inactive
            </label>
          </div>
        </div>

        <button className="cm-submit" onClick={editMode ? handleUpdate : handleSubmit}>
          {editMode ? "Update" : "Submit"}
        </button>
      </div>

      {/* --------- SEARCH --------- */}
      <div className="cm-search">
        <label>Search:</label>
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search entries..." />
      </div>

      {/* --------- TABLE --------- */}
      <table className="cm-table">
        <thead>
          <tr>
            <th>Sn.</th>
            <th>Charge Name</th>
            <th>Account Name</th>
            <th>Tax Structure</th>
            <th>Seq No</th>
            <th>Defined</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan="14" style={{ textAlign: "center" }}>Loading...</td></tr>
          ) : filtered.length > 0 ? (
            filtered.map((item, index) => (
              <tr key={item.id}>
                <td>{index + 1}</td>
                <td>{item.chargeName}</td>
<td>{item.accountName?.accountName || "—"}</td>
<td>{item.taxStructure?.taxStructureName || "—"}</td>

                <td>{item.seqNo}</td>
                <td>{item.defined}</td>
                {console.log(item.defined)}
                <td>
                  <button className="cm-edit" onClick={() => startEdit(item)}>Edit</button>
                  <button className="cm-delete" onClick={() => handleDelete(item.id)}>Delete</button>
                </td>
              </tr>
            ))
          ) : (
            <tr><td colSpan="14" style={{ textAlign: "center", padding: "15px" }}>No matching records found</td></tr>
          )}
        </tbody>
      </table>

      <div className="cm-pagination">
        <span>Showing {filtered.length} of {tableData.length} entries</span>
      </div>
    </div>
  );
}
