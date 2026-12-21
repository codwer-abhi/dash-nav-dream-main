import React, { useEffect, useState, useMemo, useCallback } from "react";
import "../styles/RoomStatus.css";

import { useAuth } from "./authcontext";
import ProfileChangeModal from "./ProfileChangeModal";
import AdvanceChargeModal from "./AdvanceChargeModal";
import BillPrintingSetup from "./BillPrintModal";
import BillSettleModal from "./BillSettleModal";
import GuestLedgerModal from "./GuestLedgerModal";

import toast from "react-hot-toast";

export default function RoomStatus() {
  const { auth } = useAuth();

  // =====================================================
  // STATE
  // =====================================================

  const [rooms, setRooms] = useState([]);
  const [checkins, setCheckins] = useState([]);

  const [loading, setLoading] = useState(true);

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showSidebar, setShowSidebar] = useState(false);

  const [open, setOpen] = useState(false);
  const [openAdvance, setOpenAdvance] = useState(false);
  const [openBill, setOpenBill] = useState(false);
  const [openSettle, setOpenSettle] = useState(false);
  const [openLedger, setOpenLedger] = useState(false);

  const [startDate, setStartDate] = useState(null);

  const daysToShow = 12;

  // =====================================================
  // BILL STATUS
  // =====================================================

  const isBillGenerated =
    Number(selectedBooking?.billGenerated || 0) === 1;

  // =====================================================
  // HELPER - FORMAT DATE
  // =====================================================

  const formatDate = useCallback((date) => {
    if (!date) return "";

    const d = new Date(date);

    if (Number.isNaN(d.getTime())) {
      return "";
    }

    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${y}-${m}-${day}`;
  }, []);

  // =====================================================
  // HELPER - API DATE TO LOCAL YYYY-MM-DD
  // =====================================================

  const normalizeApiDate = useCallback((value) => {
    if (!value) return "";

    const d = new Date(value);

    if (Number.isNaN(d.getTime())) {
      return String(value).substring(0, 10);
    }

    return formatDate(d);
  }, [formatDate]);

  // =====================================================
  // GET BUSINESS DATE
  // =====================================================

  useEffect(() => {
    const loadBusinessDate = async () => {
      if (!auth?.token) return;

      try {
        const res = await fetch(
          "http://localhost:4000/night-audit/business-date",
          {
            headers: {
              Authorization: auth.token,
            },
          }
        );

        const data = await res.json();

        console.log("BUSINESS DATE RESPONSE:", data);

        if (res.ok && data.businessDate) {
          setStartDate(new Date(data.businessDate));
        }
      } catch (err) {
        console.error("Business date fetch error:", err);
      }
    };

    loadBusinessDate();
  }, [auth?.token]);

  // =====================================================
  // DATE RANGE
  // =====================================================

  const dates = useMemo(() => {
    if (!startDate) return [];

    const arr = [];

    for (let i = 0; i < daysToShow; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);

      arr.push(d);
    }

    return arr;
  }, [startDate]);

  // =====================================================
  // FETCH ROOMS
  // =====================================================

  const fetchRooms = useCallback(async () => {
    if (!auth?.token) return [];

    try {
      const res = await fetch(
        "http://localhost:4000/room-master/list",
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const data = await res.json();

      console.log("ROOM MASTER RESPONSE:", data);

      if (!res.ok) {
        throw new Error(
          data.message || "Failed to fetch rooms"
        );
      }

      const roomData = Array.isArray(data.data)
        ? data.data
        : [];

      setRooms(roomData);

      return roomData;
    } catch (err) {
      console.error("FETCH ROOMS ERROR:", err);

      toast.error("Rooms load nahi ho paaye");

      setRooms([]);

      return [];
    }
  }, [auth?.token]);

  // =====================================================
  // NORMALIZE CHECKIN
  // =====================================================

  const normalizeCheckin = useCallback(
    (checkin) => {
      const guests = Array.isArray(checkin.guests)
        ? checkin.guests
        : [];

      const apiRooms = Array.isArray(checkin.rooms)
        ? checkin.rooms
        : [];

      const mainGuest = guests[0] || {};

      return {
        ...checkin,

        // -----------------------------
        // GUEST DATA
        // -----------------------------

        guestFullName:
          mainGuest.guestFullName ||
          checkin.guestFullName ||
          "Guest",

        mobile:
          mainGuest.mobile ||
          checkin.mobile ||
          "",

        email:
          mainGuest.email ||
          checkin.email ||
          "",

        guestTitle:
          mainGuest.guestTitle ||
          checkin.guestTitle ||
          "",

        city:
          mainGuest.city ||
          checkin.city ||
          "",

        state:
          mainGuest.state ||
          checkin.state ||
          "",

        country:
          mainGuest.country ||
          checkin.country ||
          "",

        nationality:
          mainGuest.nationality ||
          checkin.nationality ||
          "",

        // -----------------------------
        // DATES
        // -----------------------------

        normalizedCheckInDate:
          normalizeApiDate(checkin.checkInDate),

        normalizedCheckOutDate:
          normalizeApiDate(checkin.checkOutDate),

        // -----------------------------
        // ROOMS
        // -----------------------------

        rooms: apiRooms.map((room) => ({
          ...room,

          // API has roomId
          room: room.roomId,

          // API has planName directly
          planName:
            room.planName ||
            "",

          // Keep both formats
          plans: {
            planName:
              room.planName ||
              "",
          },
        })),

        // -----------------------------
        // FLAGS
        // -----------------------------

        isCheckedOut:
          Number(checkin.isCheckedOut || 0),

        billGenerated:
          Number(checkin.billGenerated || 0),

        billCancelled:
          Number(checkin.billCancelled || 0),

        billSettled:
          Number(checkin.billSettled || 0),
      };
    },
    [normalizeApiDate]
  );

  // =====================================================
  // FETCH CHECKINS
  // =====================================================

  const fetchCheckins = useCallback(async () => {
    if (!auth?.token) return [];

    try {
      console.log(
        "CALLING CHECKIN API:",
        "http://localhost:4000/checkin/my-checkins"
      );

      const res = await fetch(
        "http://localhost:4000/checkin/my-checkins",
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const data = await res.json();

      console.log("CHECKIN API RESPONSE:", data);

      if (!res.ok) {
        throw new Error(
          data.message || "Failed to fetch checkins"
        );
      }

      const rawCheckins = Array.isArray(data.data)
        ? data.data
        : [];

      const normalizedCheckins =
        rawCheckins.map(normalizeCheckin);

      console.log(
        "NORMALIZED CHECKINS:",
        normalizedCheckins
      );

      setCheckins(normalizedCheckins);

      return normalizedCheckins;
    } catch (err) {
      console.error("FETCH CHECKINS ERROR:", err);

      toast.error("Check-in data load nahi ho raha");

      setCheckins([]);

      return [];
    }
  }, [auth?.token, normalizeCheckin]);

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    if (!auth?.isAuthenticated || !auth?.token) {
      return;
    }

    const loadData = async () => {
      setLoading(true);

      await Promise.all([
        fetchRooms(),
        fetchCheckins(),
      ]);

      setLoading(false);
    };

    loadData();
  }, [
    auth?.isAuthenticated,
    auth?.token,
    fetchRooms,
    fetchCheckins,
  ]);

  // =====================================================
  // DEBUG
  // =====================================================

  useEffect(() => {
    console.log("CURRENT ROOMS:", rooms);
  }, [rooms]);

  useEffect(() => {
    console.log("CURRENT CHECKINS:", checkins);
  }, [checkins]);

  // =====================================================
  // GROUP ROOMS BY CATEGORY
  // =====================================================

  const categories = useMemo(() => {
    const catObj = {};

    rooms.forEach((room) => {
      const category =
        room.roomCategory?.roomType ||
        room.roomType ||
        "Other";

      if (!catObj[category]) {
        catObj[category] = [];
      }

      catObj[category].push(room);
    });

    return catObj;
  }, [rooms]);

  // =====================================================
  // FIND BOOKING FOR ROOM + DATE
  // =====================================================

  const getRoomBooking = useCallback(
    (roomId, date) => {
      const targetDate = formatDate(date);

      if (!targetDate) {
        return null;
      }

      const booking = checkins.find((booking) => {
        // -----------------------------------------------
        // CHECKOUT
        // -----------------------------------------------

        if (Number(booking.isCheckedOut) === 1) {
          return false;
        }

        // -----------------------------------------------
        // BOOKING DATES
        // -----------------------------------------------

        const checkIn =
          booking.normalizedCheckInDate ||
          normalizeApiDate(booking.checkInDate);

        const checkOut =
          booking.normalizedCheckOutDate ||
          normalizeApiDate(booking.checkOutDate);

        if (!checkIn || !checkOut) {
          return false;
        }

        // -----------------------------------------------
        // ROOM MATCH
        // -----------------------------------------------

        const hasRoom = (booking.rooms || []).some(
          (bookingRoom) => {
            return (
              String(bookingRoom.roomId) ===
                String(roomId) ||
              String(bookingRoom.room) ===
                String(roomId)
            );
          }
        );

        if (!hasRoom) {
          return false;
        }

        // -----------------------------------------------
        // DATE MATCH
        // -----------------------------------------------

        const dateMatches =
          targetDate >= checkIn &&
          targetDate < checkOut;

        console.log(
          "ROOM CHECK:",
          {
            roomId,
            targetDate,
            checkIn,
            checkOut,
            hasRoom,
            dateMatches,
            guest: booking.guestFullName,
          }
        );

        return dateMatches;
      });

      return booking || null;
    },
    [
      checkins,
      formatDate,
      normalizeApiDate,
    ]
  );

  // =====================================================
  // OPEN SIDEBAR
  // =====================================================

  const openSidebar = (booking) => {
    console.log("OPEN BOOKING:", booking);

    setSelectedBooking(booking);
    setShowSidebar(true);
  };

  // =====================================================
  // CLOSE SIDEBAR
  // =====================================================

  const closeSidebar = () => {
    setShowSidebar(false);
    setSelectedBooking(null);
  };

  // =====================================================
  // BILL TOTAL
  // =====================================================

  const calculateTotal = (booking) => {
    if (!booking) return 0;

    const postedTotal = (
      booking.postedCharges || []
    ).reduce(
      (sum, charge) =>
        sum + (Number(charge.amount) || 0),
      0
    );

    const inclusionTotal = (
      booking.roomInclusions || []
    ).reduce((sum, inc) => {
      if (inc.chargePost === "ONCE") {
        return inc.posted
          ? sum + (Number(inc.amount) || 0)
          : sum;
      }

      if (inc.chargePost === "DAILY") {
        return (
          sum + (Number(inc.amount) || 0)
        );
      }

      return sum;
    }, 0);

    return postedTotal + inclusionTotal;
  };

  // =====================================================
  // PAID
  // =====================================================

  const calculatePaid = (booking) => {
    if (!booking) return 0;

    return (
      booking.advanceCharges || []
    ).reduce(
      (sum, charge) =>
        sum + (Number(charge.amount) || 0),
      0
    );
  };

  // =====================================================
  // BILL CANCEL
  // =====================================================

  const handleBillCancel = async () => {
    if (!selectedBooking) return;

    const reason = window.prompt(
      "Enter bill cancel reason:"
    );

    if (!reason || !reason.trim()) {
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:4000/checkin/cancel-bill/${selectedBooking.id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: auth.token,
          },
          body: JSON.stringify({
            reason: reason.trim(),
            fromPrint: true,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(
          data.message ||
            "Bill cancel failed"
        );

        return;
      }

      toast.success(
        "Bill cancelled successfully"
      );

      const updatedCheckins =
        await fetchCheckins();

      const updatedBooking =
        updatedCheckins.find(
          (booking) =>
            booking.id ===
            selectedBooking.id
        );

      if (updatedBooking) {
        setSelectedBooking(
          updatedBooking
        );
      }
    } catch (err) {
      console.error(
        "BILL CANCEL ERROR:",
        err
      );

      toast.error("Server error");
    }
  };

  // =====================================================
  // REFRESH DATA
  // =====================================================

  const refreshAndRedirect = async () => {
    const updatedCheckins =
      await fetchCheckins();

    if (!selectedBooking) {
      return;
    }

    const updatedBooking =
      updatedCheckins.find(
        (booking) =>
          booking.id ===
          selectedBooking.id
      );

    if (updatedBooking) {
      setSelectedBooking(
        updatedBooking
      );
    }

    setOpenAdvance(false);
  };

  // =====================================================
  // BILL GENERATED
  // =====================================================

  const handleBillGenerated = async () => {
    const updatedCheckins =
      await fetchCheckins();

    if (!selectedBooking) {
      return;
    }
 
    const updatedBooking =
      updatedCheckins.find(
        (booking) =>
          booking.id ===
          selectedBooking.id
      );

    if (updatedBooking) {
      setSelectedBooking(
        updatedBooking
      );
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="room-status-wrapper">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      {showSidebar &&
        selectedBooking && (
          <div className="rs-sidebar">

            {/* HEADER */}
            <div className="rs-header">

              <div className="rs-header-left">

                <h3>
                  {selectedBooking.rooms?.some(
                    (room) =>
                      room.leader === "Yes"
                  ) && (
                    <span className="leader-crown">
                      👑
                    </span>
                  )}

                  {selectedBooking.guestFullName ||
                    "Guest"}
                </h3>

                <p>
                  📞{" "}
                  {selectedBooking.mobile ||
                    "—"}
                </p>

              </div>

              <span
                className="rs-close-btn"
                onClick={closeSidebar}
              >
                ✖
              </span>

            </div>

            {/* ACTION BUTTONS */}
            <div className="rs-actions">

              <button
                onClick={() =>
                  setOpen(true)
                }
              >
                Change Profile
              </button>

              <button className="btn-outline">

                <select
                  value=""
                  onChange={(e) => {
                    const value =
                      e.target.value;

                    if (
                      value ===
                      "advance-charge"
                    ) {
                      setOpenAdvance(true);
                    }

                    if (
                      value ===
                      "generate-invoice"
                    ) {
                      setOpenBill(true);
                    }

                    if (
                      value ===
                      "bill-cancel"
                    ) {
                      handleBillCancel();
                    }

                    if (
                      value ===
                      "bill-settle"
                    ) {
                      setOpenSettle(true);
                    }

                    if (
                      value ===
                      "guest-ledger"
                    ) {
                      setOpenLedger(true);
                    }
                  }}
                >

                  <option value="">
                    More Actions
                  </option>

                  {!isBillGenerated && (
                    <>
                      <option value="advance-charge">
                        Advance Charge
                      </option>

                      <option value="generate-invoice">
                        Print / Generate Bill
                      </option>

                      <option value="guest-ledger">
                        Guest Ledger
                      </option>
                    </>
                  )}

                  {isBillGenerated && (
                    <>
                      <option value="guest-ledger">
                        Guest Ledger
                      </option>

                      <option value="bill-cancel">
                        Bill Cancel
                      </option>

                      <option value="bill-settle">
                        Bill Settle
                      </option>
                    </>
                  )}

                </select>

              </button>

            </div>

            {/* BASIC INFO */}
            <div className="rs-card">

              <div className="rs-row">
                <span>
                  Folio No:
                </span>

                <b>
                  {selectedBooking.folioNo ||
                    "—"}
                </b>
              </div>

              <div className="rs-row">
                <span>
                  Adults:
                </span>

                <b>
                  {(selectedBooking.rooms ||
                    []).reduce(
                    (total, room) =>
                      total +
                      Number(
                        room.adult || 0
                      ),
                    0
                  )}
                </b>
              </div>

              <div className="rs-row">
                <span>
                  Children:
                </span>

                <b>
                  {(selectedBooking.rooms ||
                    []).reduce(
                    (total, room) =>
                      total +
                      Number(
                        room.child || 0
                      ),
                    0
                  )}
                </b>
              </div>

            </div>

            {/* STAY INFO */}
            <div className="rs-card">

              <div className="rs-row">
                <span>
                  Check-in Date:
                </span>

                <b>
                  {selectedBooking.normalizedCheckInDate ||
                    normalizeApiDate(
                      selectedBooking.checkInDate
                    )}
                </b>
              </div>

              <div className="rs-row">
                <span>
                  Exp. Departure:
                </span>

                <b>
                  {selectedBooking.normalizedCheckOutDate ||
                    normalizeApiDate(
                      selectedBooking.checkOutDate
                    )}
                </b>
              </div>

              <div className="rs-row">
                <span>
                  Room Type:
                </span>

                <b>
                  {(selectedBooking.rooms ||
                    [])
                    .map(
                      (room) =>
                        room.roomType
                    )
                    .join(", ")}
                </b>
              </div>

              <div className="rs-row">
                <span>
                  Room No:
                </span>

                <b>
                  {(selectedBooking.rooms ||
                    [])
                    .map((bookingRoom) => {

                      const room =
                        rooms.find(
                          (masterRoom) =>
                            String(
                              masterRoom.id
                            ) ===
                            String(
                              bookingRoom.roomId
                            )
                        );

                      return (
                        room?.roomNo ||
                        bookingRoom.roomId ||
                        "—"
                      );
                    })
                    .join(", ")}
                </b>
              </div>

              <div className="rs-row">
                <span>
                  Rate Plan:
                </span>

                <b>
                  {(selectedBooking.rooms ||
                    [])
                    .map(
                      (room) =>
                        room.planName ||
                        room.plans?.planName ||
                        "—"
                    )
                    .join(", ")}
                </b>
              </div>

              <div className="rs-row">
                <span>
                  Room Rate:
                </span>

                <b>
                  ₹{" "}
                  {(selectedBooking.rooms ||
                    [])
                    .map(
                      (room) =>
                        Number(
                          room.rateRs || 0
                        ).toFixed(2)
                    )
                    .join(", ")}
                </b>
              </div>

              <div className="rs-row">
                <span>
                  Pick Up / Drop:
                </span>

                <b>
                  {selectedBooking.pickupDrop ||
                    "—"}
                </b>
              </div>

              <div className="rs-row">
                <span>
                  Remarks:
                </span>

                <b>
                  {selectedBooking.remarks ||
                    "—"}
                </b>
              </div>

            </div>

            {/* BILL SUMMARY */}
            <div className="rs-summary">

              <div>
                <span>
                  Total
                </span>

                <b>
                  ₹{" "}
                  {calculateTotal(
                    selectedBooking
                  ).toFixed(2)}
                </b>
              </div>

              <div>
                <span>
                  Paid
                </span>

                <b>
                  ₹{" "}
                  {calculatePaid(
                    selectedBooking
                  ).toFixed(2)}
                </b>
              </div>

              <div className="balance">
                <span>
                  Balance
                </span>

                <b>
                  ₹{" "}
                  {(
                    calculateTotal(
                      selectedBooking
                    ) -
                    calculatePaid(
                      selectedBooking
                    )
                  ).toFixed(2)}
                </b>
              </div>

            </div>

          </div>
        )}

      {/* =================================================
          LOADING
      ================================================= */}

      {loading || !startDate ? (
        <div className="loading">
          Loading...
        </div>
      ) : (
        <>

          {/* =================================================
              DATE HEADER
          ================================================= */}

          <div className="rs-header-row">

            <div className="rs-room-col-title">
              Rooms
            </div>

            <div className="rs-date-row">

              {dates.map(
                (date, index) => (
                  <div
                    key={index}
                    className="rs-date-box"
                  >

                    <div>
                      {date.toLocaleString(
                        "en-US",
                        {
                          month: "short",
                        }
                      )}
                    </div>

                    <div>
                      {date.getDate()}
                    </div>

                    <div>
                      {date.toLocaleString(
                        "en-US",
                        {
                          weekday: "short",
                        }
                      )}
                    </div>

                  </div>
                )
              )}

            </div>

          </div>

          {/* =================================================
              MODALS
          ================================================= */}

          <ProfileChangeModal
            isOpen={open}
            onClose={() =>
              setOpen(false)
            }
          />

          <AdvanceChargeModal
            isOpen={openAdvance}
            onClose={() =>
              setOpenAdvance(false)
            }
            booking={selectedBooking}
            onSuccess={
              refreshAndRedirect
            }
          />

          {openBill &&
            selectedBooking && (
              <BillPrintingSetup
                key={
                  selectedBooking.id +
                  "-" +
                  selectedBooking.billGenerated +
                  "-" +
                  (
                    selectedBooking.postedCharges
                      ?.length || 0
                  ) +
                  "-" +
                  (
                    selectedBooking.advanceCharges
                      ?.length || 0
                  )
                }
                isOpen={openBill}
                onClose={() =>
                  setOpenBill(false)
                }
                booking={
                  selectedBooking
                }
                onRefresh={
                  refreshAndRedirect
                }
              />
            )}

          {openSettle &&
            selectedBooking && (
              <BillSettleModal
                isOpen={openSettle}
                onClose={() =>
                  setOpenSettle(false)
                }
                booking={
                  selectedBooking
                }
                onSuccess={async () => {
                  await fetchCheckins();

                  setOpenSettle(false);
                  setShowSidebar(false);
                  setSelectedBooking(null);
                }}
              />
            )}

          {openLedger &&
            selectedBooking && (
              <GuestLedgerModal
                isOpen={openLedger}
                onClose={() =>
                  setOpenLedger(false)
                }
                booking={
                  selectedBooking
                }
              />
            )}

          {/* =================================================
              ROOM CATEGORIES
          ================================================= */}

          {Object.keys(categories).length ===
          0 ? (
            <div className="loading">
              No rooms found
            </div>
          ) : (
            Object.keys(categories).map(
              (category) => (
                <div
                  key={category}
                  className="rs-category-block"
                >

                  <div className="rs-category-title">
                    {category}
                  </div>

                  {categories[
                    category
                  ].map((room) => (

                    <div
                      key={room.id}
                      className="rs-room-row"
                    >

                      {/* ROOM NUMBER */}
                      <div className="rs-room-no">
                        {room.roomNo}
                      </div>

                      {/* DATE GRID */}
                      <div className="rs-room-grid">

                        {dates.map(
                          (
                            date,
                            index
                          ) => {

                            const booking =
                              getRoomBooking(
                                room.id,
                                date
                              );

                            return (
                              <div
                                key={index}
                                className={`rs-cell
                                  ${
                                    booking
                                      ? "rs-booked"
                                      : ""
                                  }
                                  ${
                                    booking?.billGenerated
                                      ? "rs-bill-generated"
                                      : ""
                                  }
                                  ${
                                    booking?.billCancelled
                                      ? "rs-bill-cancelled"
                                      : ""
                                  }
                                `}
                                onClick={() => {
                                  if (
                                    booking
                                  ) {
                                    openSidebar(
                                      booking
                                    );
                                  }
                                }}
                              >

                                {booking && (
                                  <span
                                    className={`rs-guest-name ${
                                      booking.billGenerated
                                        ? "bill-generated"
                                        : ""
                                    }`}
                                  >

                                    {booking.rooms?.some(
                                      (
                                        bookingRoom
                                      ) =>
                                        String(
                                          bookingRoom.roomId
                                        ) ===
                                          String(
                                            room.id
                                          ) &&
                                        bookingRoom.leader ===
                                          "Yes"
                                    ) && (
                                      <span className="leader-crown">
                                        👑
                                      </span>
                                    )}

                                    {booking.guestFullName ||
                                      "Guest"}

                                  </span>
                                )}

                              </div>
                            );
                          }
                        )}

                      </div>

                    </div>

                  ))}

                </div>
              )
            )
          )}

        </>
      )}

    </div>
  );
}
