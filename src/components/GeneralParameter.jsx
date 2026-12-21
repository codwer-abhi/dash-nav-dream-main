// ReservationForm.jsx
import React, { useState } from "react";
import "../styles/HotelSettingsForm.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function ReservationForm() {
  const { auth } = useAuth();

  // ---- All fields ----
  const [formData, setFormData] = useState({
    editArrDate: "Yes",
    cancellationAC: "Yes",
    advanceRoomRentAC: "Yes",
    grcMandatory: "Yes",
    makeNoShow: "Yes",
    separateLetter: "Yes",
    checkOutTime: "11:00",
    checkInTime: "12:00",
    cashPurchaseEffect: "Yes",
    pageOpenAfterWalkIn: "Yes",
    roomStatus: "",
    roomInclusive: "No",
    roomRateEditable: "Yes",
    roomIncTaxEditable: "Yes",
    roomIncTaxDefault: "Yes",
    blockInvalidTariff: "No",
    reservationExpand: "Yes",
    billCopies: 1,
    planCalculation: "No",
    autoFillRoom: "Yes",
    emptyRoomAssign: "No",
    allowCheckInSubmit: "Yes",
  });

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Convert Yes/No to true/false
  const toBoolean = (value) => value === "Yes";

  // ---- Submit Handler ----
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prepare payload for backend
    const payload = {
      editArrDate: toBoolean(formData.editArrDate),
      cancellationAC: toBoolean(formData.cancellationAC),
      advanceRoomRentAC: toBoolean(formData.advanceRoomRentAC),
      grcMandatory: toBoolean(formData.grcMandatory),
      makeNoShow: toBoolean(formData.makeNoShow),
      separateLetter: toBoolean(formData.separateLetter),
      checkOutTime: formData.checkOutTime,
      checkInTime: formData.checkInTime,
      cashPurchaseEffect: toBoolean(formData.cashPurchaseEffect),
      pageOpenAfterWalkIn: toBoolean(formData.pageOpenAfterWalkIn),
      roomStatus: formData.roomStatus,
      roomInclusive: toBoolean(formData.roomInclusive),
      roomRateEditable: toBoolean(formData.roomRateEditable),
      roomIncTaxEditable: toBoolean(formData.roomIncTaxEditable),
      roomIncTaxDefault: toBoolean(formData.roomIncTaxDefault),
      blockInvalidTariff: toBoolean(formData.blockInvalidTariff),
      reservationExpand: toBoolean(formData.reservationExpand),
      billCopies: Number(formData.billCopies),
      planCalculation: toBoolean(formData.planCalculation),
      autoFillRoom: toBoolean(formData.autoFillRoom),
      emptyRoomAssign: toBoolean(formData.emptyRoomAssign),
      allowCheckInSubmit: toBoolean(formData.allowCheckInSubmit),
    };

    try {
      const res = await fetch(`http://localhost:4000/parameters/general-parameters`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: auth.token, // ⭐ Token from context
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Reservation Settings Saved Successfully!");
      } else {
        toast.error(data.message || "Failed to save settings");
      }
    } catch (error) {
      console.log(error);
      toast.error("Error connecting to server");
    }
  };

  return (
    <div className="form-container">
      <h2 className="title">Reservation Settings Form</h2>

      <form className="grid-form" onSubmit={handleSubmit}>
        {/* Sample field */}
        <label>
          Edit Arr Date And Time
          <select name="editArrDate" value={formData.editArrDate} onChange={handleChange}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Cancellation/Retention A/C
          <select name="cancellationAC" value={formData.cancellationAC} onChange={handleChange}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Advance Room Rent A/C
          <select name="advanceRoomRentAC" value={formData.advanceRoomRentAC} onChange={handleChange}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          GRC Mandatory
          <select name="grcMandatory" value={formData.grcMandatory} onChange={handleChange}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Make No Show UnMatured Reservation At Night Audit
          <select name="makeNoShow" value={formData.makeNoShow} onChange={handleChange}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Separate Letter For Confirm/Tentative Reservation
          <select name="separateLetter" value={formData.separateLetter} onChange={handleChange}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Check Out Time
          <input
            type="text"
            name="checkOutTime"
            value={formData.checkOutTime}
            onChange={handleChange}
          />
        </label>

        <label>
          Check In Time
          <input
            type="text"
            name="checkInTime"
            value={formData.checkInTime}
            onChange={handleChange}
          />
        </label>

        <label>
          Cash Purchase Effect On FOCC
          <select name="cashPurchaseEffect" value={formData.cashPurchaseEffect} onChange={handleChange}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Page Open After WalkIn
          <select name="pageOpenAfterWalkIn" value={formData.pageOpenAfterWalkIn} onChange={handleChange}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Roomstatus
          <input type="text" name="roomStatus" value={formData.roomStatus} onChange={handleChange} />
        </label>

        <label>
          Room Inclusive
          <select name="roomInclusive" value={formData.roomInclusive} onChange={handleChange}>
            <option>No</option>
            <option>Yes</option>
          </select>
        </label>

        <label>
          Room Rate Editable
          <select name="roomRateEditable" value={formData.roomRateEditable} onChange={handleChange}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Room Inc.Tax Editable
          <select name="roomIncTaxEditable" value={formData.roomIncTaxEditable} onChange={handleChange}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Room Inc.Tax (Default)
          <select name="roomIncTaxDefault" value={formData.roomIncTaxDefault} onChange={handleChange}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Block Invalid Tariff Inc. Tax
          <select name="blockInvalidTariff" value={formData.blockInvalidTariff} onChange={handleChange}>
            <option>No</option>
            <option>Yes</option>
          </select>
        </label>

        <label>
          Reservation Expand On Save
          <select name="reservationExpand" value={formData.reservationExpand} onChange={handleChange}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Bill Copies
          <input
            type="number"
            name="billCopies"
            min="1"
            value={formData.billCopies}
            onChange={handleChange}
          />
        </label>

        <label>
          Plan Calculation
          <select name="planCalculation" value={formData.planCalculation} onChange={handleChange}>
            <option>No</option>
            <option>Yes</option>
          </select>
        </label>

        <label>
          Auto Fill Room Res.
          <select name="autoFillRoom" value={formData.autoFillRoom} onChange={handleChange}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <label>
          Empty Room Assign Res.
          <select name="emptyRoomAssign" value={formData.emptyRoomAssign} onChange={handleChange}>
            <option>No</option>
            <option>Yes</option>
          </select>
        </label>

        <label>
          Allow Check-In Submit
          <select name="allowCheckInSubmit" value={formData.allowCheckInSubmit} onChange={handleChange}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>

        <button type="submit" className="submit-btn">Submit</button>
      </form>
    </div>
  );
}
