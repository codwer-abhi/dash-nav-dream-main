import React, { useEffect, useState } from "react";
import "../styles/VoucherFormula.css";
import { useAuth } from "./authcontext";
import toast from "react-hot-toast";
export default function VoucherFormula() {
  const { auth } = useAuth();

  const [voucherType, setVoucherType] = useState("");
  const [applyDate, setApplyDate] = useState("");
  const [voucherOptions, setVoucherOptions] = useState([]);
  const [rows, setRows] = useState([]);
  const [list, setList] = useState([]);
  const [editId, setEditId] = useState(null);
  /* ================= FETCH OUTLET DROPDOWN ================= */
  const getTodayDate = () => {
  return new Date().toISOString().split("T")[0];
};
  const fetchVoucherOptions = async () => {
    try {
      const res = await fetch("http://localhost:4000/outlet/", {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      const data = await res.json();
      setVoucherOptions(data.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= FETCH ALL LIST ================= */
  const fetchList = async () => {
    try {
      const res = await fetch("http://localhost:4000/voucher-formula/", {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      const data = await res.json();
      setList(data.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= AUTO LOAD ON VOUCHER SELECT ================= */
 useEffect(() => {
  if (!voucherType) {
    setRows([]);
    setApplyDate("");
    setEditId(null);
    return;
  }

  const fetchVoucherData = async () => {
    try {
      const res = await fetch(
        "http://localhost:4000/voucher-formula/",
        {
          headers: { Authorization: `Bearer ${auth.token}` },
        }
      );

      const data = await res.json();

      if (data.data && data.data.length > 0) {

        // 🔥 filter by selected voucherType id
        const selectedVoucher = data.data.find(
          (item) => item.voucherType?._id === voucherType
        );

        if (selectedVoucher) {
          setEditId(selectedVoucher._id);
          setApplyDate(selectedVoucher.applyDate?.split("T")[0]);
          setRows(selectedVoucher.rows || []);
        } else {
          // agar us voucher ka data nahi mila
          setEditId(null);
          setApplyDate("");
          setRows([]);
        }
      }
    } catch (err) {
      console.log(err);
    }
  };

  fetchVoucherData();
}, [voucherType, auth.token]);

  useEffect(() => {
    if (auth?.token) {
      fetchVoucherOptions();
      fetchList();
    }
  }, [auth?.token]);

  /* ================= ADD ROW ================= */
  const addRow = () => {
    setRows([
      ...rows,
      {
        sn: rows.length + 1,
        name: "",
        displayName: "",
        calcFormula: "",
        pna: "A",
        value: 0,
        bold: true,
        revenueCharge: "",
        am: "Manual",
      },
    ]);
  };

  const handleRowChange = (index, field, value) => {
    const updated = [...rows];
    updated[index][field] = value;
    setRows(updated);
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    if (!voucherType || !applyDate || rows.length === 0) {
      toast.error("All fields required");
      return;
    }

    const payload = {
      voucherType,
      applyDate,
      rows: rows.map((row, index) => ({
        sn: index + 1,
        name: row.name,
        displayName: row.displayName,
        calcFormula: row.calcFormula,
        pna: row.pna,
        value: Number(row.value),
        bold: row.bold,
        revenueCharge: row.revenueCharge,
        am: row.am,
      })),
    };

    try {
      const url = editId
        ? `http://localhost:4000/voucher-formula/update/${editId}`
        : "http://localhost:4000/voucher-formula/create";

      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message);
        fetchList();
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= MANUAL EDIT ================= */
  const startEdit = (item) => {
    setEditId(item._id);
    setVoucherType(item.voucherType?._id);
    setApplyDate(item.applyDate?.split("T")[0]);
    setRows(item.rows || []);
  };

  return (
    <div className="ap-wrapper">
      <h2>Voucher Formula Setup</h2>

      {/* TOP SECTION */}
      <div className="ap-top">
        <div>
          <label>Voucher Type</label>
          <select
            value={voucherType}
            onChange={(e) => setVoucherType(e.target.value)}
          >
            <option value="">Select</option>
            {voucherOptions.map((opt) => (
              <option key={opt._id} value={opt._id}>
                {opt.outletName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Apply Date</label>
          <input
            type="date"
            value={applyDate}
            onChange={(e) => setApplyDate(e.target.value)}
          />
        </div>
      </div>

      {/* MAIN TABLE */}
      <table className="ap-table">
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
          </tr>
        </thead>

        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              <td>{index + 1}</td>

              <td>
                <input
                  value={row.name}
                  onChange={(e) =>
                    handleRowChange(index, "name", e.target.value)
                  }
                />
              </td>

              <td>
                <input
                  value={row.displayName}
                  onChange={(e) =>
                    handleRowChange(index, "displayName", e.target.value)
                  }
                />
              </td>

              <td>
                <input
                  value={row.calcFormula}
                  onChange={(e) =>
                    handleRowChange(index, "calcFormula", e.target.value)
                  }
                />
              </td>

              <td>
                <select
                  value={row.pna}
                  onChange={(e) =>
                    handleRowChange(index, "pna", e.target.value)
                  }
                >
                  <option value="A">A</option>
                  <option value="P">P</option>
                </select>
              </td>

              <td>
                <input
                  type="number"
                  value={row.value}
                  onChange={(e) =>
                    handleRowChange(index, "value", e.target.value)
                  }
                />
              </td>

              <td>
                <select
                  value={row.bold ? "Yes" : "No"}
                  onChange={(e) =>
                    handleRowChange(index, "bold", e.target.value === "Yes")
                  }
                >
                  <option>Yes</option>
                  <option>No</option>
                </select>
              </td>

              <td>
                <input
                  value={row.revenueCharge}
                  onChange={(e) =>
                    handleRowChange(index, "revenueCharge", e.target.value)
                  }
                />
              </td>

              <td>
                <select
                  value={row.am}
                  onChange={(e) =>
                    handleRowChange(index, "am", e.target.value)
                  }
                >
                  <option>Manual</option>
                  <option>Auto</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button className="add-btn" onClick={addRow}>
        Add Row
      </button>

      <button className="submit-btn" onClick={handleSubmit}>
        {editId ? "Update" : "Submit"}
      </button>

      {/* LIST TABLE */}
      <table className="ap-list-table">
        <thead>
          <tr>
            <th>Sn</th>
            <th>Voucher Type</th>
            <th>Apply Date</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {list.map((item, index) => (
            <tr key={item._id}>
              <td>{index + 1}</td>
              <td>{item.voucherType?.outletName}</td>
              <td>{item.applyDate?.split("T")[0]}</td>
              <td>
                <button onClick={() => startEdit(item)}>Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}