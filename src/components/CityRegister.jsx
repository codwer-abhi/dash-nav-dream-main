import React, { useEffect, useState } from "react";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
import "../styles/CityRegister.css";
export default function CityRegister() {
  const { auth } = useAuth();

  const [form, setForm] = useState({
    cityName: "",
    state: "",
    country: "",
    zipCode: ""
  });

  const [list, setList] = useState([]);
  const [states, setStates] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);

  // INPUT
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // FETCH STATES
  const fetchStates = async () => {
    try {
      const res = await fetch(`http://localhost:4000/state`, {
        headers: { Authorization: auth.token }
      });
      const data = await res.json();
      setStates(data.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  // FETCH COUNTRIES
  const fetchCountries = async () => {
    try {
      const res = await fetch(`http://localhost:4000/country`, {
        headers: { Authorization: auth.token }
      });
      const data = await res.json();
      setCountries(data.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  // FETCH CITIES
  const fetchCities = async () => {
    try {
      const res = await fetch(`http://localhost:4000/city/list`, {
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
      fetchCities();
      fetchStates();
      fetchCountries();
    }
  }, [auth.isAuthenticated]);

  const handleSubmit = async () => {
    if (!form.cityName || !form.state || !form.country) {
      toast.error("City Name, State and Country are required");
      return;
    }

    const url = editId
      ? `http://localhost:4000/city/update/${editId}`
      : `http://localhost:4000/city/create`;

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

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Something went wrong");
        return;
      }

      toast.success(editId ? "City Updated" : "City Saved");
      setForm({ cityName: "", state: "", country: "", zipCode: "" });
      setEditId(null);
      fetchCities();

    } catch (err) {
      console.log(err);
    }
  };

  // EDIT
  const handleEdit = (row) => {
    setEditId(row.id);
    setForm({
      cityName: row.cityName,
      state: row.state,
      country: row.country,
      zipCode: row.zipCode || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this city?")) return;

    try {
      const res = await fetch(`http://localhost:4000/city/delete/${id}`, {
        method: "DELETE",
        headers: { Authorization: auth.token }
      });

      if (res.ok) fetchCities();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="city">

      {/* FORM */}
      <div className="city__form">

        <div className="city__field">
          <label className="city__label">City Name *</label>
          <input
            className="city__input"
            name="cityName"
            value={form.cityName}
            onChange={handleChange}
          />
        </div>

        <div className="city__field">
          <label className="city__label">Country *</label>
          <select
            className="city__select"
            name="country"
            value={form.country}
            onChange={handleChange}
          >
            <option value="">Select Country</option>
            {countries.map((c) => (
              <option key={c.id} value={c.countryName}>
                {c.countryName}
              </option>
            ))}
          </select>
        </div>

        <div className="city__field">
          <label className="city__label">State *</label>
          <select
            className="city__select"
            name="state"
            value={form.state}
            onChange={handleChange}
          >
            <option value="">Select State</option>
            {states.map((s) => (
              <option key={s.id} value={s.stateName}>
                {s.stateName}
              </option>
            ))}
          </select>
        </div>

        <div className="city__field">
          <label className="city__label">Zip Code</label>
          <input
            className="city__input"
            name="zipCode"
            value={form.zipCode}
            onChange={handleChange}
          />
        </div>

        <button className="city__btn" onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* TABLE */}
      <div className="city__table">

        <table className="city__table-inner">
          <thead>
            <tr>
              <th>Sn.</th>
              <th>City</th>
              <th>Country</th>
              <th>State</th>
              <th>Prop Id</th>
              <th>Username</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" align="center">Loading...</td>
              </tr>
            ) : (
              list.map((row, i) => (
                <tr key={row.id}>
                  <td>{i + 1}</td>
                  <td>{row.cityName}</td>
                  <td>{row.country}</td>
                  <td>{row.state}</td>
                  <td>{row.hotelCode}</td>
                  <td>{row.createdBy?.username || "Admin"}</td>
                  <td className="city__actions">
                    <button
                      className="city__btn city__btn--edit"
                      onClick={() => handleEdit(row)}
                    >
                      Edit
                    </button>
                    <button
                      className="city__btn city__btn--delete"
                      onClick={() => handleDelete(row.id)}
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