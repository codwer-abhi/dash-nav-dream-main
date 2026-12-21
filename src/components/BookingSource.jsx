import React, { useState, useEffect } from "react";
import "../styles/BookingSource.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function BookingSource() {
  const { auth } = useAuth();

  const [formData, setFormData] = useState({ name: "", active: "Yes" });
  const [list, setList] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const fetchList = async () => {
    try {
      const res = await fetch(`http://localhost:4000/booking-source/list`, {
        headers: { Authorization: auth.token },
      });

      const data = await res.json();
        console.log("our data", data);
      setList(data.data || []);
    } catch (err) {
      console.log(err);
    }
    setLoading(false);
  };
console.log(list);

  useEffect(() => {
    if (auth.isAuthenticated) fetchList();
  }, [auth.isAuthenticated]);

  const handleSubmit = async () => {
    if (!formData.name.trim()) return toast.error("Please enter booking source name");

    const payload = { name: formData.name, active: formData.active === "Yes" ? true : false };
    try {
      const res = await fetch(`http://localhost:4000/booking-source/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: auth.token,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Booking Source Added!");
        setFormData({ name: "", active: "Yes" });
        fetchList();
      } else toast.error(data.message);
    } catch (err) {
      console.log(err);
    }
  };

  const startEdit = (row) => {
    setEditMode(true);
    setEditId(row.id);

    setFormData({
      name: row.name,
      active: row.active === true ? "Yes" : "No",
    });
  };

  const handleUpdate = async () => {
    const payload = {
      name: formData.name,
      active: formData.active === "Yes",
    };

    try {
      const res = await fetch(
        `http://localhost:4000/booking-source/update/${editId}`,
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
      } else toast.error(data.message);
    } catch (err) {
      console.log(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure to delete?")) return;

    try {
      const res = await fetch(
        `http://localhost:4000/booking-source/delete/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: auth.token },
        }
      );

      if (res.ok) setList((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.log(err);
    }
  };

  const filtered = list.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="booking-wrapper">
      <div className="booking-form">
        <div className="form-group">
          <label>Booking Source Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter booking source name"
            value={formData.name}
            onChange={handleChange}
          />
        </div>

        <div className="form-group radio-group">
          <label>Active Or Not</label>
          <div className="options">
            <label>
              <input type="radio" name="active" value="Yes"
                checked={formData.active === "Yes"} onChange={handleChange} />
              Active
            </label>

            <label>
              <input type="radio" name="active" value="No"
                checked={formData.active === "No"} onChange={handleChange} />
              In Active
            </label>
          </div>
        </div>

        <button className="submit-btn" onClick={editMode ? handleUpdate : handleSubmit}>
          {editMode ? "Update" : "Submit"}
        </button>
      </div>

      <div className="table-section">
        <div className="search-box">
          <label>Search:</label>
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <table className="booking-table">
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
              <tr><td colSpan="5" style={{ textAlign: "center" }}>Loading...</td></tr>
            ) : filtered.length > 0 ? (
              filtered.map((row, i) => (
                <tr key={row.id}>
                  <td>{i + 1}</td>
                  <td>{row.name}</td>
                  <td>System</td>
                  <td>
  {(row.isActive === true || row.isActive === "true") ? "Yes" : "No"}
  {console.log("row data",row.isActive)}</td>



                  <td>
                    <button className="edit-btn" onClick={() => startEdit(row)}>Edit</button>
                    <button className="delete-btn" onClick={() => handleDelete(row.id)}>Delete</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="5" style={{ textAlign: "center" }}>No matching records found</td></tr>
            )}
          </tbody>
        </table>

        <div className="pagination">
          Showing {filtered.length} of {list.length} entries
        </div>
      </div>
    </div>
  );
}
