import React, { useState, useEffect } from "react";
import "../styles/RoomMaster.css";
import { useAuth } from "./authcontext";
import toast from "react-hot-toast";
import API_URL from "../utils/apiUrl.jsx";
export default function RoomMaster() {
  const { auth } = useAuth();
const [chargeList, setChargeList] = useState([]);

  const [categoryList, setCategoryList] = useState([]);
  const [search, setSearch] = useState("");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

 const [formData, setFormData] = useState({
  roomNo: "",
  roomName: "",
  roomCategory: "",
  chargeMaster: "",   // ✅ ADD THIS
  multiplePerson: false,
  houseKeeping: "No",
  status: "Active",
  photo: null,
  rates: {
    occ1: { highRate: "0", rackRate: "0", disk1Rate: "0", disk2Rate: "0", disk3Rate: "0" },
    occ2: { highRate: "0", rackRate: "0", disk1Rate: "0", disk2Rate: "0", disk3Rate: "0" },
    occ3: { highRate: "0", rackRate: "0", disk1Rate: "0", disk2Rate: "0", disk3Rate: "0" },
  }
});


  // ---------------- FETCH CATEGORY ----------------
 const fetchCategories = async () => {
  const res = await fetch(`http://localhost:4000/room-category/list`, {
    headers: { Authorization: auth.token },
  });

  const data = await res.json();
 const alldata = data.data || [];
 console.log("Fetched Categories:", alldata.roomType);

  // Set array correctly
  setCategoryList(data.data || []);

};


  // ---------------- FETCH ROOMS ----------------
  const fetchList = async () => {
    try {
      const res = await fetch(`http://localhost:4000/room-master/list`, {
        headers: { Authorization: auth.token },
      });
      const data = await res.json();
      setList(data.data || []);
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };
const fetchCharges = async () => {
  try {
    const res = await fetch(`http://localhost:4000/charge-master/list`, {
      headers: { Authorization: auth.token },
    });
    const data = await res.json();
    setChargeList(data.data || []);
  } catch (err) {
    console.log(err);
  }
};

  useEffect(() => {
  if (auth.isAuthenticated) {
    fetchList();
    fetchCategories();
    fetchCharges();   // ✅ ADD
  }
}, [auth.isAuthenticated]);


  // ---------------- INPUT HANDLERS ----------------
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBoolean = (name) => {
    setFormData({ ...formData, [name]: !formData[name] });
  };

  const handleRateChange = (occ, field, value) => {
    setFormData({
      ...formData,
      rates: {
        ...formData.rates,
        [occ]: {
          ...formData.rates[occ],
          [field]: value,
        },
      },
    });
  };

  const handlePhoto = (e) => {
    setFormData({ ...formData, photo: e.target.files[0] });
  };

  // ---------------- SUBMIT ----------------
  const handleSubmit = async () => {
    if (!formData.roomName.trim()) return toast.error("Enter Room Name");
    if (!formData.roomCategory) return toast.error("Select Room Category");

    const payload = new FormData();
    payload.append("roomNo", formData.roomNo);
    payload.append("roomName", formData.roomName);
    payload.append("roomCategory", formData.roomCategory);
    payload.append("chargeMaster", formData.chargeMaster);
    payload.append("multiplePerson", formData.multiplePerson);
    payload.append("houseKeeping", formData.houseKeeping);
    payload.append("status", formData.status);
    payload.append("photo", formData.photo);

    const ratesArray = [
      { occType: "occ1", ...formData.rates.occ1 },
      { occType: "occ2", ...formData.rates.occ2 },
      { occType: "occ3", ...formData.rates.occ3 }
    ];

    payload.append("rates", JSON.stringify(ratesArray));

    try {
      const res = await fetch(`http://localhost:4000/room-master/create`, {
        method: "POST",
        headers: { Authorization: auth.token },
        body: payload,
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Room Created Successfully!");
        fetchList();
        setFormData({
  roomNo: "",
  roomName: "",
  roomCategory: "",
  chargeMaster: "",   // ✅ ADD THIS
  multiplePerson: false,
  houseKeeping: "No",
  status: "Active",
  photo: null,
  rates: {
    occ1: { highRate: "0", rackRate: "0", disk1Rate: "0", disk2Rate: "0", disk3Rate: "0" },
    occ2: { highRate: "0", rackRate: "0", disk1Rate: "0", disk2Rate: "0", disk3Rate: "0" },
    occ3: { highRate: "0", rackRate: "0", disk1Rate: "0", disk2Rate: "0", disk3Rate: "0" },
  }
})
      } 
      else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
    }
  };

  // ---------------- EDIT ----------------
  const startEdit = (row) => {
    setEditMode(true);
    setEditId(row.id);

    const rateObj = {
      occ1: row.rates.find((r) => r.occType === "occ1") || {},
      occ2: row.rates.find((r) => r.occType === "occ2") || {},
      occ3: row.rates.find((r) => r.occType === "occ3") || {},
    };

   setFormData({
  roomNo: row.roomNo,
  roomName: row.roomName,
  roomCategory: row.roomCategory?.id,
  chargeMaster: row.chargeMaster?.id,   // ✅ IMPORTANT
  multiplePerson: row.multiplePerson,
  houseKeeping: row.houseKeeping,
  status: row.status,
  photo: null,
  rates: rateObj,
});

  };

  // ---------------- UPDATE ----------------
  const handleUpdate = async () => {
    const payload = new FormData();

    payload.append("roomNo", formData.roomNo);
    payload.append("roomName", formData.roomName);
    payload.append("roomCategory", formData.roomCategory);
    payload.append("chargeMaster", formData.chargeMaster);
    payload.append("multiplePerson", formData.multiplePerson);
    payload.append("houseKeeping", formData.houseKeeping);
    payload.append("status", formData.status);

    if (formData.photo) payload.append("photo", formData.photo);

    const ratesArray = [
      { occType: "occ1", ...formData.rates.occ1 },
      { occType: "occ2", ...formData.rates.occ2 },
      { occType: "occ3", ...formData.rates.occ3 }
    ];

    payload.append("rates", JSON.stringify(ratesArray));

    const res = await fetch(`http://localhost:4000/room-master/${editId}`, {
      method: "PUT",
      headers: { Authorization: auth.token },
      body: payload,
    });

    if (res.ok) {
      toast.success("Room Updated!");
      setEditMode(false);
      fetchList();
    }
  };

  // ---------------- DELETE ----------------
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;

    const res = await fetch(`http://localhost:4000/room-master/${id}`, {
      method: "DELETE",
      headers: { Authorization: auth.token },
    });

    if (res.ok) {
      setList(list.filter((x) => x.id !== id));
    }
  };

  // ---------------- FILTER ----------------
  const filtered = list.filter((item) =>
    item.roomName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rm-wrapper">

      {/* FORM */}
      <div className="rm-card">
        <div className="rm-grid">
          <div className="rm-field">
            <label>Room No.</label>
            <input type="text" name="roomNo" value={formData.roomNo} onChange={handleChange} />
          </div>

          <div className="rm-field">
            <label>Room Name</label>
            <input type="text" name="roomName" value={formData.roomName} onChange={handleChange} />
          </div>

          <div className="rm-field">
            <label>Room Category</label>
          <select name="roomCategory" value={formData.roomCategory} onChange={handleChange}>
  <option value="">Select</option>

  {categoryList.map((c) => (
    <option key={c.id} value={c.id}>
      {c.roomType}   {/* <-- THIS IS WHAT YOU WANT */}
    </option>
  ))}

</select>
<div className="rm-field">
  <label>Charge Master</label>
  <select
    name="chargeMaster"
    value={formData.chargeMaster}
    onChange={handleChange}
  >
    <option value="">Select</option>
    {chargeList.map((charge) => (
      <option key={charge.id} value={charge.id}>
        {charge.chargeName}
      </option>
    ))}
  </select>
</div>

          </div>

          <div className="rm-field">
            <label>Multiple Person</label>
            <input type="checkbox" checked={formData.multiplePerson} onChange={() => handleBoolean("multiplePerson")} />
          </div>

          <div className="rm-field">
            <label>House Keeping</label>
            <select name="houseKeeping" value={formData.houseKeeping} onChange={handleChange}>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          <div className="rm-field">
            <label>Status</label>
            <select name="status" value={formData.status} onChange={handleChange}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="rm-field full">
            <label>Photo</label>
            <input type="file" onChange={handlePhoto} />
          </div>
        </div>
      </div>

      {/* RATE TABLE */}
      <div className="rm-rate-card">
        <table className="rm-rate-table">
          <thead>
            <tr>
              <th>Occ</th>
              <th>High</th>
              <th>Rack</th>
              <th>Disc1</th>
              <th>Disc2</th>
              <th>Disc3</th>
            </tr>
          </thead>

          <tbody>
            {["occ1", "occ2", "occ3"].map((occ) => (
              <tr key={occ}>
                <td>{occ.toUpperCase()}</td>
                {["highRate", "rackRate", "disk1Rate", "disk2Rate", "disk3Rate"].map((rate) => (
                  <td key={rate}>
                    <input
                      type="text"
                      value={formData.rates[occ][rate]}
                      onChange={(e) => handleRateChange(occ, rate, e.target.value)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        <button className="rm-submit" onClick={editMode ? handleUpdate : handleSubmit}>
          {editMode ? "Update" : "Submit"}
        </button>
      </div>

      {/* LIST */}
      <div className="rm-table-box">
        <input
          type="text"
          placeholder="Search Room..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <table className="rm-table">
          <thead>
            <tr>
              <th>Sn.</th>
              <th>Room No</th>
              <th>Name</th>
              <th>Category</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((row, i) => (
              <tr key={row.id}>
                <td>{i + 1}</td>
                <td>{row.roomNo}</td>
                <td>{row.roomName}</td>
                <td>{row.roomCategory?.roomType || "N/A"}</td>


                <td>
                  <button onClick={() => startEdit(row)}>Edit</button>
                  <button onClick={() => handleDelete(row.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}
