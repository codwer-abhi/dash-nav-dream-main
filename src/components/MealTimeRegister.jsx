import React, { useEffect, useState } from "react";
import { useAuth } from "./authcontext";
import "../styles/MealTimeRegister.css";
import toast from "react-hot-toast";
export default function MealTimeRegister() {

  const { auth } = useAuth();

  const [form, setForm] = useState({
    name: "",
    fromTime: "",
    toTime: ""
  });

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);

  // -------- HANDLE INPUT --------
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // -------- FETCH LIST --------
  const fetchMealTimes = async () => {
    try {

      const res = await fetch("http://localhost:4000/meal-time/list", {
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
    if (auth.isAuthenticated) fetchMealTimes();
  }, [auth.isAuthenticated]);

  // -------- SUBMIT --------
  const handleSubmit = async () => {

    const url = editId
      ? `http://localhost:4000/meal-time/update/${editId}`
      : "http://localhost:4000/meal-time/create";

    const method = editId ? "PUT" : "POST";

    try {

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: auth.token
        },
        body: JSON.stringify(form)
      });

      if (res.ok) {

        toast.success(editId ? "Updated Successfully" : "Saved Successfully");

        setForm({
          name: "",
          fromTime: "",
          toTime: ""
        });

        setEditId(null);
        fetchMealTimes();
      }

    } catch (err) {
      console.log(err);
    }
  };

  // -------- EDIT --------
  const handleEdit = (row) => {

    setEditId(row._id);

    setForm({
      name: row.name,
      fromTime: row.fromTime,
      toTime: row.toTime
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // -------- DELETE --------
  const handleDelete = async (id) => {

    if (!window.confirm("Delete this record?")) return;

    try {

      const res = await fetch(`http://localhost:4000/meal-time/delete/${id}`, {
        method: "DELETE",
        headers: { Authorization: auth.token }
      });

      if (res.ok) fetchMealTimes();

    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="meal-wrapper">

      {/* ---------- FORM ---------- */}
      <div className="meal-form-card">

        <div className="field">
          <label>Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label>From Time</label>
          <input
            type="time"
            name="fromTime"
            value={form.fromTime}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label>To Time</label>
          <input
            type="time"
            name="toTime"
            value={form.toTime}
            onChange={handleChange}
          />
        </div>

        <button className="submit-btn" onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>

      </div>

      {/* ---------- TABLE ---------- */}

      <div className="meal-table-card">

        <table>

          <thead>
            <tr>
              <th>Sn.</th>
              <th>Name</th>
              <th>From Time</th>
              <th>To Time</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (
              <tr>
                <td colSpan="5" align="center">Loading...</td>
              </tr>
            ) : (

              list.map((row, i) => (

                <tr key={row._id}>
                  <td>{i + 1}</td>
                  <td>{row.name}</td>
                  <td>{row.fromTime}</td>
                  <td>{row.toTime}</td>

                  <td className="actions">

                    <button
                      className="edit"
                      onClick={() => handleEdit(row)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete"
                      onClick={() => handleDelete(row._id)}
                    >
                      Delete
                    </button>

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