import React, { useEffect, useState } from "react";
import { useAuth } from "./authcontext";
import "../styles/NcTypeRegister.css";
import toast from "react-hot-toast";
export default function NcTypeRegister() {

  const { auth } = useAuth();

  const [form, setForm] = useState({
    name: "",
    percentage: ""
  });

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);


  // -------- INPUT CHANGE --------
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };


  // -------- FETCH DATA --------
  const fetchData = async () => {
    try {

      const res = await fetch("http://localhost:4000/nc-type/list", {
        headers: {
          Authorization: auth.token
        }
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
      fetchData();
    }
  }, [auth.isAuthenticated]);


  // -------- SUBMIT --------
  const handleSubmit = async () => {

    const url = editId
      ? `http://localhost:4000/nc-type/update/${editId}`
      : "http://localhost:4000/nc-type/create";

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
          percentage: ""
        });

        setEditId(null);
        fetchData();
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
      percentage: row.percentage
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };


  // -------- DELETE --------
  const handleDelete = async (id) => {

    if (!window.confirm("Delete this record?")) return;

    try {

      const res = await fetch(`http://localhost:4000/nc-type/delete/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: auth.token
        }
      });

      if (res.ok) fetchData();

    } catch (err) {
      console.log(err);
    }
  };


  return (
    <div className="nc-wrapper">

      {/* FORM */}
      <div className="nc-form-card">

        <div className="field">
          <label>NC Type Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label>Percentage</label>
          <input
            name="percentage"
            type="number"
            value={form.percentage}
            onChange={handleChange}
          />
        </div>

        <button className="submit-btn" onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>

      </div>


      {/* TABLE */}
      <div className="nc-table-card">

        <table>

          <thead>
            <tr>
              <th>Sn.</th>
              <th>Name</th>
              <th>Percentage</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (
              <tr>
                <td colSpan="4" align="center">Loading...</td>
              </tr>
            ) : (

              list.map((row, i) => (

                <tr key={row._id}>
                  <td>{i + 1}</td>
                  <td>{row.name}</td>
                  <td>{row.percentage}</td>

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