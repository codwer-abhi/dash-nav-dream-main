import React, { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
export default function OutletList({ onEdit }) {
  const { auth } = useAuth(); // ✅ context token
  const [outlets, setOutlets] = useState([]);
  const [qrId, setQrId] = useState(null);

  /* ================= GET OUTLETS ================= */
 const fetchOutlets = async () => {
  const res = await fetch("http://localhost:4000/outlet/", {
    headers: { Authorization: auth.token }
  });

  const result = await res.json();
  setOutlets(result.data); // ⭐ FIX
};


  useEffect(() => {
    if (auth?.token) fetchOutlets();
  }, [auth]);

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this outlet?")) return;

    await fetch(`${API_URL}/outlet/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: auth.token
      }
    });

    fetchOutlets();
  };

  /* ================= QR DOWNLOAD ================= */
  const downloadQR = (id) => {
    const canvas = document.getElementById(`qr-${id}`);
    const pngUrl = canvas
      .toDataURL("image/png")
      .replace("image/png", "image/octet-stream");

    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = `outlet-${id}.png`;
    link.click();
  };

  return (
    <div className="box">
      <h3>OUTLET LIST</h3>

      <table className="outlet-table">
        <thead>
          <tr>
            <th>Sn.</th>
            <th>Name</th>
            <th>Short Name</th>
            <th>Nature</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {outlets.map((o, i) => (
            <tr key={o._id}>
              <td>{i + 1}</td>
              <td>{o.outletName}</td>
              <td>{o.shortName}</td>
              <td>{o.outletNature}</td>

              <td className="action">
                <button className="edit" onClick={() => onEdit(o)}>
                  ✏️ Edit
                </button>

                <button
                  className="delete"
                  onClick={() => handleDelete(o._id)}
                >
                  🗑 Delete
                </button>

                <button className="qr" onClick={() => setQrId(o._id)}>
                  📱 QR Code
                </button>

                {qrId === o._id && (
                  <div className="qr-box">
                   <QRCodeCanvas
  id={`qr-${o._id}`}
  value={`https://axisitinfo.com/outlet/${o._id}`}
  size={120}
/>

                    <button onClick={() => downloadQR(o._id)}>
                      Download
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
