// CheckoutParameterForm.jsx
import React, { useState } from "react";
import "../styles/CheckoutParameterForm.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function CheckoutParameterForm() {
  const { auth } = useAuth();

  // ---------------- FORM STATE ----------------
  const [formData, setFormData] = useState({
    billPrintingSummarized: "Yes",
    roomRentVariationBeforeCheckIn: "No",
    taxSummaryInBill: "Yes",
    rentPostingMode: "Auto",
    variationBeforeCheckInTime: "00:00",
    splitBillAuto: "No",
    variationAfterCheckInTime: "01:00",
    roomCheckoutClearanceVerify: "No",
    emailDisplay: "Yes",
    logoDisplay: "Yes",
    websiteDisplay: "Yes",
  });

  // ---------------- HANDLE INPUT ----------------
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]:
        e.target.type === "time" ? e.target.value : e.target.value,
    });
  };

  // ---------------- HANDLE SUBMIT ----------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`http://localhost:4000/checkout-parameters/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: auth.token,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Checkout Parameters Saved Successfully!");
      } else {
        toast.error(data.message || "Something went wrong");
      }
    } catch (error) {
      console.log(error);
      toast.error("Error saving data");
    }
  };

  return (
    <div className="form-container">
      <h2 className="title">Checkout Parameter Settings</h2>

      <form className="grid-form" onSubmit={handleSubmit}>

        <label>
          Bill Printing Summarized
          <select
            name="billPrintingSummarized"
            value={formData.billPrintingSummarized}
            onChange={handleChange}
          >
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Room Rent Charge (If Variation Before Check In Time)
          <select
            name="roomRentVariationBeforeCheckIn"
            value={formData.roomRentVariationBeforeCheckIn}
            onChange={handleChange}
          >
            <option>No</option>
            <option>Yes</option>
          </select>
        </label>

        <label>
          Tax Summary In Bill Printing
          <select
            name="taxSummaryInBill"
            value={formData.taxSummaryInBill}
            onChange={handleChange}
          >
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Room Rent Posting At Check Out (Auto/Semi)
          <select
            name="rentPostingMode"
            value={formData.rentPostingMode}
            onChange={handleChange}
          >
            <option>Auto</option>
            <option>Semi</option>
          </select>
        </label>

        <label>
          Variation Before Check In Time
          <input
            type="time"
            name="variationBeforeCheckInTime"
            value={formData.variationBeforeCheckInTime}
            onChange={handleChange}
          />
        </label>

        <label>
          Split Bill Auto
          <select
            name="splitBillAuto"
            value={formData.splitBillAuto}
            onChange={handleChange}
          >
            <option>No</option>
            <option>Yes</option>
          </select>
        </label>

        <label>
          Variation After Check In Time
          <input
            type="time"
            name="variationAfterCheckInTime"
            value={formData.variationAfterCheckInTime}
            onChange={handleChange}
          />
        </label>

        <label>
          Room Check Out Clearance Verify
          <select
            name="roomCheckoutClearanceVerify"
            value={formData.roomCheckoutClearanceVerify}
            onChange={handleChange}
          >
            <option>No</option>
            <option>Yes</option>
          </select>
        </label>

        <label>
          Email Display
          <select
            name="emailDisplay"
            value={formData.emailDisplay}
            onChange={handleChange}
          >
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Logo Display
          <select
            name="logoDisplay"
            value={formData.logoDisplay}
            onChange={handleChange}
          >
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Website Display
          <select
            name="websiteDisplay"
            value={formData.websiteDisplay}
            onChange={handleChange}
          >
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>
      </form>

      <button className="submit-btn" onClick={handleSubmit}>
        Submit
      </button>
    </div>
  );
}
