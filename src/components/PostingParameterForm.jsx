// PostingParameterForm.jsx
import React, { useState } from "react";
import "../styles/PostingParameterForm.css";
import axios from "axios";
import { useAuth } from "./authcontext"; 
import toast from "react-hot-toast";
import API_URL from "../utils/apiUrl.jsx"; // ✅ API URL import
export default function PostingParameterForm() {
  const { auth } = useAuth(); // ⭐ Token from context

  const [formData, setFormData] = useState({
    roomChargeDueAccount: "",
    planTariffNarration: "",
    postRoomDisc: "Yes",
    maintainGuestDeleteLog: "Yes",
    roundOfType: "Standard",
  });

  // ⭐ Handle Input Change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ⭐ Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        `http://localhost:4000/posting-parameters/save`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );

      toast.success("Posting Parameters Saved Successfully");
      console.log("API Response:", res.data);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to save data");
    }
  };

  return (
    <div className="form-container">
      <h2 className="title">Posting Parameter Settings</h2>

      <form className="grid-form" onSubmit={handleSubmit}>

        <label>
          Room Charge Due Account
          <input
            type="text"
            name="roomChargeDueAccount"
            placeholder="ROOM CHARGE"
            onChange={handleChange}
          />
        </label>

        <label>
          Plan Tariff Narration
          <input
            type="text"
            name="planTariffNarration"
            onChange={handleChange}
          />
        </label>

        <label>
          Post Room Disc. Separately
          <select name="postRoomDisc" onChange={handleChange}>
            <option value="Yes">Yes</option>
            <option value="No">No</option>
          </select>
        </label>

        <label>
          Maintain Guest Charges Delete Log
          <select name="maintainGuestDeleteLog" onChange={handleChange}>
            <option value="Yes">Yes</option>
            <option value="No">No</option>
          </select>
        </label>

        <label>
          Round Of Type
          <select name="roundOfType" onChange={handleChange}>
            <option value="Standard">Standard</option>
            <option value="Floor">Floor</option>
            <option value="Ceil">Ceil</option>
          </select>
        </label>

      </form>

      <button className="submit-btn" onClick={handleSubmit}>Submit</button>
    </div>
  );
}
