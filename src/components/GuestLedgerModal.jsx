
import React, { useMemo, useState } from "react";
import "../styles/GuestLedger.css";

export default function GuestLedgerModal({ booking, onClose }) {
  if (!booking) return null;

  const [search, setSearch] = useState("");

  // 🔹 Charges (DR)
  const charges = booking.postedCharges || [];

  // 🔹 Room Inclusions (DR)
  const inclusionRows = (booking.roomInclusions || [])
    .filter((inc) => {
      if (inc.chargePost === "ONCE") return inc.posted;
      return true;
    })
    .map((inc) => ({
      postDate: inc.createdAt?.split("T")[0] || "",
      chargeHead: inc.chargeName || "Room Inclusion",
      amount: inc.amount,
      type: "DR",
      source: "INCLUSION",
      user: "-"
    }));

  // 🔹 Posted Charges → DR
  const chargeRows = charges.map((c) => ({
    ...c,
    postDate: c.postDate,
    chargeHead: c.chargeHead,
    amount: c.amount,
    type: "DR",
    source: c.source || "MANUAL",
    user: c.postedBy || "-"
  }));

  // 🔹 Advance Charges → CR ✅
  const advanceRows = (booking.advanceCharges || []).map((a) => ({
    postDate: a.vrDate,
    chargeHead: "Advance (" + (a.mode || "Payment") + ")",
    amount: a.amount,
    type: "CR",
    source: "ADVANCE",
    user: "-"
  }));

  // 🔹 Merge All
  const allCharges = [...chargeRows, ...inclusionRows, ...advanceRows];

  // 🔹 Filter
  const filteredCharges = useMemo(() => {
    return allCharges.filter((c) =>
      c.chargeHead?.toLowerCase().includes(search.toLowerCase())
    );
  }, [allCharges, search]);

  // 🔹 Sort by date
  const sortedCharges = [...filteredCharges].sort(
    (a, b) => new Date(a.postDate) - new Date(b.postDate)
  );

  // 🔹 Running Balance
  let runningBalance = 0;

  const rows = sortedCharges.map((c) => {
    const debit = c.type === "DR" ? Number(c.amount || 0) : 0;
    const credit = c.type === "CR" ? Number(c.amount || 0) : 0;

    runningBalance += debit - credit;

    return {
      ...c,
      debit,
      credit,
      balance: runningBalance
    };
  });

  const totalDebit = rows.reduce((s, r) => s + r.debit, 0);
  const totalCredit = rows.reduce((s, r) => s + r.credit, 0);

  return (
    <div className="ledger-overlay">
      <div className="ledger-modal">

        {/* HEADER */}
        <div className="ledger-header">
          <div>
            Guest Ledger For: <b>{booking.guestFullName}</b>
          </div>

          <div className="ledger-right">
            Folio No.: <b>{booking.folioNo}</b>
            <span className="ledger-close" onClick={onClose}>✖</span>
          </div>
        </div>

        <h2 className="ledger-title">Charge Details</h2>

        {/* ACTION BUTTONS */}
        <div className="ledger-actions">
          <button>Excel</button>
          <button>CSV</button>
          <button>PDF</button>
          <button onClick={() => window.print()}>Print</button>
        </div>

        {/* SEARCH */}
        <div className="ledger-search">
          Search:
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* TABLE */}
        <table className="ledger-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Particulars</th>
              <th>Debit</th>
              <th>Credit</th>
              <th>Balance</th>
              <th>Dr/Cr</th>
              <th>User</th>
              <th>Source</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>{r.postDate}</td>
                <td>{r.chargeHead}</td>
                <td>{r.debit.toFixed(2)}</td>
                <td>{r.credit.toFixed(2)}</td>
                <td>{r.balance.toFixed(2)}</td>
                <td>{r.type}</td>
                <td>{r.user || "-"}</td>
                <td>{r.source}</td>
              </tr>
            ))}

            {/* TOTAL */}
            <tr className="ledger-total">
              <td colSpan="2">Total</td>
              <td>{totalDebit.toFixed(2)}</td>
              <td>{totalCredit.toFixed(2)}</td>
              <td>{(totalDebit - totalCredit).toFixed(2)}</td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </tbody>
        </table>

        <div className="ledger-footer">
          Showing {rows.length} entries
        </div>
      </div>
    </div>
  );
}

