import React, { useState, useEffect } from "react";
import "../styles/BusinessSource.css";
import { useAuth } from "./authcontext";
import toast from "react-hot-toast";
import API_URL from "../utils/apiUrl.jsx";
export default function BusinessSource() {
  const { auth } = useAuth();
console.log(auth.token);

  const [search, setSearch] = useState("");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
const [editId, setEditId] = useState(null);

  // ---------------- FORM DATA ----------------
  const [formData, setFormData] = useState({
    name: "",
    active: "Yes",
  });

  // ---------------- HANDLE FORM INPUT ----------------
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ---------------- FETCH BUSINESS SOURCE LIST ----------------
  const fetchList = async () => {
    try {
      const res = await fetch(`http://localhost:4000/business-source/list`, {
        headers: { Authorization: auth.token },
      });

      const data = await res.json();
      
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
console.log("list",list);

  // ---------------- CREATE BUSINESS SOURCE ----------------
 const handleSubmit = async () => {
  if (!formData.name.trim()) return toast.error("Please enter business source name");

  const payload = {
    name: formData.name,
    active: formData.active === "Yes" ? true : false,  // ⭐ FIX
  };

  try {
    const res = await fetch(`http://localhost:4000/business-source/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: auth.token,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (res.ok) {
      toast.success("Business Source Added Successfully!");
      setFormData({ name: "", active: "Yes" });
      fetchList();
    } else {
      toast.error(data.message || "Something went wrong");
    }
  } catch (error) {
    console.log(error);
  }
};

  // ---------------- DELETE BUSINESS SOURCE ----------------
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this source?")) return;

    try {
      const res = await fetch(
        `http://localhost:4000/business-source/delete/${id}`,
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


  // ---------------- SEARCH FILTER ----------------
  const filtered = list.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );
  const startEdit = (row) => {
  setEditMode(true);
  setEditId(row.id);
  setFormData({
    name: row.name,
    active: row.active ? "Yes" : "No",
  });
};
const handleUpdate = async () => {
  if (!editId) return;

  const payload = {
    name: formData.name,
    active: formData.active === "Yes",
  };

  try {
    const res = await fetch(
      `http://localhost:4000/business-source/update/${editId}`,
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
      fetchList(); // reload list
    } else {
      toast.error(data.message || "Update failed");
    }
  } catch (error) {
    console.log(error);
  }
};

  // ---------------- UI ----------------
  return (
    <div className="bs-wrapper">

      {/* FORM SECTION */}
      <div className="bs-form-section">
        <div className="form-group">
          <label>Business Source Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter source name"
            value={formData.name}
            onChange={handleChange}
          />
        </div>

        <div className="form-group radio-group">
          <label>Active Or Not</label>
          <div className="options">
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

       <button className="submit-btn" onClick={editMode ? handleUpdate : handleSubmit}>
  {editMode ? "Update" : "Submit"}
</button>

      </div>

      {/* TABLE SECTION */}
      <div className="table-section">
        <div className="search-box">
          <label>Search:</label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <table className="bs-table">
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
            ) : filtered.length > 0 ? (
              filtered.map((row, index) => (
                <tr key={row.id}>
                  <td>{index + 1}</td>
                  <td>{row.name}</td>
                  <td>System</td>
                  <td>{(row.active === true || row.active === "true") ? "Yes" : "No"}</td>

                  <td>
                <button className="edit-btn" onClick={() => startEdit(row)}>Edit</button>


                    <button
                      className="delete-btn"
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
                  No matching records found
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
    </div>
  );
}
