import React, { useState, useEffect } from "react";
import "../styles/RoomCategory.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function RoomCategory() {
  const { auth } = useAuth();
const [chargeList, setChargeList] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  // ---------------- FORM DATA ----------------
  const initialFormState = {
  roomType: "",
  multiplePerson: "",
  shortName: "",
  roomsAvailable: "",
  revenueCharge: "",
  includeRoomCount: "Active",
  amenities: "",
  mapCode: "",
  images: [],
  rates: {
    occ1: { highRate: "0", rackRate: "0", disk1Rate: "0", disk2Rate: "0", disk3Rate: "0" },
    occ2: { highRate: "0", rackRate: "0", disk1Rate: "0", disk2Rate: "0", disk3Rate: "0" },
    occ3: { highRate: "0", rackRate: "0", disk1Rate: "0", disk2Rate: "0", disk3Rate: "0" },
    occ4: { highRate: "0", rackRate: "0", disk1Rate: "0", disk2Rate: "0", disk3Rate: "0" },
  },
};
const [formData, setFormData] = useState(initialFormState);
  const fetchChargeList = async () => {
  try {
    const res = await fetch(`${API_URL}/charge-master/list`, {
      headers: { Authorization: auth.token },
    });

    const data = await res.json();
    setChargeList(data.data || []);
  } catch (err) {
    console.log("Charge fetch error", err);
  }
};

  // ---------------- FETCH LIST ----------------
  const fetchList = async () => {
    try {
      const res = await fetch(`${API_URL}/room-category/list`, {
        headers: { Authorization: auth.token },
      });

      const data = await res.json();
      setCategoryList(data.data || []);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };
  useEffect(() => {
  if (auth.isAuthenticated) {
    fetchList();        // room category list
    fetchChargeList();  // charge master list
  }
}, [auth.isAuthenticated]);



  // ---------------- INPUT HANDLERS ----------------
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (e) => {
    setFormData({
      ...formData,
      images: e.target.files,
    });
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

  // ---------------- SUBMIT ----------------
  const handleSubmit = async () => {
    const payload = new FormData();

    Object.keys(formData).forEach((key) => {
      if (key !== "rates" && key !== "images") {
        payload.append(key, formData[key]);
      }
    });

    // images upload
    if (formData.images.length > 0) {
      Array.from(formData.images).forEach((img) => {
        payload.append("images", img);
      });
    }

    // rates
    const ratesArray = [
      { occType: "occ1", ...formData.rates.occ1 },
      { occType: "occ2", ...formData.rates.occ2 },
      { occType: "occ3", ...formData.rates.occ3 },
      { occType: "occ4", ...formData.rates.occ4 },
    ];

    payload.append("rates", JSON.stringify(ratesArray));

    const res = await fetch(`${API_URL}/room-category/create`, {
      method: "POST",
      headers: { Authorization: auth.token },
      body: payload,
    });

    const data = await res.json();

    if (res.ok) {
      toast.success("Room Category Created!");
      fetchList();
    }
    if (res.ok) {
  toast.success("Room Category Created!");
  fetchList();

  setFormData(initialFormState);   // ✅ reset form
}
    else {
      toast.error(data.message);
    }
  };

  // ---------------- START EDIT ----------------
 const startEdit = (row) => {
  setEditMode(true);
  setEditId(row._id);

  const formatRate = (item = {}) => ({
    highRate: item.highRate || "0",
    rackRate: item.rackRate || "0",
    disk1Rate: item.disk1Rate || "0",
    disk2Rate: item.disk2Rate || "0",
    disk3Rate: item.disk3Rate || "0",
  });

  const rateObj = {
    occ1: formatRate(row.rates.find(r => r.occType === "occ1")),
    occ2: formatRate(row.rates.find(r => r.occType === "occ2")),
    occ3: formatRate(row.rates.find(r => r.occType === "occ3")),
    occ4: formatRate(row.rates.find(r => r.occType === "occ4")),
  };

  setFormData({
    roomType: row.roomType,
    multiplePerson: row.multiplePerson,
    shortName: row.shortName,
    roomsAvailable: row.roomsAvailable,
    revenueCharge: row.revenueCharge,
    includeRoomCount: row.includeRoomCount,
    amenities: row.amenities,
    mapCode: row.mapCode,
    images: [],
    rates: rateObj,
  });
};


  // ---------------- UPDATE ----------------
  const handleUpdate = async () => {
    const payload = new FormData();

    Object.keys(formData).forEach((key) => {
      if (key !== "rates" && key !== "images") {
        payload.append(key, formData[key]);
      }
    });

    if (formData.images.length > 0) {
      Array.from(formData.images).forEach((img) => {
        payload.append("images", img);
      });
    }

    const ratesArray = [
      { occType: "occ1", ...formData.rates.occ1 },
      { occType: "occ2", ...formData.rates.occ2 },
      { occType: "occ3", ...formData.rates.occ3 },
      { occType: "occ4", ...formData.rates.occ4 },
    ];

    payload.append("rates", JSON.stringify(ratesArray));

 const res = await fetch(`${API_URL}/room-category/update/${editId}`, {
  method: "PUT",   // ⬅️ PUT हटाओ, POST कर दो
  headers: { Authorization: auth.token },
  body: payload,
});
console.log("all data",res);

    if (res.ok) {
      toast.success("Updated Successfully");
      setEditMode(false);
      fetchList();
    }
  };

  // ---------------- DELETE ----------------
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;

    const res = await fetch(`${API_URL}/room-category/delete/${id}`, {
      method: "DELETE",
      headers: { Authorization: auth.token },
    });

    if (res.ok) {
      setCategoryList(categoryList.filter((x) => x._id !== id));
    }
  };

  // ---------------- FILTER ----------------
  const filtered = categoryList.filter(
    (row) =>
      row.roomType?.toLowerCase().includes(search.toLowerCase()) ||
      row.mapCode?.includes(search)
  );

  return (
    <div className="rc-wrapper">

      {/* ---------- FORM ---------- */}
      <div className="rc-card">
        <div className="rc-grid">

          <div className="rc-field">
            <label>Room Type</label>
            <input name="roomType" value={formData.roomType} onChange={handleChange} />
          </div>

          <div className="rc-field">
            <label>Multiple Person</label>
            <input name="multiplePerson" value={formData.multiplePerson} onChange={handleChange} />
          </div>

          <div className="rc-field two-col">
            <label>Short Name</label>
            <input name="shortName" value={formData.shortName} onChange={handleChange} />
          </div>

          <div className="rc-field two-col">
            <label>Rooms Available</label>
            <input name="roomsAvailable" value={formData.roomsAvailable} onChange={handleChange} />
          </div>

          <div className="rc-field two-col">
            <label>Revenue Charge</label>
            <select
  name="revenueCharge"
  value={formData.revenueCharge}
  onChange={handleChange}
>
  <option value="">-- Select Revenue Charge --</option>

  {chargeList.map((charge) => (
    <option key={charge._id} value={charge.chargeName}>
      {charge.chargeName}
    </option>
  ))}
</select>

          </div>

          <div className="rc-field two-col">
            <label>Include Room Count</label>
            <select name="includeRoomCount" value={formData.includeRoomCount} onChange={handleChange}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="rc-field two-col">
            <label>Amenities</label>
            <input name="amenities" value={formData.amenities} onChange={handleChange} />
          </div>

          <div className="rc-field two-col">
            <label>Map Code</label>
            <input name="mapCode" value={formData.mapCode} onChange={handleChange} />
          </div>

          <div className="rc-field full">
            <label>Images</label>
            <input type="file" multiple onChange={handleImageChange} />
          </div>

        </div>
      </div>

      {/* ---------- RATE TABLE ---------- */}
      <div className="rc-rate-card">
        <table className="rc-rate-table">
          <thead>
            <tr>
              <th>Occ Type</th>
              <th>High Rate</th>
              <th>Rack Rate</th>
              <th>Disk 1</th>
              <th>Disk 2</th>
              <th>Disk 3</th>
            </tr>
          </thead>

          <tbody>
            {["occ1", "occ2", "occ3", "occ4"].map((occ) => (
              <tr key={occ}>
                <td>{occ.toUpperCase()}</td>

                {["highRate", "rackRate", "disk1Rate", "disk2Rate", "disk3Rate"].map((rate) => (
                  <td key={rate}>
                    <input
                      value={formData.rates[occ][rate]}
                      onChange={(e) => handleRateChange(occ, rate, e.target.value)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>

        </table>

        <button className="rc-submit" onClick={editMode ? handleUpdate : handleSubmit}>
          {editMode ? "Update" : "Submit"}
        </button>
      </div>

      {/* ---------- LIST TABLE ---------- */}
      <div className="rc-table-box">
        <div className="search-box">
          <label>Search:</label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Room Type / Map Code"
          />
        </div>

        <table className="rc-table">
          <thead>
            <tr>
              <th>Sn.</th>
              <th>Room Type</th>
              <th>Map Code</th>
              <th>Short Name</th>
              <th>Revenue</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((row, i) => (
              <tr key={row._id}>
                <td>{i + 1}</td>
                <td>{row.roomType}</td>
                <td>{row.mapCode}</td>
                <td>{row.shortName}</td>
                <td>{row.revenueCharge}</td>

                <td>
                  <button className="rc-btn rc-edit-btn" onClick={() => startEdit(row)}>
  Edit
</button>

<button className="rc-btn rc-delete-btn" onClick={() => handleDelete(row._id)}>
  Delete
</button>

                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </div>
  );
}
