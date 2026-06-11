import React, { useEffect, useState, useMemo } from "react";
import "../styles/RoomStatus.css";
import { useAuth } from "./authcontext";
import ProfileChangeModal from "./ProfileChangeModal";
import AdvanceChargeModal from "./AdvanceChargeModal";
import BillPrintingSetup from "./BillPrintModal";
import BillSettleModal from "./BillSettleModal";
import API_URL from "../utils/apiUrl.jsx";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import GuestLedgerModal from "./GuestLedgerModal";
export default function RoomStatus() {
  const { auth } = useAuth();

const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [checkins, setCheckins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null); // sidebar data
  const [showSidebar, setShowSidebar] = useState(false);
const [open, setOpen] = useState(false);
const [openAdvance, setOpenAdvance] = useState(false);
const [openBill, setOpenBill] = useState(false);
const [openSettle, setOpenSettle] = useState(false);
const [openLedger, setOpenLedger] = useState(false);
  const [startDate, setStartDate] = useState(null);
 
  const daysToShow = 12;
const isBillGenerated = selectedBooking?.billGenerated || false;
useEffect(() => {
  const loadBusinessDate = async () => {
    try {
      const res = await fetch(`${API_URL}/night-audit/business-date`, {
        headers: {
          Authorization: auth.token
        }
      });

      const data = await res.json();

      if (res.ok && data.businessDate) {
        setStartDate(new Date(data.businessDate));
      }
    } catch (err) {
      console.error("Business date fetch error", err);
    }
  };

  if (auth?.token) {
    loadBusinessDate();
  }
}, [auth.token]);
  // ---------- DATE RANGE ----------
const dates = useMemo(() => {
  if (!startDate) return [];

  const arr = [];
  for (let i = 0; i < daysToShow; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    arr.push(d);
  }
  return arr;
}, [startDate, daysToShow]);
  // ---------- FETCH ROOM MASTER ----------
  const fetchRooms = async () => {
    try {
      const res = await fetch(`${API_URL}/room-master/list`, {
        headers: { Authorization: auth.token },
      });
      const data = await res.json();
      setRooms(data.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  // ---------- FETCH CHECK-INS ----------
const fetchCheckins = async () => {
  try {
    const res = await fetch(`${API_URL}/checkin/my-checkins`, {
      headers: { Authorization: auth.token },
    });

    const data = await res.json();

    setCheckins(data.data || []);

    return data.data || []; // ✅ important
  } catch (err) {
    console.log(err);
    return [];
  }
};
console.log("checkins data",checkins);

  useEffect(() => {
    if (auth.isAuthenticated) {
      Promise.all([fetchRooms(), fetchCheckins()]).then(() =>
        setLoading(false)
      );
    }
  }, [auth.isAuthenticated]);
const formatDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

  // ---------- FIND ROOM STATUS & BOOKING ----------
const getRoomBooking = (roomId, date) => {
  const formatted = formatDate(date);

  return checkins.find(
    (b) =>
      !b.isCheckedOut &&
      b.rooms?.some((r) => String(r.room) === String(roomId)) &&
      formatted >= b.checkInDate &&
      formatted < b.checkOutDate
  );
};

  // ---------- GROUP ROOMS BY CATEGORY ----------
const categories = useMemo(() => {
  const catObj = {};
  rooms.forEach((r) => {
    const cat = r.roomCategory?.roomType || "Other";
    if (!catObj[cat]) catObj[cat] = [];
    catObj[cat].push(r);
  });
  return catObj;
}, [rooms]);
console.log("CATEGORIES",categories);
console.log("ROOMS",rooms);
  // ---------- OPEN SIDEBAR ----------
  const openSidebar = (booking) => {
    setSelectedBooking(booking);
    setShowSidebar(true);
  };
console.log("selectedbooking",selectedBooking)
const closeSidebar = () => {
  setShowSidebar(false);
  setSelectedBooking(null);
};

// 🔥 TOTAL FROM CHARGE POSTING
const calculateTotal = (booking) => {
  if (!booking) return 0;

  // 🔹 Posted Charges
  const postedTotal = (booking.postedCharges || []).reduce(
    (sum, c) => sum + (Number(c.amount) || 0),
    0
  );

  // 🔹 Room Inclusions (ONLY include valid ones)
  const inclusionTotal = (booking.roomInclusions || []).reduce(
    (sum, inc) => {
      // ✅ ONCE → sirf tab add karo jab posted ho
      if (inc.chargePost === "ONCE") {
        return inc.posted ? sum + (Number(inc.amount) || 0) : sum;
      }

      // ✅ DAILY → always include
      if (inc.chargePost === "DAILY") {
        return sum + (Number(inc.amount) || 0);
      }

      return sum;
    },
    0
  );

  return postedTotal + inclusionTotal;
};
// 💰 PAID FROM ADVANCE CHARGES
const calculatePaid = (booking) => {
  if (!booking || !booking.advanceCharges) return 0;

  return booking.advanceCharges.reduce(
    (sum, a) => sum + (Number(a.amount) || 0),
    0
  );
};

const handleBillCancel = async () => {
  if (!selectedBooking) return;

  const reason = window.prompt("Enter bill cancel reason:");
  if (!reason) return;

  try {
    const res = await fetch(
      `${API_URL}/checkin/cancel-bill/${selectedBooking._id}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: auth.token
        },
        body: JSON.stringify({ reason })
      }
    );

    const data = await res.json();

    if (!res.ok) {
      toast.error(data.message || "Bill cancel failed");
      return;
    }

    toast.success("Bill cancelled successfully ✅");

    // 🔥 UI refresh
    setShowSidebar(false);
    setSelectedBooking(null);
    fetchCheckins();

  } catch (err) {
    console.error(err);
    toast.error("Server error");
  }
};
const refreshAndRedirect = async () => {
  const updatedCheckins = await fetchCheckins();

  if (selectedBooking) {
    const updatedBooking = updatedCheckins.find(
      (b) => b._id === selectedBooking._id
    );

    if (updatedBooking) {
      // ✅ sidebar data refresh
      setSelectedBooking(updatedBooking);

      // ✅ advance modal close
      setOpenAdvance(false);

      // ✅ bill modal auto open
      setOpenBill(true);
    }
  }
};
  return (
    <div className="room-status-wrapper">

      {/* SIDEBAR */}
      {/* SIDEBAR */}
{showSidebar && selectedBooking && (
  <div className="rs-sidebar">

    {/* HEADER */}
    <div className="rs-header">
      <div className="rs-header-left">
        <h3>
  {selectedBooking.rooms?.some(r => r.leader === "Yes") && <span className="leader-crown">👑</span>}
  {selectedBooking.guestFullName}
</h3>

        <p>📞 {selectedBooking.mobile}</p>
      </div>
      <span className="rs-close-btn" onClick={closeSidebar}>✖</span>
    </div>

    {/* ACTION BUTTONS */}
    <div className="rs-actions">
      <button onClick={() => setOpen(true)}>Change Profile</button>


     <button className="btn-outline">
<select
  onChange={(e) => {
    const value = e.target.value;

    if (value === "advance-charge") setOpenAdvance(true);
    if (value === "generate-invoice") setOpenBill(true);
    if (value === "bill-cancel") handleBillCancel();
    if (value === "bill-settle") setOpenSettle(true);
    if (value === "guest-ledger") setOpenLedger(true); // 👈 ADD

    e.target.value = "";
  }}
>

  <option value="">More Actions</option>

  {/* 🔹 BILL NOT GENERATED */}
  {!isBillGenerated && (
    <>
      <option value="advance-charge">Advance Charge</option>
      <option value="generate-invoice">Print / Generate Bill</option>
      <option value="guest-ledger">Guest Ledger</option>
    </>
  )}

  {/* 🔹 BILL GENERATED */}
  {isBillGenerated && (
    <>
      <option value="guest-ledger">Guest Ledger</option>
      <option value="bill-cancel">Bill Cancel</option>
      <option value="bill-settle">Bill Settle</option>
    </>
  )}
</select>


</button>

    </div>

    {/* BASIC INFO */}
    <div className="rs-card">
      <div className="rs-row">
        <span>Folio No:</span>
        <b>{selectedBooking.folioNo || "—"}</b>
      </div>

      <div className="rs-row">
        <span>Adults:</span>
        <b>{selectedBooking.rooms.reduce((t, r) => t + (r.adult || 0), 0)}</b>
      </div>

      <div className="rs-row">
        <span>Children:</span>
        <b>{selectedBooking.rooms.reduce((t, r) => t + (r.child || 0), 0)}</b>
      </div>
    </div>

    {/* STAY INFO */}
    <div className="rs-card">
      <div className="rs-row"><span>Check-in Date:</span><b>{selectedBooking.checkInDate}</b></div>
      <div className="rs-row"><span>Exp. Departure:</span><b>{selectedBooking.checkOutDate}</b></div>
      <div className="rs-row"><span>Room Type:</span><b>{selectedBooking.rooms.map(r => r.roomType).join(", ")}</b></div>
      <div className="rs-row">
  <span>Room No:</span>
  <b>
    {selectedBooking.rooms
      .map((r) => {
        const rm = rooms.find(x => String(x._id) === String(r.room));
        return rm?.roomNo;
      })
      .join(", ")}
  </b>
</div>
<div className="rs-row">
  <span>Rate Plan:</span>
  <b>
    {selectedBooking.rooms
      .map((r) => r.plans?.planName)
      .join(", ")}
  </b>
</div>
      <div className="rs-row"><span>Room Rate:</span><b>₹ {selectedBooking.rooms.map(r => r.rateRs).join(", ")}</b></div>

      <div className="rs-row"><span>Pick Up / Drop:</span><b>{selectedBooking.pickupDrop || "—"}</b></div>
      <div className="rs-row"><span>Remarks:</span><b>{selectedBooking.remarks || "—"}</b></div>
    </div>

    {/* BILL SUMMARY */}
   <div className="rs-summary">
  <div>
    <span>Total</span>
    <b>₹ {calculateTotal(selectedBooking).toFixed(2)}</b>
  </div>

  <div>
    <span>Paid</span>
    <b>₹ {calculatePaid(selectedBooking).toFixed(2)}</b>
  </div>

  <div className="balance">
    <span>Balance</span>
    <b>
      ₹ {(
        calculateTotal(selectedBooking) -
        calculatePaid(selectedBooking)
      ).toFixed(2)}
    </b>
  </div>
</div>


  </div>
)}

      {loading || !startDate ? (
        <div className="loading">Loading...</div>
      ) : (
        <>
          {/* HEADER DATES */}
          <div className="rs-header-row">
            <div className="rs-room-col-title">Rooms</div>
            <div className="rs-date-row">
              {dates.map((d, i) => (
                <div key={i} className="rs-date-box">
                  <div>{d.toLocaleString("en-US", { month: "short" })}</div>
                  <div>{d.getDate()}</div>
                  <div>{d.toLocaleString("en-US", { weekday: "short" })}</div>
                </div>
              ))}
            </div>
          </div>
              <ProfileChangeModal
  isOpen={open}
  onClose={() => setOpen(false)}
/>
<AdvanceChargeModal
  isOpen={openAdvance}
  onClose={() => setOpenAdvance(false)}
  booking={selectedBooking}
  onSuccess={() => {
    refreshAndRedirect();
  }}
/>
{openBill && selectedBooking && (
<BillPrintingSetup
  key={
    selectedBooking._id +
    (selectedBooking.postedCharges?.length || 0) +
    (selectedBooking.advanceCharges?.length || 0)
  }
  isOpen={openBill}
  onClose={() => setOpenBill(false)}
  booking={selectedBooking}
  onRefresh={refreshAndRedirect}
/>
)}

{openSettle && selectedBooking && (
  <BillSettleModal
    isOpen={openSettle}
    onClose={() => setOpenSettle(false)}
    booking={selectedBooking}
    onSuccess={() => {
      fetchCheckins();       // refresh data
      setShowSidebar(false); // optional
    }}
  />
)}
{openLedger && selectedBooking && (
  <GuestLedgerModal
    isOpen={openLedger}
    onClose={() => setOpenLedger(false)}
    booking={selectedBooking}
  />
)}


          {/* CATEGORY + ROOMS */}
          {Object.keys(categories).map((cat, idx) => (
            <div key={idx} className="rs-category-block">
              <div className="rs-category-title">{cat}</div>

              {categories[cat].map((room) => (
                <div key={room._id} className="rs-room-row">
                  <div className="rs-room-no">{room.roomNo}</div>

                  <div className="rs-room-grid">
                    {dates.map((d, i) => {
                      const booking = getRoomBooking(room._id, d);


                      return (
<div
  className={`rs-cell
    ${booking ? "rs-booked" : ""}
    ${booking?.billGenerated ? "rs-bill-generated" : ""}
    ${booking?.billCancelled ? "rs-bill-cancelled" : ""}
  `}
  onClick={() => booking && openSidebar(booking)}
>



   {booking && (
 <span
  className={`rs-guest-name ${
    booking.billGenerated ? "bill-generated" : ""
  }`}
>
  {booking.rooms.some(
    (r) => String(r.room) === String(room._id) && r.leader === "Yes"
  ) && <span className="leader-crown">👑</span>}
  {booking.guestFullName}
</span>

)}



                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
