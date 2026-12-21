import React, { useEffect, useState } from "react";
import "../styles/RoomInclusion.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
export default function RoomInclusionModal({ onClose, onSave }) {
  const { auth } = useAuth();
  const [rows, setRows] = useState([]);

  // 🔥 Fetch Charge Master
 useEffect(() => {
  fetch(`http://localhost:4000/charge-master/list`, {
    headers: { Authorization: auth.token }
  })
    .then(res => res.json())
    .then(data => {
      const charges = data.data || []; // filter removed
      setRows(
        charges.map(ch => ({
          chargeMaster: ch.id,
          chargeName: ch.chargeName,
          amount: ch.saleRate || 0,
          chargePost: ""   // "", "DAILY", "ONCE"
        }))
      );
    })
    .catch(err => console.log(err));
}, [auth.token]);


  const handleChange = (i, field, value) => {
    const updated = [...rows];
    updated[i][field] = value;
    setRows(updated);
  };
console.log(rows);

  const handleSave = () => {
    const filtered = rows.filter(r => Number(r.amount) > 0);
    onSave(filtered);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <h3>Room Inclusion</h3>

        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Amount</th>
              <th>Charge Post</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                <td>
                  <input value={row.chargeName} disabled />
                </td>
                <td>
                  <input
                    type="number"
                    value={row.amount}
                    onChange={e =>
                      handleChange(i, "amount", e.target.value)
                    }
                  />
                </td>
                <td>
                  <select
  value={row.chargePost}
  onChange={e =>
    handleChange(i, "chargePost", e.target.value)
  }
>
  <option value="">Select</option>
  <option value="DAILY">Daily</option>
  <option value="ONCE">Once</option>
</select>

                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="modal-actions">
          <button onClick={onClose}>Close</button>
          <button onClick={handleSave}>Save</button>
        </div>
      </div>
    </div>
  );
}
