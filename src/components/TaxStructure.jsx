import React, { useEffect, useState } from "react";
import "../styles/TaxStructure.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function TaxStructure() {
  const { auth } = useAuth();
const [taxMasterList, setTaxMasterList] = useState([]);
  const [taxName, setTaxName] = useState("");
const [rows, setRows] = useState([
  {
    taxMaster: "",
    rate: "",
    applyOn: "",
    lowerLimit: "",
    upperLimit: "",
    comparison: "",
    condition: ""
  }
]);




  const [list, setList] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ---------------- FETCH LIST ---------------- */
  const fetchTaxStructures = async () => {
    try {
      const res = await fetch(`http://localhost:4000/tax-structure/list`, {
        headers: { Authorization: auth.token },
      });
      const data = await res.json();
      setList(data.data || []);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };
const fetchTaxMasters = async () => {
  try {
    const res = await fetch(`http://localhost:4000/tax-master/list`, {
      headers: { Authorization: auth.token }
    });

    const data = await res.json();
    setTaxMasterList(data.data || []);
  } catch (err) {
    console.log(err);
  }
};
useEffect(() => {
  if (auth.isAuthenticated) {
    fetchTaxStructures();
    fetchTaxMasters(); // ✅ TaxMaster data
  }
}, [auth.isAuthenticated]);

  /* ---------------- ROW CHANGE ---------------- */
  const handleRowChange = (index, e) => {
    const updated = [...rows];
    updated[index][e.target.name] = e.target.value;
    setRows(updated);
  };

  /* ---------------- SUBMIT ---------------- */
 const handleSubmit = async () => {
  if (!taxName.trim()) return toast.error("Enter Tax Structure Name");

  // 🔴 FRONTEND VALIDATION
  for (let i = 0; i < rows.length; i++) {
    if (!rows[i].taxMaster) {
      return toast.error(`Select Tax in row ${i + 1}`);
    }
  }

  try {
    const res = await fetch(`http://localhost:4000/tax-structure/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: auth.token,
      },
      body: JSON.stringify({
        taxStructureName: taxName,
        rows
      }),
    });

    const data = await res.json();

    if (res.ok) {
      toast.success("Tax Structure Created");
      resetForm();  
      fetchTaxStructures();
    } else {
      toast.error(data.message);
    }
  } catch (err) {
    console.log(err);
  }
};


  /* ---------------- EDIT ---------------- */
const startEdit = (row) => {
  setEditId(row.id);
  setTaxName(row.taxStructureName);

  const mappedRows = row.rows.map(r => ({
  taxMaster: r.taxMaster?.id || r.taxMaster || "",
  rate: r.rate || "",
  applyOn: r.applyOn || "",
  lowerLimit: r.lowerLimit || "",
  comparison: r.comparison || "",
  upperLimit: r.upperLimit || "",
  condition: r.condition || "",
}));


  setRows(mappedRows);
};

 const handleUpdate = async () => {
  for (let i = 0; i < rows.length; i++) {
    if (!rows[i].taxMaster) {
      return toast.error(`Select Tax in row ${i + 1}`);
    }
  }

  const res = await fetch(
    `http://localhost:4000/tax-structure/update/${editId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: auth.token,
      },
      body: JSON.stringify({
        taxStructureName: taxName,
        rows
      }),
    }
  );

  if (res.ok) {
    toast.success("Updated Successfully");
    resetForm();
    fetchTaxStructures();
  }
};


  /* ---------------- DELETE ---------------- */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this tax structure?")) return;

    await fetch(`http://localhost:4000/tax-structure/delete/${id}`, {
      method: "DELETE",
      headers: { Authorization: auth.token },
    });

    fetchTaxStructures();
  };
const addNewRow = () => {
  setRows(prev => [
    ...prev,
    {
      taxMaster: "",
      rate: "",
      applyOn: "",
      lowerLimit: "",
      upperLimit: "",
      comparison: "",
      condition: ""
    }
  ]);
};
const handleKeyDown = (e, rowIndex) => {
  if (e.key === "Enter") {
    e.preventDefault();

    // ✅ Sirf last row pe Enter ho tab new row add ho
    if (rowIndex === rows.length - 1) {
      addNewRow();
    }
  }
};

  return (
    <div className="tax-wrapper">
      {/* ---------- FORM ---------- */}
      <div className="tax-form">
        <label>Tax Structure Name</label>
        <input
          value={taxName}
          onChange={(e) => setTaxName(e.target.value)}
          placeholder="Enter tax structure name"
        />

        <table className="tax-input-table">
          <thead>
            <tr>
              <th>Tax Name</th>
              <th>Rate</th>
              <th>Apply On</th>
              <th>L Limit</th>
              <th>Comparison</th>
              <th>U Limit</th>
              <th>Condition</th>
            </tr>
          </thead>

          <tbody>
  {rows.map((row, i) => (
    <tr key={i}>
      {/* TAX NAME */}
      <td>
      <select
  name="taxMaster"
  value={row.taxMaster}
  onChange={(e) => handleRowChange(i, e)}
  onKeyDown={(e) => handleKeyDown(e, i)}
>
  <option value="">Select Tax</option>
  {taxMasterList.map((t) => (
    <option key={t.id} value={t.id}>
      {t.taxName}
    </option>
  ))}
</select>

      </td>

      {/* RATE */}
      <td>
        <input
          name="rate"
          value={row.rate}
          onChange={(e) => handleRowChange(i, e)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          placeholder="0.00"
        />
      </td>

      {/* APPLY ON */}
      <td>
        <select
          name="applyOn"
          value={row.applyOn}
          onChange={(e) => handleRowChange(i, e)}
          onKeyDown={(e) => handleKeyDown(e, i)}
        >
          <option value="">Select</option>
          <option value="On Base Amount">On Base Amount</option>
          <option value="On Running Total">On Running Total</option>
          <option value="On Previous Tax Amount">On Previous Tax Amount</option>
        </select>
      </td>

      {/* LOWER LIMIT */}
      <td>
        <input
          name="lowerLimit"
          value={row.lowerLimit}
          onChange={(e) => handleRowChange(i, e)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          placeholder="0.00"
        />
      </td>

      {/* COMPARISON */}
      <td>
       <select
  name="comparison"
  value={row.comparison}
  onChange={(e) => handleRowChange(i, e)}
  onKeyDown={(e) => handleKeyDown(e, i)}
>
  <option value="">Select</option>
  <option value="<">{`<`}</option>
  <option value="<=">{`<=`}</option>
  <option value=">">{`>`}</option>
  <option value=">=">{`>=`}</option>
  <option value="BETWEEN">Between</option>
</select>

      </td>

      {/* UPPER LIMIT */}
      <td>
        <input
          name="upperLimit"
          value={row.upperLimit}
          onChange={(e) => handleRowChange(i, e)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          placeholder="0.00"
        />
      </td>

      {/* CONDITION */}
      <td>
        <select
          name="condition"
          value={row.condition}
          onChange={(e) => handleRowChange(i, e)}
          onKeyDown={(e) => handleKeyDown(e, i)}
        >
          <option value="">Select</option>
          <option value="Room Rate">Room Rate</option>
          <option value="Rack Rate">Rack Rate</option>
          <option value="Room Tarrif">Room Tarrif</option>
          <option value="Declared Tarrif">Declared Tarrif</option>
        </select>
      </td>
    </tr>
  ))}
</tbody>

        </table>

        <button onClick={editId ? handleUpdate : handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* ---------- LIST ---------- */}
      <div className="tax-list">
        <table>
          <thead>
            <tr>
              <th>Sn</th>
              <th>Name</th>
              <th>Property Id</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr><td colSpan="4">Loading...</td></tr>
            ) : (
              list.map((row, i) => (
                <tr key={row.id}>
                  <td>{i + 1}</td>
                  <td>{row.taxStructureName}</td>
                  <td>{row.propertyId}</td>
                  <td>
                    <button className="edit" onClick={() => startEdit(row)}>Edit</button>
                    <button className="delete" onClick={() => handleDelete(row.id)}>Delete</button>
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
