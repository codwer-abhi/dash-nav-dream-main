// RateTypeForm.jsx
import React, { useState } from "react";
import "../styles/RateTypeForm.css";
import axios from "axios";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function RateTypeForm() {
  const { auth } = useAuth(); // ⭐ token from Auth Context

  const [formData, setFormData] = useState({
    rate1: "",
    rate2: "",
    rate3: "",
    rate4: "",
    rate5: "",
  });

  // ⭐ Handle input change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ⭐ Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        `http://localhost:4000/rate-type/save`,
        formData,
        {
          headers: {
            Authorization: auth.token,
            "Content-Type": "application/json",
          },
        }
      );

      toast.success("Rate Types Saved Successfully!");
      console.log("Response:", res.data);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to save rate types!");
    }
  };

  return (
    <div className="form-container">
      <h2 className="title">Rate Type Settings</h2>

      <form className="grid-form" onSubmit={handleSubmit}>
        <label>
          Rate 1
          <input
            type="text"
            placeholder="High Rate"
            name="rate1"
            value={formData.rate1}
            onChange={handleChange}
          />
        </label>

        <label>
          Rate 4
          <input
            type="text"
            placeholder="Disk 2 Rate"
            name="rate4"
            value={formData.rate4}
            onChange={handleChange}
          />
        </label>

        <label>
          Rate 2
          <input
            type="text"
            placeholder="Rack Rate"
            name="rate2"
            value={formData.rate2}
            onChange={handleChange}
          />
        </label>

        <label>
          Rate 5
          <input
            type="text"
            placeholder="Disk 3 Rate"
            name="rate5"
            value={formData.rate5}
            onChange={handleChange}
          />
        </label>

        <label>
          Rate 3
          <input
            type="text"
            placeholder="Disk 1 Rate"
            name="rate3"
            value={formData.rate3}
            onChange={handleChange}
          />
        </label>

        <button className="submit-btn" type="submit">
          Submit
        </button>
      </form>
    </div>
  );
}
