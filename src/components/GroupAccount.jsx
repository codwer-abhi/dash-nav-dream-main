import React, { useEffect, useState } from "react";
import "../styles/GroupAccount.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function GroupAccount() {
  const { auth } = useAuth();

  const [formData, setFormData] = useState({
    groupName: "",
    nature: "",
    mainGroup: "",
    underGroup: "Yes",
  });

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  // ---------------- INPUT CHANGE ----------------
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // ---------------- FETCH LIST ----------------
  const fetchList = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/group-account/list`,
        {
          headers: { Authorization: auth.token },
        }
      );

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

  // ---------------- CREATE ----------------
  const handleSubmit = async () => {
    if (!formData.groupName || !formData.nature || !formData.mainGroup) {
      return toast.error("All fields are required");
    }

    const payload = {
      groupName: formData.groupName,
      nature: formData.nature,
      mainGroup: formData.mainGroup,
      underGroup: formData.underGroup === "Yes",
    };

    try {
      const res = await fetch(
        `http://localhost:4000/group-account/create`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: auth.token,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();

      if (res.ok) {
        toast.success("Group Account Created");
        resetForm();
        fetchList();
      } else {
        toast.error(data.message || "Failed");
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- EDIT ----------------
  const startEdit = (row) => {
    setEditMode(true);
    setEditId(row.id);

    setFormData({
      groupName: row.groupName,
      nature: row.nature,
      mainGroup: row.mainGroup,
      underGroup: row.underGroup ? "Yes" : "No",
    });
  };

  // ---------------- UPDATE ----------------
  const handleUpdate = async () => {
    const payload = {
      groupName: formData.groupName,
      nature: formData.nature,
      mainGroup: formData.mainGroup,
      underGroup: formData.underGroup === "Yes",
    };

    try {
      const res = await fetch(
        `http://localhost:4000/group-account/update/${editId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: auth.token,
          },
          body: JSON.stringify(payload),
        }
      );

      if (res.ok) {
        toast.success("Updated Successfully");
        resetForm();
        fetchList();
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- DELETE ----------------
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this group?")) return;

    try {
      const res = await fetch(
        `http://localhost:4000/group-account/delete/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: auth.token },
        }
      );

      if (res.ok) {
        setList((prev) => prev.filter((i) => i.id !== id));
      }
    } catch (err) {
      console.log(err);
    }
  };

  const resetForm = () => {
    setEditMode(false);
    setEditId(null);
    setFormData({
      groupName: "",
      nature: "",
      mainGroup: "",
      underGroup: "Yes",
    });
  };

  // ---------------- SEARCH ----------------
  const filtered = list.filter((i) =>
    i.groupName.toLowerCase().includes(search.toLowerCase())
  );
const MAIN_GROUP_OPTIONS = [
  "CAPITAL ACCOUNT",
  "CURRENT ASSETS",
  "CLOSING STOCK",
  "CURRENT LIABILITIES",
  "DIRECT EXPENSE",
  "DIRECT INCOMES",
  "INDIRECT EXPENSES",
  "INDIRECT INCOME",
  "INVESTMENTS",
  "LOAN (LIABILITY)",
  "MISC. EXPENSES (ASSET)",
  "PROFIT & LOSS A/C",
  "PURCHASE ACCOUNTS",
];

  return (
    <div className="ga-wrapper">
      {/* FORM */}
      <div className="ga-card">
        <div className="ga-grid">
          <div className="ga-field">
            <label>Group Name</label>
            <input
              name="groupName"
              value={formData.groupName}
              onChange={handleChange}
              placeholder="Enter Group Name"
            />
          </div>

        <div className="ga-field">
  <label>Main Group</label>
  <select
    name="mainGroup"
    value={formData.mainGroup}
    onChange={handleChange}
  >
    <option value="">Select Main Group</option>

    {MAIN_GROUP_OPTIONS.map((group, index) => (
      <option key={index} value={group}>
        {group}
      </option>
    ))}
  </select>
</div>


          <div className="ga-field">
            <label>Under Group</label>
            <select
              name="underGroup"
              value={formData.underGroup}
              onChange={handleChange}
            >
              <option>Yes</option>
              <option>No</option>
            </select>
          </div>

          <div className="ga-field">
            <label>Nature</label>
            <select
              name="nature"
              value={formData.nature}
              onChange={handleChange}
            >
              <option value="">Select Nature</option>
              <option>Bank</option>
              <option>Cash</option>
              <option>Supplier</option>
              <option>Customer</option>
              <option>Purchase</option>
              <option>Sale</option>
              <option>Others</option>
            </select>
          </div>
        </div>

        <button
          className="ga-submit"
          onClick={editMode ? handleUpdate : handleSubmit}
        >
          {editMode ? "Update" : "Submit"}
        </button>
      </div>

      {/* SEARCH */}
      <div className="ga-search">
        <label>Search:</label>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* TABLE */}
      <table className="ga-table">
        <thead>
          <tr>
            <th>Group Name</th>
            <th>Nature</th>
            <th>Main Group</th>
            <th>Under Group</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan="5">Loading...</td>
            </tr>
          ) : filtered.length ? (
            filtered.map((row) => (
              <tr key={row.id}>
                <td>{row.groupName}</td>
                <td>{row.nature}</td>
                <td>{row.mainGroup}</td>
                <td>{row.underGroup ? "Yes" : "No"}</td>
                <td>
                  <button
                    className="ga-edit"
                    onClick={() => startEdit(row)}
                  >
                    Edit
                  </button>
                  <button
                    className="ga-delete"
                    onClick={() => handleDelete(row.id)}
                  >
                    Delete
                  </button>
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
  );
}
