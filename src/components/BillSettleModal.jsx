import React, { useEffect, useState } from "react";
import "../styles/BillSettleModal.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
export default function BillSettleModal({ isOpen, onClose, booking, onSuccess }) {
  const { auth } = useAuth();

  const [paymentMasters, setPaymentMasters] = useState([]);
  const [rows, setRows] = useState([]);
console.log("rows",rows);

const [form, setForm] = useState({
  vrDate: new Date().toISOString().slice(0, 10),
  time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  chargePayment: "",
  chargePaymentName: "",   // ✅ ADD THIS
  amount: "",
  narration: ""
});


  if (!isOpen || !booking) return null;

  // ================= FETCH PAYMENT MASTER =================
  useEffect(() => {
    fetch(`${API_URL}/payment-master`, {
      headers: { Authorization: auth.token }
    })
      .then(res => res.json())
      .then(data => setPaymentMasters(data.data || []))
      .catch(console.error);
  }, []);

  // ================= TOTAL CALCULATIONS =================
  const totalAmount = booking.postedCharges?.reduce(
    (s, c) => s + Number(c.amount || 0), 0
  );

  const paidAmount = booking.advanceCharges?.reduce(
    (s, a) => s + Number(a.amount || 0), 0
  );

  const settledAmount = rows.reduce(
    (s, r) => s + Number(r.amount || 0), 0
  );

  const balance = Number(
  (totalAmount - paidAmount - settledAmount).toFixed(2)
);


  // ================= ADD ROW =================
  const addRow = () => {
    if (!form.chargePayment || !form.amount) {
      alert("Payment type & amount required");
      return;
    }
setRows([
  ...rows,
  {
    paymentType: form.chargePaymentName, // ✅ DIRECT
    paymentId: form.chargePayment,
    amount: Number(form.amount),
    narration: form.narration,
    vrDate: form.vrDate,
    time: form.time
  }
]);


    setForm({ ...form, amount: "", narration: "" });
  };

  // ================= SUBMIT =================
  const submitSettlement = async () => {
    if (Math.abs(balance) > 0.01) {
  alert("Balance must be zero before submit");
  return;
}

    const payments = rows.map(r => ({
      date: r.vrDate,
      time: r.time,
      mode: r.paymentType,
      amount: r.amount,
      narration: r.narration
    }));

    const res = await fetch(
      `${API_URL}/checkin/settle-bill/${booking._id}`,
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

    if (!res.ok) {
      alert(data.message);
      return;
    }

    alert("Bill settled successfully ✅");
    onSuccess();
    onClose();
  };
console.log("rows data",rows);
console.log("booking data",booking._id);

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
    const payment = paymentMasters.find(p => p._id === id);

    setForm({
      ...form,
      chargePayment: id,
      chargePaymentName: payment?.paymentName || "",
      amount: payment?.amount || ""   // agar auto amount chahiye
    });
  }}
>
  <option value="">Select</option>
  {paymentMasters.map(p => (
    <option key={p._id} value={p._id}>
      {p.paymentName}
    </option>
  ))}
</select>


          <input
            type="number"
            placeholder="Enter Amt."
            value={form.amount}
            onChange={e => setForm({ ...form, amount: e.target.value })}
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
