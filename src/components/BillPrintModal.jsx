import React, { useEffect, useState } from "react";
import "../styles/BillPrint.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
export default function BillPrintModal({ booking, onClose }) {
  const [cityName, setCityName] = useState("");
const [stateName, setStateName] = useState("");
const [countryName, setCountryName] = useState("");
const [billNo, setBillNo] = useState("");

const { auth } = useAuth();

const [company, setCompany] = useState(null);
const [bookingSource, setBookingSource] = useState("");
const [businessSource, setBusinessSource] = useState("");

const [roomDetails, setRoomDetails] = useState(null);

  if (!booking) return null;
console.log("booking data",booking);

  const charges = booking.postedCharges || [];

  const roomRent = charges.find(c => c.source === "ROOM_RENT");
  const cgst = charges.find(c => c.chargeHead.includes("CGST"));
  const sgst = charges.find(c => c.chargeHead.includes("SGST"));

  const total =
    (roomRent?.amount || 0) +
    (cgst?.amount || 0) +
    (sgst?.amount || 0);
    const fetchWithAuth = (url, setter) => {
  fetch(url, {
    headers: {
      Authorization: auth.token
    }
  })
    .then(res => res.json())
    .then(data => setter(data))
    .catch(err => console.error(url, err));
};

useEffect(() => {
  if (!booking || !auth?.token) return;

  const headers = { Authorization: auth.token };

  const loadLocationData = async () => {
    try {
      // CITY LIST
      const cityRes = await fetch(
        `${API_URL}/city/list`,
        { headers }
      );
      const cityData = await cityRes.json();

      const city = cityData.data.find(
        c => String(c._id) === String(booking.city)
      );
      setCityName(city?.cityName || "-");

      // STATE LIST
      const stateRes = await fetch(
        `${API_URL}/state`,
        { headers }
      );
      const stateData = await stateRes.json();

      const state = stateData.data.find(
        s => String(s._id) === String(booking.state)
      );
      setStateName(state?.stateName || "-");

      // COUNTRY LIST
      const countryRes = await fetch(
        `${API_URL}/country`,
        { headers }
      );
      const countryData = await countryRes.json();

      const country = countryData.data.find(
        c => String(c._id) === String(booking.country)
      );
      setCountryName(country?.countryName || "-");

    } catch (err) {
      console.error("Location Fetch Error:", err);
    }
  };

  loadLocationData();
}, [booking, auth.token]);
useEffect(() => {
  if (!booking?.company) return;

  fetch(`${API_URL}/company/list`, {
    headers: { Authorization: auth.token }
  })
    .then(res => res.json())
    .then(data => {
      const comp = data.data.find(
        c => String(c._id) === String(booking.company)
      );
      setCompany(comp || null);
    });
}, [booking, auth.token]);
useEffect(() => {
  if (!booking?.bookingSource) return;

  fetch(`${API_URL}/booking-source/list`, {
    headers: { Authorization: auth.token }
  })
    .then(res => res.json())
    .then(data => {
      const src = data.data.find(
        s => String(s._id) === String(booking.bookingSource)
      );
      setBookingSource(src?.name || "-");
    });
}, [booking, auth.token]);
useEffect(() => {
  if (!booking?.businessSource) return;

  fetch(`${API_URL}/business-source/list`, {
    headers: { Authorization: auth.token }
  })
    .then(res => res.json())
    .then(data => {
      const src = data.data.find(
        s => String(s._id) === String(booking.businessSource)
      );
      setBusinessSource(src?.name || "-");
    });
}, [booking, auth.token]);
useEffect(() => {
  if (!booking?.rooms?.[0]?.room) return;

  fetch(`${API_URL}/room-master/list`, {
    headers: { Authorization: auth.token }
  })
    .then(res => res.json())
    .then(data => {
      const room = data.data.find(
        r => String(r._id) === String(booking.rooms[0].room)
      );
      setRoomDetails(room || null);
    });
}, [booking, auth.token]);


   

useEffect(() => {
  if (!booking?._id || !auth?.token) return;

  fetch(
    `${API_URL}/checkin/generate-bill/${booking._id}`,
    {
      method: "POST",
      headers: {
        Authorization: auth.token
      }
    }
  )
    .then(res => res.json())
    .then(data => {
      console.log("data is",data);
      
      setBillNo(data.billNo);
     // 🔥 backend se aaya hua
    })
    .catch(err => {
      console.error("Bill generate error", err);
    });

}, [booking?._id, auth?.token]);
console.log("bill number",billNo);
const handlePrint = () => {

  const roomRentCharge = charges.find(c => c.source === "ROOM_RENT");

  if (!roomRentCharge) {
    alert("⚠ Charge posting not done. Please run Night Audit Charge Posting first.");
    return;
  }

  window.print();
};
  return (
    <div className="bill-overlay">
      <div className="bill-container">

        {/* ================= SCREEN VIEW (IMAGE 1) ================= */}
        <div className="screen-only">

          <div className="bill-header">
            <h3>Bill Print</h3>
            <span onClick={onClose}>✖</span>
          </div>

          <table className="bill-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Particulars</th>
                <th>Debit</th>
                <th>Credit</th>
                <th>Balance</th>
              </tr>
            </thead>
            <tbody>
              {charges.map((c, i) => (
                <tr key={i}>
                  <td>{c.postDate}</td>
                  <td>{c.chargeHead}</td>
                  <td>{c.amount.toFixed(2)}</td>
                  <td>0.00</td>
                  <td>{c.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

  <button onClick={handlePrint}>
  🖨 Bill Print
</button>

        </div>

        {/* ================= PRINT VIEW (IMAGE 2) ================= */}
<div className="print-only invoice">

  {/* ================= HEADER ================= */}
  <div className="inv-top">
    <img src="/logo.png" alt="logo" className="inv-logo" />

    <div className="inv-company">
      <h2>Analysis Demonstration Package</h2>
      <p>A-2039 EWS Awas Vikas Colony, Hanspuram Naubasta</p>
      <p>Kanpur - UTTAR PRADESH - 208021</p>
      <p>Email: support@analysishms.com</p>
      <p>Mobile: 9161380170</p>
      <p>Website: www.analysishms.com</p>
    </div>

    <div className="inv-gst">
      <p><b>GST IN:</b> 09AAPLG8490RIZN</p>
      <p><b>SAC Code:</b> 996311</p>
    </div>
  </div>

  <h3 className="center inv-title">TAX INVOICE</h3>

  {/* ================= BOOKING INFO ================= */}
  <table className="inv-info">
    <tbody>

      <tr>
        <td>Bill No.</td>
<td>{billNo || "-"}</td>

        <td>G.R.C No.</td><td>{booking.folioNo}</td>
        <td>Room No.</td><td>{roomDetails?.roomNo || "-"}</td>

        <td>Invoice Date</td><td>{booking.checkOutDate}</td>
      </tr>
      <tr>
        <td>Pax</td><td>2/0</td>
        <td>Room Type</td><td>{booking.rooms[0]?.roomType}</td>
        <td>Nationality</td><td>{booking.nationality}</td>
      </tr>
      <tr>
        <td>Arrival</td><td>{booking.checkInDate}</td>
        <td>Departure</td><td>{booking.checkOutDate}</td>
        <td>Plan</td><td>CP</td>
      </tr>
    </tbody>
  </table>

  {/* ================= GUEST / COMPANY ================= */}
  <table className="inv-3col">
    <tbody>
      <tr>
        <th>Guest Details</th>
        <th>Company Details</th>
        <th>Traveller Details</th>
      </tr>
      <tr>
      <td>
  Guest Name: {booking.guestFullName}<br />
  City: {cityName || "-"}<br />
  State: {stateName || "-"}<br />
  Country: {countryName || "-"}<br />
  Mobile: {booking.mobile}
</td>

      <td>
  Company: {company?.accountName || "-"}<br />
  GSTIN: {company?.gstin || "-"}<br />
  City: {company?.city || "-"}
</td>

<td>
  Agency: {bookingSource || "-"}<br />
  Business Source: {businessSource || "-"}
</td>

      </tr>
    </tbody>
  </table>

  {/* ================= CHARGES ================= */}
  <table className="inv-charges">
    <thead>
      <tr>
        <th>Date</th>
        <th>Description</th>
        <th>Debit</th>
        <th>Credit</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>{booking.checkOutDate}</td>
        <td>Room Charge</td>
        <td>{roomRent?.amount.toFixed(2)}</td>
        <td>0.00</td>
      </tr>
      <tr>
        <td>{booking.checkOutDate}</td>
        <td>CGST</td>
        <td>{cgst?.amount.toFixed(2)}</td>
        <td>0.00</td>
      </tr>
      <tr>
        <td>{booking.checkOutDate}</td>
        <td>SGST</td>
        <td>{sgst?.amount.toFixed(2)}</td>
        <td>0.00</td>
      </tr>
    </tbody>
  </table>

  {/* ================= TOTAL ================= */}
  <div className="inv-summary">
    <div>
      <p>TOTAL ROOM: ₹ {roomRent?.amount.toFixed(2)}</p>
      <p>CGST: ₹ {cgst?.amount.toFixed(2)}</p>
      <p>SGST: ₹ {sgst?.amount.toFixed(2)}</p>
    </div>
    <div className="inv-net">
      <p>NET AMOUNT</p>
      <h3>₹ {total.toFixed(2)}</h3>
    </div>
  </div>

  <p className="inv-note">PLEASE RETURN YOUR KEY ON DEPARTURE</p>

  <div className="inv-sign">
    <span>Cashier's Signature</span>
    <span>Guest's Signature</span>
  </div>

  <div className="inv-footer">
    Thank You For Honouring Us By Your Visit <br />
    (Subject To Kanpur Jurisdiction)
  </div>

</div>


      </div>
    </div>
  );
}
