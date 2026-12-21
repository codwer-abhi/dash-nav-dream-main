import React, { useEffect, useState } from "react";
import "../styles/PaymentMaster.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function PaymentMaster() {
  const { auth } = useAuth();

 const [formData, setFormData] = useState({
  paymentName: "",
  ledgerAccountId: "",  // ✅ correct field
  acPosting: "",
  nature: "",
});

  const [list, setList] = useState([]);
  const [ledgerList, setLedgerList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
console.log(formData);

  /* ---------------- INPUT CHANGE ---------------- */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /* ---------------- FETCH PAYMENT LIST ---------------- */
  const fetchPayments = async () => {
    try {
      const res = await fetch(`http://localhost:4000/payment-master`, {
        headers: { Authorization: auth.token },
      });
      const data = await res.json();
      console.log("data of list",data.data);
      setList(data.data || []);
      console.log("data of list",list);
      
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  /* ---------------- FETCH LEDGER LIST ---------------- */
  const fetchLedgers = async () => {
    const res = await fetch(`http://localhost:4000/ledger/list`, {
      headers: { Authorization: auth.token },
    });
    const data = await res.json();
    setLedgerList(data.data || []);
  };

  useEffect(() => {
    if (auth.isAuthenticated) {
      fetchPayments();
      fetchLedgers();
    }
  }, [auth.isAuthenticated]);

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async () => {
    if (!formData.paymentName || !formData.ledgerAccountId) {
      return toast.error("Fill all required fields");
    }

    const url = editId
      ? `http://localhost:4000/payment-master/${editId}`
      : `http://localhost:4000/payment-master`;

    const method = editId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: auth.token,
      },
      body: JSON.stringify(formData),
    });

    const data = await res.json();
console.log("formData", formData);
    if (res.ok) {
      toast.success(editId ? "Updated Successfully" : "Created Successfully");
      setFormData({
        paymentName: "",
        ledgerAccountId: "",
        acPosting: "",
        nature: "",
      });
      setEditId(null);
      fetchPayments();
    } else {
      toast.error(data.message);
    }
  };

  /* ---------------- EDIT ---------------- */
  const startEdit = (row) => {
    setEditId(row.id);
    setFormData({
      paymentName: row.paymentName,
      ledgerAccountId: row.ledgerAccountId?.id,
      acPosting: row.acPosting,
      nature: row.nature,
    });
  };

  /* ---------------- DELETE ---------------- */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this payment?")) return;

    await fetch(`http://localhost:4000/payment-master/${id}`, {
      method: "DELETE",
      headers: { Authorization: auth.token },
    });

    fetchPayments();
  };

  /* ---------------- UI ---------------- */
  return (
    <div className="pm-wrapper">
      {/* FORM */}
      <div className="pm-form">
        <div className="row">
          <div>
            <label>Payment Name</label>
            <input
              name="paymentName"
              value={formData.paymentName}
              onChange={handleChange}
            />
          </div>

          <div>
            <label>Ledger Account Name</label>
            <select
              name="ledgerAccountId"
              value={formData.ledgerAccountId}
              onChange={handleChange}
            >
              <option value="">Select</option>
              {ledgerList.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.accountName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="row">
          <div>
            <label>AC Posting</label>
            <select
              name="acPosting"
              value={formData.acPosting}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option value="Detailed">Detailed</option>
              <option value="Summarized">Summarized</option>
            </select>
          </div>

          <div>
            <label>Nature</label>
            <select
              name="nature"
              value={formData.nature}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option value="Cash">Cash</option>
              <option value="Card">Credit Card</option>
              <option value="UPI">UPI</option>
              <option value="Company">Company</option>
              <option value="Room">Room</option>
              <option value="Hold">Hold</option>
            </select>
          </div>
        </div>

        <button onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* TABLE */}
      <div className="pm-table">
        <table>
          <thead>
            <tr>
              <th>Sn.</th>
              <th>Name</th>
              <th>Ac. Name</th>
              <th>AC Posting</th>
              <th>Nature</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6">Loading...</td>
              </tr>
            ) : (
              list.map((row, i) => (
                <tr key={row.id}>
                  <td>{i + 1}</td>
                  <td>{row.paymentName}</td>
                  <td>{row.ledgerAccountId?.accountName || "N/A"}</td>
                  <td>{row.acPosting}</td>
                  <td>{row.nature}</td>
                  <td>
                    <button className="edit" onClick={() => startEdit(row)}>
                      Edit
                    </button>
                    <button
                      className="delete"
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
