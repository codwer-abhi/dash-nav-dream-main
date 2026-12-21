import React, { useState, useEffect } from "react";
import "../styles/RoomFeature.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function RoomFeature() {
  const { auth } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    active: "Yes",
  });

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  // ---------------- HANDLE INPUT ----------------
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // ---------------- FETCH LIST ----------------
  const fetchList = async () => {
    try {
      const res = await fetch(`http://localhost:4000/room-feature/list`, {
        headers: { Authorization: auth.token },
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
    if (auth.isAuthenticated) fetchList();
  }, [auth.isAuthenticated]);

  // ---------------- CREATE FEATURE ----------------
  const handleSubmit = async () => {
    if (!formData.name.trim()) return toast.error("Enter feature name!");

    const payload = {
      name: formData.name,
      active: formData.active === "Yes",
    };

    try {
      const res = await fetch(`http://localhost:4000/room-feature/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: auth.token,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Room Feature Added!");
        setFormData({ name: "", active: "Yes" });
        fetchList();
      } else {
        toast.error(data.message || "Failed");
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- DELETE FEATURE ----------------
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this feature?")) return;

    try {
      const res = await fetch(
        `http://localhost:4000/room-feature/delete/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: auth.token },
        }
      );

      if (res.ok) {
        setList((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- EDIT FEATURE ----------------
  const startEdit = (row) => {
    setEditMode(true);
    setEditId(row.id);

    // BOOLEAN + STRING दोनों handle होंगे
    const activeValue =
      row.active === true || row.active === "true" ? "Yes" : "No";

    setFormData({
      name: row.name,
      active: activeValue,
    });
  };

  // ---------------- UPDATE FEATURE ----------------
  const handleUpdate = async () => {
    const payload = {
      name: formData.name,
      active: formData.active === "Yes",
    };

    try {
      const res = await fetch(
        `http://localhost:4000/room-feature/update/${editId}`,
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
        toast.success("Updated Successfully!");
        setEditMode(false);
        setEditId(null);
        setFormData({ name: "", active: "Yes" });
        fetchList();
      } else {
        toast.error(data.message || "Update failed");
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- SEARCH FILTER ----------------
  const filtered = list.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  // ---------------- ACTIVE DISPLAY FIX ----------------
  const showActive = (value) =>
    value === true || value === "true" ? "Yes" : "No";

  return (
    <div className="rf-wrapper">
      {/* FORM */}
      <div className="rf-card">
        <div className="rf-grid">
          <div className="rf-field full">
            <label>Room Feature Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter feature name"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className="rf-field radio-box">
            <label>Active Or Not</label>
            <div className="rf-radio-group">
              <label>
                <input
                  type="radio"
                  name="active"
                  value="Yes"
                  checked={formData.active === "Yes"}
                  onChange={handleChange}
                />
                Active
              </label>

              <label>
                <input
                  type="radio"
                  name="active"
                  value="No"
                  checked={formData.active === "No"}
                  onChange={handleChange}
                />
                In Active
              </label>
            </div>
          </div>
        </div>

        <button
          className="rf-submit"
          onClick={editMode ? handleUpdate : handleSubmit}
        >
          {editMode ? "Update" : "Submit"}
        </button>
      </div>

      {/* TABLE */}
      <div className="search-box">
        <label>Search:</label>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <table className="rf-table">
        <thead>
          <tr>
            <th>Sn.</th>
            <th>Name</th>
            <th>Defined</th>
            <th>Active</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan="5" style={{ textAlign: "center" }}>
                Loading...
              </td>
            </tr>
          ) : filtered.length ? (
            filtered.map((row, index) => (
              <tr key={row.id}>
                <td>{index + 1}</td>
                <td>{row.name}</td>
                <td>System</td>

                {/* BOOLEAN + STRING FIX */}
                <td>{showActive(row.active)}</td>

                <td>
                  <button className="rf-edit" onClick={() => startEdit(row)}>
                    Edit
                  </button>
                  <button
                    className="rf-delete"
                    onClick={() => handleDelete(row.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" style={{ textAlign: "center" }}>
                No records found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="pagination">
        Showing {filtered.length} of {list.length} entries
      </div>
    </div>
  );
}
