import React, { useState } from "react";
import { useAuth } from "./authcontext";
import "../styles/OrderBookingParameter.css";
import toast from "react-hot-toast";
export default function OrderBookingParameter() {

  const { auth } = useAuth();

  const [form, setForm] = useState({
    bookingPartyAccount: "",
    slipFooter1: "",
    slipFooter2: ""
  });

  // ---------------- HANDLE INPUT ----------------

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };


  // ---------------- SUBMIT ----------------

  const handleSubmit = async () => {

    try {

      const res = await fetch("http://localhost:4000/order-booking-parameter", {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: auth.token
        },

        body: JSON.stringify(form)

      });

      if (res.ok) {

        toast.success("Saved Successfully");

      }

    } catch (err) {

      console.log(err);

    }

  };


  return (

    <div className="order-booking-wrapper">

      <div className="order-booking-grid">

        {/* LEFT SIDE */}

        <div className="field">

          <label>Booking Party Account</label>

          <input
            name="bookingPartyAccount"
            value={form.bookingPartyAccount}
            onChange={handleChange}
            placeholder="ADVANCE FOR ROOM RENT"
          />

        </div>



        {/* RIGHT SIDE */}

        <div className="field">

          <label>Slip Footer 2</label>

          <input
            name="slipFooter2"
            value={form.slipFooter2}
            onChange={handleChange}
            placeholder="Enter Slip Footer 2"
          />

        </div>



        {/* LEFT */}

        <div className="field">

          <label>Slip Footer 1</label>

          <input
            name="slipFooter1"
            value={form.slipFooter1}
            onChange={handleChange}
            placeholder="Enter Slip Footer 1"
          />

        </div>

      </div>


      {/* SUBMIT */}

      <div className="submit-area">

        <button className="submit-btn" onClick={handleSubmit}>

          Submit

        </button>

      </div>

    </div>

  );

}