import React, { useEffect, useState } from "react";
import "../styles/UserMaster.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function UserMaster() {
  const { auth } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    password: "",
    isSupervisor: "No",
    allowBackDate: "No",
  });

  // ---------------- FETCH USERS ----------------
  const fetchUsers = async () => {
    try {
      const res = await fetch(`http://localhost:4000/user-master`, {
        headers: { Authorization: auth.token },
      });
      const data = await res.json();
      setUsers(data.data || []);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (auth.isAuthenticated) fetchUsers();
  }, [auth.isAuthenticated]);

  // ---------------- INPUT CHANGE ----------------
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ---------------- CREATE / UPDATE ----------------
  const handleSubmit = async () => {
    if (!formData.name.trim()) return toast.error("Enter name");

    const payload = {
      username: formData.name,
      password: formData.password,
      isSupervisor: formData.isSupervisor === "Yes",
      allowBackDate: formData.allowBackDate === "Yes",
    };

    const url = editId
      ? `http://localhost:4000/user-master/${editId}`
      : `http://localhost:4000/user-master`;

    const method = editId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: auth.token,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(editId ? "Updated Successfully" : "Created Successfully");
        setEditId(null);
        setFormData({
          name: "",
          password: "",
          isSupervisor: "No",
          allowBackDate: "No",
        });
        fetchUsers();
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- EDIT ----------------
  const startEdit = (user) => {
    setEditId(user.id);
    setFormData({
      name: user.name,
      password: "",
      isSupervisor: user.isSupervisor ? "Yes" : "No",
      allowBackDate: user.allowBackDate ? "Yes" : "No",
    });
  };

  // ---------------- PATCH STATUS ----------------
  const toggleStatus = async (id) => {
    try {
      const res = await fetch(
        `http://localhost:4000/user-master/${id}/status`,
        {
          method: "PATCH",
          headers: { Authorization: auth.token },
        }
      );

      if (res.ok) fetchUsers();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="um-wrapper">
      {/* FORM */}
      <div className="um-form">
        <div className="form-row">
          <input
            name="name"
            placeholder="Enter full name"
            value={formData.name}
            onChange={handleChange}
          />
          <select
            name="isSupervisor"
            value={formData.isSupervisor}
            onChange={handleChange}
          >
            <option>No</option>
            <option>Yes</option>
          </select>
        </div>

        <div className="form-row">
          <input
            type="password"
            name="password"
            placeholder="Enter Password"
            value={formData.password}
            onChange={handleChange}
            disabled={editId}
          />
          <select
            name="allowBackDate"
            value={formData.allowBackDate}
            onChange={handleChange}
          >
            <option>No</option>
            <option>Yes</option>
          </select>
        </div>

        <button onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* TABLE */}
      <table className="um-table">
        <thead>
          <tr>
            <th>Sn.</th>
            <th>Name</th>
            <th>Email</th>
            <th>Super User</th>
            <th>Back Date</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan="6">Loading...</td>
            </tr>
          ) : (
            users.map((u, i) => (
              <tr key={u.id}>
                <td>{i + 1}</td>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>{u.isSupervisor ? "Yes" : "No"}</td>
                <td>{u.allowBackDate ? "Yes" : "No"}</td>
                <td className="actions">
                  <button className="edit" onClick={() => startEdit(u)}>
                    Update
                  </button>
                  <button
                    className={u.status === "Active" ? "inactive" : "active"}
                    onClick={() => toggleStatus(u.id)}
                  >
                    {u.status}
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
