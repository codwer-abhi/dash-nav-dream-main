import React, { useEffect, useState } from "react";
import "../styles/ItemGroupMaster.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function ItemGroupMaster() {
  const { auth } = useAuth();

  /* ================= STATES ================= */
  const [outlets, setOutlets] = useState([]);
  const [list, setList] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    outletId: "",
    groupName: "",
    activeYN: "Y"
  });

  /* ================= FETCH OUTLETS ================= */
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

  /* ================= FETCH GROUP LIST ================= */
  const fetchGroups = async () => {
    try {
      const res = await fetch(`${API_URL}/item-group`, {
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
    if (auth.isAuthenticated) {
      fetchOutlets();
      fetchGroups();
    }
  }, [auth.isAuthenticated]);

  /* ================= HANDLE CHANGE ================= */
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    if (!formData.outletId || !formData.groupName.trim()) {
      return toast.error("Outlet & Item Group required");
    }

    const payload = {
      outletId: formData.outletId,
      groupName: formData.groupName,
      activeYN: formData.activeYN
    };

    const url = editMode
      ? `${API_URL}/item-group/update/${editId}`
      : `${API_URL}/item-group/create`;

    const method = editMode ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: auth.token
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (res.ok) {
      toast.success(editMode ? "Updated Successfully" : "Created Successfully");
      resetForm();
      fetchGroups();
    } else {
      toast.error(data.message || "Something went wrong");
    }
  };

  /* ================= EDIT ================= */
  const startEdit = (row) => {
    setEditMode(true);
    setEditId(row._id);
    setFormData({
      outletId: row.outletId?._id,
      groupName: row.groupName,
      activeYN: row.activeYN
    });
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item group?")) return;

    await fetch(`${API_URL}/item-group/delete/${id}`, {
      method: "DELETE",
      headers: { Authorization: auth.token }
    });

    fetchGroups();
  };

  const resetForm = () => {
    setEditMode(false);
    setEditId(null);
    setFormData({
      outletId: "",
      groupName: "",
      activeYN: "Y"
    });
  };

  /* ================= FILTER ================= */
  const filtered = list.filter((i) =>
    i.groupName.toLowerCase().includes(search.toLowerCase())
  );

  /* ================= UI ================= */
  return (
    <div className="igm-wrapper">

      {/* ================= FORM ================= */}
      <div className="igm-form">
        <div className="row">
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
            <label>Item Group</label>
            <input
              name="groupName"
              value={formData.groupName}
              onChange={handleChange}
              placeholder="Enter item group"
            />
          </div>
        </div>

        <div className="row">
          <div className="field">
            <label>Active Y/N</label>
            <select
              name="activeYN"
              value={formData.activeYN}
              onChange={handleChange}
            >
              <option value="Y">Yes</option>
              <option value="N">No</option>
            </select>
          </div>
        </div>

        <button className="submit-btn" onClick={handleSubmit}>
          {editMode ? "Update" : "Submit"}
        </button>
      </div>

      {/* ================= TABLE ================= */}
      <div className="igm-table-section">
        <div className="search-box">
          <label>Search:</label>
          <input value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <table className="igm-table">
          <thead>
            <tr>
              <th>Sn.</th>
              <th>Name</th>
              <th>Rest Code</th>
              <th>Active YN</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5">Loading...</td>
              </tr>
            ) : filtered.length ? (
              filtered.map((row, i) => (
                <tr key={row._id}>
                  <td>{i + 1}</td>
                  <td>{row.groupName}</td>
                  <td>{row.outletId?.shortName}</td>
                  <td>{row.activeYN}</td>
                  <td>
                    <button className="edit-btn" onClick={() => startEdit(row)}>
                      Edit
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(row._id)}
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
    </div>
  );
}
