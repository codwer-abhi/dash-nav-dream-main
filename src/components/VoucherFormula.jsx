import React, { useEffect, useState } from "react";
import "../styles/VoucherFormula.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
/* ---------- DEFAULT ROW STRUCTURE ---------- */
const createRow = () => ({
  name: "",
  displayName: "",
  formula: "",
  pna: "A",
  value: "0.000",
  bold: "Yes",
  revenue: "",
  am: "Manual"
});

export default function VoucherFormula() {
  const { auth } = useAuth();

  /* ---------- STATES ---------- */
  const [voucherTypes, setVoucherTypes] = useState([]);
  const [voucherType, setVoucherType] = useState("");
  const [applyDate, setApplyDate] = useState("");

  const [rows, setRows] = useState([]);
  const [taxList, setTaxList] = useState([]);
  const [voucherList, setVoucherList] = useState([]);

  /* ---------- FETCH VOUCHER TYPES (OUTLET) ---------- */
useEffect(() => {
  fetch(`${API_URL}/outlet`, {
    headers: { Authorization: auth.token }
  })
    .then(res => res.json())
    .then(data => {
      const list = data.data || [];
      setVoucherTypes(list);
    });
}, []);

console.log(voucherType);

  /* ---------- FETCH TAX MASTER ---------- */
  useEffect(() => {
    fetch(`${API_URL}/tax-master/list`, {
      headers: { Authorization: auth.token }
    })
      .then(res => res.json())
      .then(data => setTaxList(data.data || []));
  }, []);

 z


  /* ---------- ROW HANDLERS ---------- */
  const handleRowChange = (index, field, value) => {
    const updated = [...rows];
    updated[index][field] = value;
    setRows(updated);
  };

  const addRow = () => setRows([...rows, createRow()]);
  const removeRow = (i) => setRows(rows.filter((_, idx) => idx !== i));

  /* ---------- SUBMIT ---------- */
  const handleSubmit = () => {
    const payload = {
      voucherType,
      applyDate,
      rows
    };

    console.log("SUBMIT DATA:", payload);
    alert("Voucher Formula Saved (check console)");
  };

  /* ---------- JSX ---------- */
  return (
    <div className="vf-wrapper">

      {/* ===== HEADER ===== */}
      <div className="vf-header">
        <div>
          <label>Voucher Type</label>
          <select
            value={voucherType}
            onChange={(e) => setVoucherType(e.target.value)}
          >
            {voucherTypes.map(v => (
              <option key={v._id} value={v.shortName}>
                {v.shortName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Applicable From</label>
          <input
            type="date"
            value={applyDate}
            onChange={(e) => setApplyDate(e.target.value)}
          />
        </div>
      </div>

      {/* ===== FORM TABLE ===== */}
      <table className="vf-table">
        <thead>
          <tr>
            <th>Sn</th>
            <th>Name</th>
            <th>Display Name</th>
            <th>Calc Formula</th>
            <th>P/A</th>
            <th>Value</th>
            <th>Bold</th>
            <th>Revenue Charge</th>
            <th>A/M</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td>{i + 1}</td>

              {/* NAME FROM TAX MASTER */}
              <td>
                <select
                  value={row.name}
                  onChange={(e) =>
                    handleRowChange(i, "name", e.target.value)
                  }
                >
                  <option value="">Select</option>
                  {taxList.map(t => (
                    <option key={t._id} value={t.taxName}>
                      {t.taxName}
                    </option>
                  ))}
                </select>
              </td>

              <td>
                <input
                  value={row.displayName}
                  onChange={(e) =>
                    handleRowChange(i, "displayName", e.target.value)
                  }
                />
              </td>

              <td>
                <input
                  value={row.formula}
                  onChange={(e) =>
                    handleRowChange(i, "formula", e.target.value)
                  }
                />
              </td>

              <td>
                <select
                  value={row.pna}
                  onChange={(e) =>
                    handleRowChange(i, "pna", e.target.value)
                  }
                >
                  <option>A</option>
                  <option>P</option>
                </select>
              </td>

              <td>
                <input value={row.value} readOnly />
              </td>

              <td>
                <select
                  value={row.bold}
                  onChange={(e) =>
                    handleRowChange(i, "bold", e.target.value)
                  }
                >
                  <option>Yes</option>
                  <option>No</option>
                </select>
              </td>

              {/* REVENUE FROM TAX MASTER */}
              <td>
                <select
                  value={row.revenue}
                  onChange={(e) =>
                    handleRowChange(i, "revenue", e.target.value)
                  }
                >
                  <option value="">Select</option>
                  {taxList.map(t => (
                    <option key={t._id} value={t.sundryName?._id}>
                      {t.sundryName?.sundryName}
                    </option>
                  ))}
                </select>
              </td>

              <td>
                <select
                  value={row.am}
                  onChange={(e) =>
                    handleRowChange(i, "am", e.target.value)
                  }
                >
                  <option>Manual</option>
                  <option>Auto</option>
                </select>
              </td>

              <td>
                <button onClick={() => removeRow(i)}>✖</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button onClick={addRow}>Add Row</button>
      <button onClick={handleSubmit}>Submit</button>

      {/* ===== LIST TABLE ===== */}
      <div className="vf-list">
        <table>
          <thead>
            <tr>
              <th>Sn</th>
              <th>Voucher</th>
              <th>Apply Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {voucherList.length ? (
              voucherList.map((v, i) => (
                <tr key={v._id}>
                  <td>{i + 1}</td>
                  <td>{v.voucherType}</td>
                  <td>{v.applyDate}</td>
                  <td><button>Edit</button></td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4">No records</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}
