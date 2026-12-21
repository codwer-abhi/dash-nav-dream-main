import React, { useEffect, useState } from "react";
import "../styles/BillSettleModal.css";
import { useAuth } from "./authcontext";
import toast from "react-hot-toast";
import API_URL from "../utils/apiUrl.jsx";

export default function BillSettleModal({ isOpen, onClose, booking, onSuccess }) {
  const { auth } = useAuth();

  const [paymentMasters, setPaymentMasters] = useState([]);
  const [rows, setRows] = useState([]);

  const [form, setForm] = useState({
    vrDate: new Date().toISOString().slice(0, 10),
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    chargePayment: "",
    chargePaymentName: "",
    amount: "",
    narration: ""
  });

  if (!isOpen || !booking) return null;

  // ================= FETCH PAYMENT MASTER =================
  useEffect(() => {
    fetch(`http://localhost:4000/payment-master`, {
      headers: { Authorization: auth.token }
    })
      .then(res => res.json())
      .then(data => setPaymentMasters(data.data || []))
      .catch(console.error);
  }, []);

  // ================= TOTAL CALCULATIONS =================

  const postedTotal = (booking.postedCharges || []).reduce(
    (sum, c) => sum + (Number(c.amount) || 0),
    0
  );

  const inclusionTotal = (booking.roomInclusions || []).reduce(
    (sum, inc) => {
      if (inc.chargePost === "ONCE") {
        return inc.posted ? sum + Number(inc.amount || 0) : sum;
      }
      if (inc.chargePost === "DAILY") {
        return sum + Number(inc.amount || 0);
      }
      return sum;
    },
    0
  );

  const totalAmount = postedTotal + inclusionTotal;

  const paidAmount = (booking.advanceCharges || []).reduce(
    (sum, a) => sum + Number(a.amount || 0),
    0
  );

  const settledAmount = rows.reduce(
    (sum, r) => sum + Number(r.amount || 0),
    0
  );

  const balance = Number(
    (totalAmount - paidAmount - settledAmount).toFixed(2)
  );

  // ================= AUTO FILL AMOUNT =================
  useEffect(() => {
    if (!isOpen) return;

    setForm(prev => ({
      ...prev,
      amount: balance > 0 ? balance : ""
    }));
  }, [balance, isOpen]);

  // ================= ADD ROW =================
  const addRow = () => {
    if (!form.chargePayment || !form.amount) {
      toast.error("Payment type & amount required");
      return;
    }

    if (Number(form.amount) > balance) {
      toast.error("Amount cannot exceed balance");
      return;
    }

    setRows([
      ...rows,
      {
        paymentType: form.chargePaymentName,
        paymentId: form.chargePayment,
        amount: Number(form.amount),
        narration: form.narration,
        vrDate: form.vrDate,
        time: form.time
      }
    ]);

    setForm(prev => ({
      ...prev,
      amount: "",
      narration: ""
    }));
  };

  // ================= SUBMIT =================
  const submitSettlement = async () => {
    if (Math.abs(balance) > 0.01) {
      toast.error("Balance must be zero before submit");
      return;
    }
if (rows.length === 0) {
  toast.error("Please add at least one payment");
  return;
}
    const payments = rows.map(r => ({
      date: r.vrDate,
      time: r.time,
      mode: r.paymentId,
      amount: r.amount,
      narration: r.narration
    }));

    const res = await fetch(
      `http://localhost:4000/checkin/settle-bill/${booking.id}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: auth.token
        },
        body: JSON.stringify({ payments })
      }
    );

    const data = await res.json();
    console.log("Data:", data);

    if (!res.ok) {
      toast.error(data.message);
      return;
    }

    toast.success("Bill settled successfully ✅");
    onSuccess();
    onClose();
  };

  // ================= UI =================
  return (
    <div className="bs-overlay">
      <div className="bs-modal">

        {/* HEADER */}
        <div className="bs-header">
          <h3>
            Bill Settlement For: <span>{booking.guestFullName}</span>
          </h3>
          <div>
            Folio No.: <b>{booking.folioNo}</b>
            <span className="bs-close" onClick={onClose}>✖</span>
          </div>
        </div>

        {/* FORM */}
        <div className="bs-form">
          <input type="date" value={form.vrDate} disabled />
          <input type="text" value={form.time} disabled />

          <select
            value={form.chargePayment}
            onChange={e => {
              const id = e.target.value;
              const payment = paymentMasters.find(p => p.id === id);

              setForm({
                ...form,
                chargePayment: id,
                chargePaymentName: payment?.paymentName || ""
              });
            }}
          >
            <option value="">Select</option>
            {paymentMasters.map(p => (
              <option key={p.id} value={p.id}>
                {p.paymentName}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Enter Amt."
            value={form.amount}
            max={balance}
            onChange={e =>
              setForm({
                ...form,
                amount: Math.min(Number(e.target.value), balance)
              })
            }
          />
        </div>

        <input
          className="bs-narration"
          placeholder="Enter Narration"
          value={form.narration}
          onChange={e => setForm({ ...form, narration: e.target.value })}
        />

        <button className="bs-add-btn" onClick={addRow}>Add</button>

        {/* TABLE */}
        <div className="bs-table">
          <div className="bs-table-header">Payment/Charge Details</div>

          <table>
            <thead>
              <tr>
                <th>Sno.</th>
                <th>Payment Type</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{r.paymentType}</td>
                  <td>{r.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* SUMMARY */}
          <div className="bs-summary">
            <div>Total Amount <b>{totalAmount.toFixed(2)}</b></div>
            <div>Paid Amount <b>{paidAmount.toFixed(2)}</b></div>
            <div className="balance">
              Balance <b>{Math.abs(balance).toFixed(2)}</b>
            </div>
          </div>
        </div>

        <button className="bs-submit" onClick={submitSettlement}>
          💾 Submit
        </button>

      </div>
    </div>
  );
}