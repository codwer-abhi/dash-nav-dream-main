import React, { useState, useEffect } from "react";
import "../styles/WalkinCheckin.css";
import { useAuth } from "./authcontext";
import RoomInclusionModal from "./RoomInclusionModal";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
const CheckInForm = () => {
  const { auth } = useAuth();
const navigate = useNavigate();
  // ---------------- DROPDOWN LISTS ----------------
  const [companyList, setCompanyList] = useState([]);
  const [bookingSourceList, setBookingSourceList] = useState([]);
  const [businessSourceList, setBusinessSourceList] = useState([]);
  const [roomCategoryList, setRoomCategoryList] = useState([]);
  const [roomMasterList, setRoomMasterList] = useState([]);
  const [planList, setPlanList] = useState([]);
const [showRoomInclusion, setShowRoomInclusion] = useState(false);
const [roomInclusions, setRoomInclusions] = useState([]);
const [bookedRooms, setBookedRooms] = useState([]);
const [cityList, setCityList] = useState([]);
const [stateList, setStateList] = useState([]);
const [countryList, setCountryList] = useState([]);

  // ---------------- FORM STATE ----------------
  const [form, setForm] = useState({
    checkInDate: "",
    checkInTime: "",
    nights: 1,
    checkOutDate: "",
    checkOutTime: "",
    remarks: "",
    pickupDrop: "",

    company: "",
    bookingSource: "",
    businessSource: "",
    billTo: "",

    guestTitle: "Mr.",
    guestFullName: "",
    mobile: "",
    email: "",
    city: "",
    state: "",
    country: "",
    nationality: "",
    zipCode: "",
    address1: "",
    address2: "",

    sendEmailCheckout: false,
    suppressRate: false,
    complimentaryRoom: false,
  });
const resetForm = () => {
  setForm({
    checkInDate: "",
    checkInTime: "",
    nights: 1,
    checkOutDate: "",
    checkOutTime: "",
    remarks: "",
    pickupDrop: "",

    company: "",
    bookingSource: "",
    businessSource: "",
    billTo: "",

    guestTitle: "Mr.",
    guestFullName: "",
    mobile: "",
    email: "",
    city: "",
    state: "",
    country: "",
    nationality: "",
    zipCode: "",
    address1: "",
    address2: "",

    sendEmailCheckout: false,
    suppressRate: false,
    complimentaryRoom: false,
  });

  setRooms([
    {
      roomType: "",
      room: "",
      adult: 2,
      child: 0,
      plans: "",
      rateRs: "",
      taxInc: "Yes",
      leader: "No",
    },
  ]);

  setRoomInclusions([]);
};
  // ---------------- AUTO CALCULATE CHECKOUT ----------------
  const mergeDateTime = (date, time) => {
    if (!date || !time) return null;
    return new Date(`${date}T${time}:00`);
  };

 useEffect(() => {
  if (!form.checkInDate || !form.nights) return;

  const checkOutDate = new Date(form.checkInDate);
  checkOutDate.setDate(
    checkOutDate.getDate() + Number(form.nights)
  );

  const outDate = checkOutDate.toISOString().split("T")[0];

  setForm((prev) => ({
    ...prev,
    checkOutDate: outDate,
    checkOutTime: "11:00" // hotel standard checkout
  }));
}, [form.checkInDate, form.nights]);


  useEffect(() => {
    if (form.checkInDate && !form.checkInTime) {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const mins = String(now.getMinutes()).padStart(2, "0");

      setForm((prev) => ({
        ...prev,
        checkInTime: `${hours}:${mins}`,
      }));
    }
  }, [form.checkInDate]);

  // ---------------- HANDLE INPUTS ----------------
  const handleInput = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCheckbox = (e) => {
    setForm({ ...form, [e.target.name]: e.target.checked });
  };

  // ---------------- ROOMS STATE ----------------
  const [rooms, setRooms] = useState([
    {
      roomType: "",
      room: "",
      adult: 2,
      child: 0,
      plans: "",
      rateRs: "",
      taxInc: "Yes",
      leader: "No",
    },
  ]);

  const addRoom = () => {
    setRooms([
      ...rooms,
      {
        roomType: "",
        room: "",
        adult: 2,
        child: 0,
        plans: "",
        rateRs: "",
        taxInc: "Yes",
        leader: "No",
      },
    ]);
  };

const handleRoomChange = (index, field, value) => {
  const updated = [...rooms];
  updated[index][field] = value;

  // 🔥 AUTO RATE LOGIC
  if (field === "room" || field === "adult") {
    const roomId = field === "room" ? value : updated[index].room;
    const adult = field === "adult" ? value : updated[index].adult;

    const rate = getRateByAdult(roomId, adult);

    updated[index].rateRs = rate;
  }

  setRooms(updated);
};

  const removeRoom = (index) => {
    const updated = rooms.filter((_, i) => i !== index);
    setRooms(updated);
  };

  // ---------------- FETCH DROPDOWNS ----------------
  useEffect(() => {
    fetchDropdowns();
  }, []);

  const fetchDropdowns = async () => {
    try {
      const companyRes = await fetch(`${API_URL}/company/list`, {
        headers: { Authorization: auth.token },
      });
      const companyData = await companyRes.json();
      setCompanyList(companyData.data || []);

      const bsRes = await fetch(`${API_URL}/booking-source/list`, {
        headers: { Authorization: auth.token },
      });
      const bsData = await bsRes.json();
      setBookingSourceList(bsData.data || []);

      const busRes = await fetch(`${API_URL}/business-source/list`, {
        headers: { Authorization: auth.token },
      });
      const busData = await busRes.json();
      setBusinessSourceList(busData.data || []);

      const roomCatRes = await fetch(
        `${API_URL}/room-category-data/room-category`,
        {
          headers: { Authorization: auth.token },
        }
      );
      const roomCatData = await roomCatRes.json();
      setRoomCategoryList(roomCatData.data || []);

      const roomMasterRes = await fetch(`${API_URL}/room-master/list`, {
        headers: { Authorization: auth.token },
      });
      const roomMasterData = await roomMasterRes.json();
      setRoomMasterList(roomMasterData.data || []);

      const planRes = await fetch(`${API_URL}/plan-master/list`, {
        headers: { Authorization: auth.token },
      });
      const planData = await planRes.json();
      setPlanList(planData.data || []);

      // CITY
const cityRes = await fetch(`${API_URL}/city/list`, {
  headers: { Authorization: auth.token },
});
const cityData = await cityRes.json();
setCityList(cityData.data || []);

// STATE
const stateRes = await fetch(`${API_URL}/state`, {
  headers: { Authorization: auth.token },
});
const stateData = await stateRes.json();
setStateList(stateData.data || []);

// COUNTRY
const countryRes = await fetch(`${API_URL}/country`, {
  headers: { Authorization: auth.token },
});
const countryData = await countryRes.json();
setCountryList(countryData.data || []);

    } catch (err) {
      console.error("Dropdown Fetch Error:", err);
    }
  };
const validateForm = () => {
  // 🔹 BASIC DETAILS
  if (!form.checkInDate) return toast.error("Check-In Date required");
  if (!form.checkInTime) return toast.error("Check-In Time required");
  if (!form.nights) return toast.error("Nights required");

  // 🔹 GUEST DETAILS
  if (!form.guestFullName.trim()) return toast.error("Guest full name required");
  if (!form.mobile.trim()) return toast.error("Mobile number required");

  // 🔹 BILLING DETAILS
  if (!form.company) return toast.error("Company required");
  if (!form.bookingSource) return toast.error("Booking Source required");
  if (!form.businessSource) return toast.error("Business Source required");

  // 🔹 ADDRESS DETAILS
  if (!form.city) return toast.error("City required");
  if (!form.state) return toast.error("State required");
  if (!form.country) return toast.error("Country required");

  // 🔹 ROOM VALIDATION
  for (let i = 0; i < rooms.length; i++) {
    const r = rooms[i];

    if (!r.roomType) return toast.error(`Room Type required in row ${i + 1}`);
    if (!r.room) return toast.error(`Room Number required in row ${i + 1}`);
    if (!r.plans) return toast.error(`Plan required in row ${i + 1}`);
    if (!r.rateRs) return toast.error(`Rate required in row ${i + 1}`);

    if (Number(r.adult) <= 0)
      return toast.error(`At least 1 Adult required in row ${i + 1}`);
  }

  return true;
};
  // ---------------- SUBMIT ----------------
const handleCheckIn = async () => {
  if (!validateForm()) return;

  const payload = {
    hotelId: auth?.user?.hotelId,
    userId: auth?.user?._id,
    ...form,
    nights: Number(form.nights),
    rooms,
    roomInclusions,
  };

  try {
    const res = await fetch(`${API_URL}/checkin/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: auth.token,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (res.ok) {
      toast.success("Check-In Successful!");

      // ✅ RESET FORM
      resetForm();

      // ✅ NAVIGATE AFTER SMALL DELAY (better UX)
      setTimeout(() => {
        navigate("/front-office/room-status");
      }, 1000);
    } else {
      toast.error(data.message || "Check-in failed");
    }
  } catch (error) {
    console.log(error);
    toast.error("Server error");
  }
};
  const roomTypes = [
  ...new Set(
    roomMasterList
      .filter(rm => rm.roomCategory)
      .map(rm => rm.roomCategory.roomType)
  )
];
const fetchBookedRooms = async () => {
  try {
    const res = await fetch(`${API_URL}/checkin/my-checkins`, {
      headers: { Authorization: auth.token },
    });
    const data = await res.json();
    setBookedRooms(data.data || []);
  } catch (err) {
    console.log(err);
  }
};

useEffect(() => {
  fetchBookedRooms();
}, []);
const isRoomBooked = (roomId) => {
  if (!form.checkInDate || !form.checkOutDate) return false;

  return bookedRooms.some((b) =>
    !b.isCheckedOut &&                // ✅ ADD THIS
    b.rooms?.some(
      (r) =>
        String(r.room) === String(roomId) &&
        b.checkInDate < form.checkOutDate &&
        b.checkOutDate > form.checkInDate
    )
  );
};

// 🔹 When STATE selected → auto COUNTRY
const handleStateChange = (stateId) => {
  const selectedState = stateList.find(
    (s) => String(s._id) === String(stateId)
  );

  if (!selectedState) return;

  setForm((prev) => ({
    ...prev,
    state: stateId,
    country: selectedState.countryId?._id || ""
  }));
};

// 🔹 When CITY selected → auto STATE + COUNTRY
const handleCityChange = (cityId) => {
  const selectedCity = cityList.find(
    (c) => String(c._id) === String(cityId)
  );

  if (!selectedCity) return;

  // 🔹 Find state by NAME (because city.state is STRING)
  const matchedState = stateList.find(
    (s) => s.stateName.toUpperCase() === selectedCity.state
  );

  setForm((prev) => ({
    ...prev,
    city: cityId,
    state: matchedState?._id || "",
    country: matchedState?.countryId?._id || ""
  }));
};
// 🔹 Load Business Date for Check-In
useEffect(() => {
  const loadBusinessDate = async () => {
    try {
      const res = await fetch(
        `${API_URL}/night-audit/business-date`,
        {
          headers: {
            Authorization: auth.token
          }
        }
      );

      const data = await res.json();

      if (res.ok && data.businessDate) {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, "0");
        const mins = String(now.getMinutes()).padStart(2, "0");

        setForm((prev) => ({
          ...prev,
          checkInDate: data.businessDate, // ✅ AUDIT DATE
          checkInTime: `${hours}:${mins}`
        }));
      }
    } catch (err) {
      console.error("Business Date Fetch Error:", err);
    }
  };

  loadBusinessDate();
}, [auth.token]);
const getRateByAdult = (roomId, adultCount) => {
  const room = roomMasterList.find(
    (rm) => String(rm._id) === String(roomId)
  );

  if (!room || !room.rates) return "";

  const occKey = `occ${adultCount}`;

  const rateObj = room.rates.find(
    (r) => r.occType === occKey
  );

  return rateObj?.rackRate || "";
};
  // ---------------- UI ----------------
  return (
    <div className="checkin-containera">
      {/* Top Section */}
      <div className="top-sectiona">
        <div className="fielda">
          <label>Check-In Date</label>
          <input
  type="date"
  name="checkInDate"
  value={form.checkInDate}
  readOnly
/>

        </div>
        <div className="fielda">
          <label>Check-In Time</label>
          <input type="time" name="checkInTime" value={form.checkInTime} onChange={handleInput} />
        </div>
        <div className="fielda">
          <label>Nights</label>
          <input type="number" name="nights" value={form.nights} onChange={handleInput} />
        </div>
        <div className="fielda">
          <label>Check-Out Date</label>
          <input type="date" name="checkOutDate" value={form.checkOutDate} readOnly />
        </div>
        <div className="fielda">
          <label>Check-Out Time</label>
          <input type="time" name="checkOutTime" value={form.checkOutTime} onChange={handleInput} />
        </div>
        <div className="fielda">
          <label>Remarks</label>
          <input type="text" name="remarks" value={form.remarks} onChange={handleInput} />
        </div>
        <div className="fielda">
          <label>Pick Up/Drop</label>
          <input type="text" name="pickupDrop" value={form.pickupDrop} onChange={handleInput} />
        </div>
      </div>

      {/* Billing / Business Details */}
      <h3 className="section-titlea">BILLING / BUSINESS DETAILS</h3>
      <div className="guest-infoa">
        <div className="fielda">
          <label>Company</label>
          <select name="company" value={form.company} onChange={handleInput}>
            <option value="">Select Company</option>
            {companyList.map((item) => (
              <option key={item._id} value={item._id}>{item.accountName}</option>
            ))}
          </select>
        </div>

        <div className="a">
          <label>Booking Source</label>
          <select name="bookingSource" value={form.bookingSource} onChange={handleInput}>
            <option value="">Select Booking Source</option>
            {bookingSourceList.map((item) => (
              <option key={item._id} value={item._id}>{item.name}</option>
            ))}
          </select>
        </div>

        <div className="a">
          <label>Business Source</label>
          <select name="businessSource" value={form.businessSource} onChange={handleInput}>
            <option value="">Select Business Source</option>
            {businessSourceList.map((item) => (
              <option key={item._id} value={item._id}>{item.name}</option>
            ))}
          </select>
        </div>

        <div className="a">
          <label>Bill To</label>
          <select name="billTo" value={form.billTo} onChange={handleInput}>
            <option value="">Select Bill To</option>
          </select>
        </div>
      </div>

      {/* Rooms Table */}



      <div className="room-tablea">
        <div className="table-headera">
          <span>Room Type</span>
          <span>Room</span>
          <span>Adult</span>
          <span>Child</span>
          <span>Plans</span>
          <span>Rate Rs.</span>
          <span>Tax Inc.</span>
          <span>Leader</span>
          <span>Action</span>
        </div>

        {rooms.map((room, index) => (
          <div className="table-rowa" key={index}>
        <select
  value={room.roomType}
  onChange={(e) => {
    const selectedType = e.target.value;

    const firstRoom = roomMasterList.find(
      rm => rm.roomCategory?.roomType === selectedType
    );

    handleRoomChange(index, "roomType", selectedType);
    handleRoomChange(index, "room", firstRoom?._id || "");
  }}
>
  <option value="">Select Room Type</option>
  {roomTypes.map((type, i) => (
    <option key={i} value={type}>{type}</option>
  ))}
</select>



  <select
  value={room.room}
  onChange={(e) => {
    const selectedRoomId = e.target.value;

    const selectedRoom = roomMasterList.find(
      rm => String(rm._id) === String(selectedRoomId)
    );

    handleRoomChange(index, "room", selectedRoomId);
    handleRoomChange(
      index,
      "roomType",
      selectedRoom?.roomCategory?.roomType || ""
    );
  }}
>
  <option value="">Select Room No</option>

  {roomMasterList
    .filter(
      (rm) =>
        (!room.roomType ||
          rm.roomCategory?.roomType === room.roomType) &&
        !isRoomBooked(rm._id)   // ✅ ObjectId based
    )
    .map((rm) => (
      <option key={rm._id} value={rm._id}>
        {rm.roomNo}
      </option>
    ))}
</select>




            <input type="number" value={room.adult} onChange={(e) => handleRoomChange(index, "adult", e.target.value)} />
            <input type="number" value={room.child} onChange={(e) => handleRoomChange(index, "child", e.target.value)} />
            <select
              value={room.plans}
              onChange={(e) => handleRoomChange(index, "plans", e.target.value)}
            >
              <option value="">Select Plan</option>
              {planList.map((plan) => (
                <option key={plan._id} value={plan._id}>
                  {plan.planName}
                </option>
              ))}
            </select>

<input
  type="number"
  value={room.rateRs}
  readOnly
/>
            <select value={room.taxInc} onChange={(e) => handleRoomChange(index, "taxInc", e.target.value)}>
              <option>Yes</option>
              <option>No</option>
            </select>
            <select value={room.leader} onChange={(e) => handleRoomChange(index, "leader", e.target.value)}>
              <option>No</option>
              <option>Yes</option>
            </select>
            {rooms.length > 1 && (
  <button
    className="delete-btna"
    onClick={() => removeRoom(index)}
  >
    🗑
  </button>
)}

          </div>
        ))}
      </div>
      <button
  className="btn-rooma"
  onClick={() => setShowRoomInclusion(true)}
>
  + Room Inclusion
</button>

      <button className="add-room-btna" onClick={addRoom}>+ Add Room</button>
<br />
      {/* Guest Information */}
      <h3 className="section-titlea">GUEST INFORMATION</h3>
      <div className="guest-infoa">
        <div className="">
          <label>Title</label>
          <select name="guestTitle" value={form.guestTitle} onChange={handleInput}>
            <option>Mr.</option>
            <option>Mrs.</option>
            <option>Ms.</option>
          </select>
        </div>
        <div className="fielda">
          <label>Full Name</label>
          <input type="text" name="guestFullName" value={form.guestFullName} onChange={handleInput} />
        </div>
        <div className="fielda">
          <label>Mobile</label>
          <input name="mobile" value={form.mobile} onChange={handleInput} />
        </div>
        <div className="fielda">
          <label>Email</label>
          <input name="email" value={form.email} onChange={handleInput} />
        </div>
      <div className="a">
  <label>City</label>
  <select
  name="city"
  value={form.city}
  onChange={(e) => handleCityChange(e.target.value)}
>

    <option value="">Select City</option>
    {cityList.map((c) => (
      <option key={c._id} value={c._id}>
        {c.cityName}
      </option>
    ))}
  </select>
</div>

<div className="a">
  <label>State</label>
<select
  name="state"
  value={form.state}
  onChange={(e) => handleStateChange(e.target.value)}
>

    <option value="">Select State</option>
    {stateList.map((s) => (
      <option key={s._id} value={s._id}>
        {s.stateName}
      </option>
    ))}
  </select>
</div>

<div className="a">
  <label>Country</label>
  <select name="country" value={form.country} disabled>
    <option value="">Select Country</option>
    {countryList.map((c) => (
      <option key={c._id} value={c._id}>
        {c.countryName}
      </option>
    ))}
  </select>
</div>

        <div className="fielda">
          <label>Nationality</label>
          <input name="nationality" value={form.nationality} onChange={handleInput} />
        </div>
        <div className="fielda">
          <label>Zip Code</label>
          <input name="zipCode" value={form.zipCode} onChange={handleInput} />
        </div>
        <div className="fielda">
          <label>Address 1</label>
          <input name="address1" value={form.address1} onChange={handleInput} />
        </div>
        <div className="fielda">
          <label>Address 2</label>
          <input name="address2" value={form.address2} onChange={handleInput} />
        </div>
        <div className="fielda">
          <label>
            <span>Complimentary Room</span>
            <input type="checkbox" name="complimentaryRoom" checked={form.complimentaryRoom} onChange={handleCheckbox} />
          </label>
        </div>
      </div>

      {/* Other Information */}
      <h3 className="section-titlea">OTHER INFORMATION</h3>
      <div className="other-infoa">
        <label>
          <input type="checkbox" name="sendEmailCheckout" checked={form.sendEmailCheckout} onChange={handleCheckbox} />
          Send Email At Checkout
        </label>
        <label>
          <input type="checkbox" name="suppressRate" checked={form.suppressRate} onChange={handleCheckbox} />
          Suppress Rate On Registration Card
        </label>
      </div>

      {/* Buttons */}
      <div className="btn-rowa">
        <button className="cancel-btna">Cancel</button>
        <button className="checkin-btna" onClick={handleCheckIn}>Check In</button>
      </div>
      {showRoomInclusion && (
  <RoomInclusionModal
    onClose={() => setShowRoomInclusion(false)}
    onSave={(data) => setRoomInclusions(data)}
  />
)}

    </div>
  );
};

export default CheckInForm;
