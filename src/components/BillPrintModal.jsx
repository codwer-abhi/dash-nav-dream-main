import React, { useEffect, useState } from "react";
import "../styles/BillPrint.css";
import toast from "react-hot-toast";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";

export default function BillPrintModal({
  booking,
  onClose,
  onRefresh
}) {
  const [cityName, setCityName] = useState("");
  const [stateName, setStateName] = useState("");
  const [countryName, setCountryName] = useState("");
  const [billNo, setBillNo] = useState("");
  const [isPrintMode, setIsPrintMode] = useState(false);

  const { auth } = useAuth();

  const [company, setCompany] = useState(null);
  const [bookingSource, setBookingSource] = useState("");
  const [businessSource, setBusinessSource] = useState("");
  const [chargePosted, setChargePosted] = useState(false);
  const [roomDetails, setRoomDetails] = useState(null);

  const finalBillNo = billNo || booking?.billNo || "-";

  /* =====================================================
     RESET WHEN BOOKING CHANGES
  ===================================================== */
  useEffect(() => {
    setBillNo("");
    setIsPrintMode(false);
  }, [booking]);

  /* =====================================================
     CHARGE POST
  ===================================================== */
  const handleChargePost = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/charge-posting/post-charge/${booking.folioNo}`,
        {
          method: "POST",
          headers: {
            Authorization: auth.token
          }
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Charge posting failed");
        return;
      }

      toast.success("Charge Posted Successfully");

      if (onRefresh) {
        await onRefresh();
      }

    } catch (err) {
      console.error("Charge Post Error:", err);
      toast.error("Server Error");
    }
  };

  if (!booking) return null;

  console.log("BOOKING DATA:", booking);

  /* =====================================================
     CHARGES
  ===================================================== */

  const charges = booking.postedCharges || [];

  const roomRent = charges.find(
    c => c.source === "ROOM_RENT"
  );

  const cgst = charges.find(
    c =>
      String(c.chargeHead || "")
        .toUpperCase()
        .includes("CGST")
  );

  const sgst = charges.find(
    c =>
      String(c.chargeHead || "")
        .toUpperCase()
        .includes("SGST")
  );

  /* =====================================================
     TOTAL
  ===================================================== */

  const total =
    Number(roomRent?.amount || 0) +
    Number(cgst?.amount || 0) +
    Number(sgst?.amount || 0);

  /* =====================================================
     CHARGE POSTING CHECK
  ===================================================== */

  const roomRentPosted = charges.some(
    c => c.source === "ROOM_RENT"
  );

  /* =====================================================
     LOCATION DATA
  ===================================================== */

  useEffect(() => {
    if (!booking || !auth?.token) return;

    const headers = {
      Authorization: auth.token
    };

    const loadLocationData = async () => {
      try {
        /* CITY */
        const cityRes = await fetch(
          `http://localhost:4000/city/list`,
          { headers }
        );

        const cityData = await cityRes.json();

        const city = cityData.data?.find(
          c => String(c.id) === String(booking.city)
        );

        setCityName(city?.cityName || "-");

        /* STATE */
        const stateRes = await fetch(
          `http://localhost:4000/state`,
          { headers }
        );

        const stateData = await stateRes.json();

        const state = stateData.data?.find(
          s => String(s.id) === String(booking.state)
        );

        setStateName(state?.stateName || "-");

        /* COUNTRY */
        const countryRes = await fetch(
          `http://localhost:4000/country`,
          { headers }
        );

        const countryData = await countryRes.json();

        const country = countryData.data?.find(
          c => String(c.id) === String(booking.country)
        );

        setCountryName(country?.countryName || "-");

      } catch (err) {
        console.error(
          "Location Fetch Error:",
          err
        );
      }
    };

    loadLocationData();

  }, [booking, auth?.token]);

  /* =====================================================
     COMPANY
  ===================================================== */

  useEffect(() => {
    if (!booking?.company || !auth?.token) return;

    fetch(
      `http://localhost:4000/company/list`,
      {
        headers: {
          Authorization: auth.token
        }
      }
    )
      .then(res => res.json())
      .then(data => {

        const comp = data.data?.find(
          c =>
            String(c.id) ===
            String(booking.company)
        );

        setCompany(comp || null);

      })
      .catch(err =>
        console.error(
          "Company Fetch Error:",
          err
        )
      );

  }, [booking, auth?.token]);

  /* =====================================================
     BOOKING SOURCE
  ===================================================== */

  useEffect(() => {
    if (
      !booking?.bookingSource ||
      !auth?.token
    ) return;

    fetch(
      `http://localhost:4000/booking-source/list`,
      {
        headers: {
          Authorization: auth.token
        }
      }
    )
      .then(res => res.json())
      .then(data => {

        const src = data.data?.find(
          s =>
            String(s.id) ===
            String(booking.bookingSource)
        );

        setBookingSource(
          src?.name || "-"
        );

      })
      .catch(err =>
        console.error(
          "Booking Source Error:",
          err
        )
      );

  }, [booking, auth?.token]);

  /* =====================================================
     BUSINESS SOURCE
  ===================================================== */

  useEffect(() => {
    if (
      !booking?.businessSource ||
      !auth?.token
    ) return;

    fetch(
      `http://localhost:4000/business-source/list`,
      {
        headers: {
          Authorization: auth.token
        }
      }
    )
      .then(res => res.json())
      .then(data => {

        const src = data.data?.find(
          s =>
            String(s.id) ===
            String(booking.businessSource)
        );

        setBusinessSource(
          src?.name || "-"
        );

      })
      .catch(err =>
        console.error(
          "Business Source Error:",
          err
        )
      );

  }, [booking, auth?.token]);

  /* =====================================================
     ROOM DETAILS
  ===================================================== */

  useEffect(() => {
    if (
      !booking?.rooms?.[0]?.room ||
      !auth?.token
    ) return;

    fetch(
      `http://localhost:4000/room-master/list`,
      {
        headers: {
          Authorization: auth.token
        }
      }
    )
      .then(res => res.json())
      .then(data => {

        const room = data.data?.find(
          r =>
            String(r.id) ===
            String(booking.rooms[0].room)
        );

        setRoomDetails(room || null);

      })
      .catch(err =>
        console.error(
          "Room Details Error:",
          err
        )
      );

  }, [booking, auth?.token]);

  /* =====================================================
     CHARGE POSTED STATE
  ===================================================== */

  useEffect(() => {

    if (!booking?.postedCharges) {
      setChargePosted(false);
      return;
    }

    const posted =
      booking.postedCharges.some(
        c => c.source === "ROOM_RENT"
      );

    setChargePosted(posted);

  }, [booking]);

  /* =====================================================
     PRINT BILL
  ===================================================== */

  const handlePrint = async () => {

    const roomRentCharge =
      charges.find(
        c => c.source === "ROOM_RENT"
      );

    if (!roomRentCharge) {
      toast.error(
        "⚠ Charge posting not done."
      );
      return;
    }

    try {

      const res = await fetch(
        `http://localhost:4000/checkin/generate-bill/${booking.id}`,
        {
          method: "POST",

          headers: {
            Authorization: auth.token,
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            fromPrint: true
          })
        }
      );

      const data = await res.json();

      console.log(
        "GENERATE BILL RESPONSE:",
        data
      );

      if (!res.ok) {
        toast.error(
          data.message ||
          "Bill generation failed"
        );
        return;
      }

      if (data.billNo) {
        setBillNo(data.billNo);
      }

      /*
        IMPORTANT:
        First render print mode,
        then browser print.
      */

      setIsPrintMode(true);

      setTimeout(() => {
        window.print();
      }, 800);

    } catch (err) {

      console.error(
        "PRINT ERROR:",
        err
      );

      toast.error(
        "Bill print failed"
      );
    }
  };

  /* =====================================================
     CHARGE ROWS
  ===================================================== */

  const chargeRows =
    (booking.postedCharges || [])
      .map(c => ({
        postDate: c.postDate,
        chargeHead:
          c.chargeHead || "Charge",
        amount:
          Number(c.amount) || 0,
        type: "DR"
      }));

  /* =====================================================
     ROOM INCLUSIONS
  ===================================================== */

  const inclusionRows =
    (booking.roomInclusions || [])
      .map(inc => ({
        postDate:
          inc.createdAt?.split("T")[0] ||
          inc.postDate ||
          "-",

        chargeHead:
          inc.chargeName ||
          "Room Inclusion",

        amount:
          Number(inc.amount) || 0,

        type: "DR"
      }));

  /* =====================================================
     ADVANCE
  ===================================================== */

  const advanceRows =
    (booking.advanceCharges || [])
      .map(a => ({
        postDate:
          a.vrDate || "-",

        chargeHead:
          "Advance (" +
          (a.mode || "Payment") +
          ")",

        amount:
          Number(a.amount) || 0,

        type: "CR"
      }));

  /* =====================================================
     FINAL ROWS
  ===================================================== */

  const allRows = [
    ...chargeRows,
    ...inclusionRows,
    ...advanceRows
  ];

  let balance = 0;

  const rows = allRows
    .sort(
      (a, b) =>
        new Date(a.postDate) -
        new Date(b.postDate)
    )
    .map(r => {

      const debit =
        r.type === "DR"
          ? Number(r.amount) || 0
          : 0;

      const credit =
        r.type === "CR"
          ? Number(r.amount) || 0
          : 0;

      balance +=
        debit - credit;

      return {
        ...r,
        debit,
        credit,
        balance
      };
    });

  /* =====================================================
     CHARGE POSTING WARNING
  ===================================================== */

  if (!roomRentPosted) {

    return (
      <div className="bill-overlay">

        <div className="bill-container">

          <h3>
            ⚠ Charge Posting Required
          </h3>

          <p>
            Bill cannot be generated because
            charge posting has not been done.
          </p>

          <div className="warning-actions">

            <button
              className="go-charge-btn"
              onClick={handleChargePost}
            >
              Charge Post
            </button>

            <button
              className="ok-btn"
              onClick={onClose}
            >
              OK
            </button>

          </div>

        </div>

      </div>
    );
  }

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="bill-overlay">

      <div className="bill-container">

        {/* =================================================
            SCREEN VIEW
        ================================================= */}

        <div className="screen-only">

          <div className="bill-header">

            <h3>
              Bill Print
            </h3>

            <span onClick={onClose}>
              ✖
            </span>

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

              {rows.map((r, i) => (

                <tr key={i}>

                  <td>
                    {r.postDate}
                  </td>

                  <td>
                    {r.chargeHead}
                  </td>

                  <td>
                    {Number(
                      r.debit || 0
                    ).toFixed(2)}
                  </td>

                  <td>
                    {Number(
                      r.credit || 0
                    ).toFixed(2)}
                  </td>

                  <td>
                    {Number(
                      r.balance || 0
                    ).toFixed(2)}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

          <button
            onClick={handlePrint}
          >
            🖨 Bill Print
          </button>

        </div>


        {/* =================================================
            PRINT VIEW
        ================================================= */}

        {isPrintMode && (

          <div className="print-only invoice">

            {/* HEADER */}

            <div className="inv-top">

              <img
                src="/logo.png"
                alt="logo"
                className="inv-logo"
              />

              <div className="inv-company">

                <h2>
                  Analysis Demonstration Package
                </h2>

                <p>
                  A-2039 EWS Awas Vikas Colony,
                  Hanspuram Naubasta
                </p>

                <p>
                  Kanpur - UTTAR PRADESH - 208021
                </p>

                <p>
                  Email: support@analysishms.com
                </p>

                <p>
                  Mobile: 9161380170
                </p>

                <p>
                  Website: www.analysishms.com
                </p>

              </div>

              <div className="inv-gst">

                <p>
                  <b>GST IN:</b>{" "}
                  09AAPLG8490RIZN
                </p>

                <p>
                  <b>SAC Code:</b>{" "}
                  996311
                </p>

              </div>

            </div>


            <h3 className="center inv-title">
              TAX INVOICE
            </h3>


            {/* BOOKING INFO */}

            <table className="inv-info">

              <tbody>

                <tr>

                  <td>Bill No.</td>

                  <td>
                    {finalBillNo}
                  </td>

                  <td>G.R.C No.</td>

                  <td>
                    {booking.folioNo || "-"}
                  </td>

                  <td>Room No.</td>

                  <td>
                    {roomDetails?.roomNo || "-"}
                  </td>

                  <td>Invoice Date</td>

                  <td>
                    {booking.checkOutDate || "-"}
                  </td>

                </tr>


                <tr>

                  <td>Pax</td>

                  <td>
                    {booking.rooms?.[0]?.adult || 0}
                    /
                    {booking.rooms?.[0]?.child || 0}
                  </td>

                  <td>Room Type</td>

                  <td>
                    {booking.rooms?.[0]?.roomType || "-"}
                  </td>

                  <td>Nationality</td>

                  <td>
                    {booking.nationality || "-"}
                  </td>

                </tr>


                <tr>

                  <td>Arrival</td>

                  <td>
                    {booking.checkInDate || "-"}
                  </td>

                  <td>Departure</td>

                  <td>
                    {booking.checkOutDate || "-"}
                  </td>

                  <td>Plan</td>

                  <td>
                    {booking.rooms?.[0]?.planName ||
                      booking.rooms?.[0]?.plans ||
                      "CP"}
                  </td>

                </tr>

              </tbody>

            </table>


            {/* GUEST / COMPANY */}

            <table className="inv-3col">

              <tbody>

                <tr>

                  <th>
                    Guest Details
                  </th>

                  <th>
                    Company Details
                  </th>

                  <th>
                    Traveller Details
                  </th>

                </tr>


                <tr>

                  <td>

                    Guest Name:{" "}
                    {booking.guestFullName || "-"}
                    <br />

                    City:{" "}
                    {cityName || "-"}
                    <br />

                    State:{" "}
                    {stateName || "-"}
                    <br />

                    Country:{" "}
                    {countryName || "-"}
                    <br />

                    Mobile:{" "}
                    {booking.mobile || "-"}

                  </td>


                  <td>

                    Company:{" "}
                    {company?.accountName || "-"}
                    <br />

                    GSTIN:{" "}
                    {company?.gstin || "-"}
                    <br />

                    City:{" "}
                    {company?.city || "-"}

                  </td>


                  <td>

                    Agency:{" "}
                    {bookingSource || "-"}
                    <br />

                    Business Source:{" "}
                    {businessSource || "-"}

                  </td>

                </tr>

              </tbody>

            </table>


            {/* CHARGES */}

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

                {rows.map((r, i) => (

                  <tr key={i}>

                    <td>
                      {r.postDate}
                    </td>

                    <td>
                      {r.chargeHead}
                    </td>

                    <td>
                      {Number(
                        r.debit || 0
                      ).toFixed(2)}
                    </td>

                    <td>
                      {Number(
                        r.credit || 0
                      ).toFixed(2)}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>


            {/* TOTAL */}

            <div className="inv-summary">

              <div>

                <p>
                  TOTAL ROOM: ₹{" "}
                  {Number(
                    roomRent?.amount || 0
                  ).toFixed(2)}
                </p>

                <p>
                  CGST: ₹{" "}
                  {Number(
                    cgst?.amount || 0
                  ).toFixed(2)}
                </p>

                <p>
                  SGST: ₹{" "}
                  {Number(
                    sgst?.amount || 0
                  ).toFixed(2)}
                </p>

              </div>


              <div className="inv-net">

                <p>
                  NET AMOUNT
                </p>

                <h3>
                  ₹{" "}
                  {Number(
                    total || 0
                  ).toFixed(2)}
                </h3>

              </div>

            </div>


            <p className="inv-note">
              PLEASE RETURN YOUR KEY ON DEPARTURE
            </p>


            <div className="inv-sign">

              <span>
                Cashier's Signature
              </span>

              <span>
                Guest's Signature
              </span>

            </div>


            <div className="inv-footer">

              Thank You For Honouring Us
              By Your Visit
              <br />

              (Subject To Kanpur Jurisdiction)

            </div>

          </div>

        )}

      </div>

    </div>
  );
}