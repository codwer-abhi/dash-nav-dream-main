import React, { useState, useEffect } from "react";
import "../styles/AdvanceChargeModal.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function AdvanceChargeModal({
  isOpen,
  onClose,
  booking,
  onSuccess,
}) {
  const { auth } = useAuth();

  const [loading, setLoading] = useState(false);
  const [paymentList, setPaymentList] = useState([]);

  const [form, setForm] = useState({
    vrDate: "",
    time: "",
    chargePayment: "",
    amount: "",
    narration: "",
    printReceipt: true,
  });

  // ✅ Auto fill date & time
 useEffect(() => {
  if (!isOpen || !booking) return;

  setForm((prev) => ({
    ...prev,
    vrDate: formatDate(booking.checkInDate),
    time:
      booking.checkInTime ||
      new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
  }));
}, [isOpen, booking]);
const formatDate = (date) => {
  if (!date) return "";

  const d = new Date(date);

  if (isNaN(d.getTime())) return "";

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};
  // ✅ Fetch payment master
  useEffect(() => {
    if (!isOpen || !auth?.token) return;

    const fetchPayments = async () => {
      try {
        const res = await fetch(`http://localhost:4000/payment-master`, {
          headers: { Authorization: auth.token },
        });
        const data = await res.json();
        setPaymentList(data.data || []);
      } catch (err) {
        console.log(err);
      }
    };

    fetchPayments();
  }, [isOpen, auth?.token]);

  // ❗ Hooks ke baad safe return
  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async () => {
    if (!form.chargePayment || !form.amount) {
      return toast.error("Charge / Payment and Amount required");
    }

    try {
      setLoading(true);

      const res = await fetch(
        `http://localhost:4000/checkin/${booking.folioNo}/advance-charge`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: auth.token,
          },
          body: JSON.stringify(form),
        }
      );
console.log("folio data",booking.folioNo);

      const data = await res.json();

      if (res.ok) {
        toast.success("Advance Charge Added");
        onSuccess(Number(form.amount));
        onClose();
      } else {
        toast.error(data.message || "Failed");
      }
    } catch (err) {
      console.log(err);
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ac-overlay">
      {booking && (
        <div className="ac-modal">
          <div className="ac-header">
            <h3>
              Advance Charge For: <span>{booking.guestFullName}</span>
            </h3>
            <div className="ac-right">
              <span>Folio No.: {booking.folioNo}</span>
              <button onClick={onClose}>×</button>
            </div>
          </div>

          <div className="ac-body">
            <div className="ac-row">
              <div>
                <label>Vr Date</label>
                <input value={form.vrDate} readOnly />
              </div>

              <div>
                <label>Time</label>
                <input value={form.time} readOnly />
              </div>

              <div>
                <label>Charge / Payment</label>
                <select
                  name="chargePayment"
                  value={form.chargePayment}
                  onChange={handleChange}
                >
                  <option value="">Select</option>
                  {paymentList.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.paymentName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>Amount</label>
                <input
                  name="amount"
                  value={form.amount}
                  onChange={handleChange}
                  placeholder="Enter Amt."
                />
              </div>
            </div>

            <div className="ac-row single">
              <label>Narration</label>
              <input
                name="narration"
                value={form.narration}
                onChange={handleChange}
              />
            </div>

            <div className="ac-footer">
              <label className="print">
                <input
                  type="checkbox"
                  name="printReceipt"
                  checked={form.printReceipt}
                  onChange={handleChange}
                />
                Print Receipt
              </label>

              <button
                className="submit-btn"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? "Saving..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
