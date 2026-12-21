import React, { useState, useEffect } from "react";
import "../styles/GuestStatus.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function GuestStatus() {
  const { auth } = useAuth(); // ⭐ token access

  const [search, setSearch] = useState("");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
  });

  // ---------------- HANDLE INPUT ----------------
  const handleChange = (e) => {
    setFormData({ ...formData, name: e.target.value });
  };

  // ---------------- FETCH LIST ----------------
  const fetchList = async () => {
    try {
      const res = await fetch(`http://localhost:4000/guest-status/list`, {
        headers: { Authorization: auth.token },
      });

      const data = await res.json();
      console.log("Guest Status Data", data);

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
    if (!formData.name.trim()) return toast.error("Enter status name");

    const payload = { name: formData.name };

    try {
      const res = await fetch(`http://localhost:4000/guest-status/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: auth.token,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Guest Status Added Successfully!");
        setFormData({ name: "" });
        fetchList();
      } else {
        toast.error(data.message || "Failed to add");
      }
    } catch (error) {
      console.log(error);
    }
  };

  // ---------------- START EDIT ----------------
  const startEdit = (item) => {
    setEditMode(true);
    setEditId(item.id);

    setFormData({
      name: item.name,
    });
  };

  // ---------------- UPDATE ----------------
  const handleUpdate = async () => {
    if (!editId) return;

    const payload = { name: formData.name };

    try {
      const res = await fetch(
        `http://localhost:4000/guest-status/update/${editId}`,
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
        setFormData({ name: "" });
        fetchList();
      } else {
        toast.error(data.message || "Update failed");
      }
    } catch (error) {
      console.log(error);
    }
  };

  // ---------------- DELETE ----------------
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure to delete?")) return;

    try {
      const res = await fetch(
        `http://localhost:4000/guest-status/delete/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: auth.token },
        }
      );

      if (res.ok) {
        setList((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (error) {
      console.log(error);
    }
  };

  // ---------------- FILTER ----------------
  const filtered = list.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="gs-wrapper">
      {/* FORM */}
      <div className="gs-form-box">
        <label className="label">Status Name</label>
        <input
          type="text"
          className="input"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter status name"
        />

        <button
          className="submit-btn"
          onClick={editMode ? handleUpdate : handleSubmit}
        >
          {editMode ? "Update" : "Submit"}
        </button>
      </div>

      {/* SEARCH BOX */}
      <div className="gs-search-box">
        <label>Search:</label>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search status..."
        />
      </div>

      {/* TABLE */}
      <table className="gs-table">
        <thead>
          <tr>
            <th>Sn.</th>
            <th>Name</th>
            <th>Defined</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan="4" style={{ textAlign: "center" }}>
                Loading...
              </td>
            </tr>
          ) : filtered.length > 0 ? (
            filtered.map((item, index) => (
              <tr key={item.id}>
                <td>{index + 1}</td>
                <td>{item.name}</td>
                <td>System</td>

                <td>
                  <button className="edit-btn" onClick={() => startEdit(item)}>
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(item.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" style={{ textAlign: "center" }}>
                No matching results
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="pagination">
        <span>
          Showing {filtered.length} of {list.length} entries
        </span>
      </div>
    </div>
  );
}
