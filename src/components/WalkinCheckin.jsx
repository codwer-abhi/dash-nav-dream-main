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

  // ---------------- ADDITIONAL GUESTS ----------------
  const [guestMembers, setGuestMembers] = useState([]);

  const createEmptyGuest = () => ({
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
  });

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

  // ---------------- RESET FORM ----------------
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
    setGuestMembers([]);
  };

  // ---------------- AUTO CALCULATE CHECKOUT ----------------
  useEffect(() => {
    if (!form.checkInDate || !form.nights) return;

    const checkOutDate = new Date(form.checkInDate);

    checkOutDate.setDate(
      checkOutDate.getDate() + Number(form.nights)
    );

    const outDate = checkOutDate
      .toISOString()
      .split("T")[0];

    setForm((prev) => ({
      ...prev,
      checkOutDate: outDate,
      checkOutTime: "11:00",
    }));
  }, [form.checkInDate, form.nights]);

  // ---------------- AUTO CHECK-IN TIME ----------------
  useEffect(() => {
    if (form.checkInDate && !form.checkInTime) {
      const now = new Date();

      const hours = String(
        now.getHours()
      ).padStart(2, "0");

      const mins = String(
        now.getMinutes()
      ).padStart(2, "0");

      setForm((prev) => ({
        ...prev,
        checkInTime: `${hours}:${mins}`,
      }));
    }
  }, [form.checkInDate]);

  // ---------------- HANDLE INPUTS ----------------
  const handleInput = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleCheckbox = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.checked,
    });
  };

  // ---------------- ADDITIONAL GUEST FUNCTIONS ----------------
  const addGuestMember = () => {
    setGuestMembers((prev) => [
      ...prev,
      createEmptyGuest(),
    ]);
  };

  const removeGuestMember = (index) => {
    setGuestMembers((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  const handleGuestMemberChange = (
    index,
    field,
    value
  ) => {
    setGuestMembers((prev) => {
      const updated = [...prev];

      updated[index] = {
        ...updated[index],
        [field]: value,
      };

      return updated;
    });
  };

  // =====================================================
  // ADDITIONAL GUEST STATE CHANGE
  // =====================================================
  const handleGuestMemberStateChange = (
    index,
    stateId
  ) => {
    const selectedState = stateList.find(
      (s) =>
        String(s.id) === String(stateId)
    );

    if (!selectedState) return;

    const countryId =
      selectedState.countryId?.id ||
      selectedState.countryId ||
      "";

    setGuestMembers((prev) => {
      const updated = [...prev];

      updated[index] = {
        ...updated[index],
        state: stateId,
        country: countryId,
      };

      return updated;
    });
  };

  // =====================================================
  // ADDITIONAL GUEST CITY CHANGE
  // CITY -> STATE -> COUNTRY AUTO
  // =====================================================
  const handleGuestMemberCityChange = (
    index,
    cityId
  ) => {
    const selectedCity = cityList.find(
      (c) =>
        String(c.id) === String(cityId)
    );

    if (!selectedCity) return;

    const matchedState = stateList.find(
      (s) =>
        s.stateName
          ?.trim()
          .toUpperCase() ===
        selectedCity.state
          ?.trim()
          .toUpperCase()
    );

    const countryId =
      matchedState?.countryId?.id ||
      matchedState?.countryId ||
      selectedCity?.countryId?.id ||
      selectedCity?.countryId ||
      "";

    setGuestMembers((prev) => {
      const updated = [...prev];

      updated[index] = {
        ...updated[index],

        city: cityId,

        state:
          matchedState?.id || "",

        country: countryId,
      };

      return updated;
    });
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

  // =====================================================
  // ROOM CHANGE
  // RATE WILL COME FROM PLAN MASTER
  // =====================================================
  const handleRoomChange = (
    index,
    field,
    value
  ) => {
    setRooms((prevRooms) => {
      const updated = [...prevRooms];

      updated[index] = {
        ...updated[index],
        [field]: value,
      };

      // ---------------- AUTO RATE FROM PLAN MASTER ----------------
      if (field === "plans") {
        const selectedPlan = planList.find(
          (plan) =>
            String(plan.id) ===
            String(value)
        );

        updated[index].rateRs =
          selectedPlan?.planAmount ?? "";
      }

      return updated;
    });
  };

  const removeRoom = (index) => {
    const updated = rooms.filter(
      (_, i) => i !== index
    );

    setRooms(updated);
  };

  // ---------------- FETCH DROPDOWNS ----------------
  useEffect(() => {
    if (!auth?.token) return;

    fetchDropdowns();
  }, [auth?.token]);

  const fetchDropdowns = async () => {
    try {
      const companyRes = await fetch(
        `http://localhost:4000/company/list`,
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const companyData =
        await companyRes.json();

      setCompanyList(
        companyData.data || []
      );

      // ---------------- BOOKING SOURCE ----------------
      const bsRes = await fetch(
        `http://localhost:4000/booking-source/list`,
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const bsData =
        await bsRes.json();

      setBookingSourceList(
        bsData.data || []
      );

      // ---------------- BUSINESS SOURCE ----------------
      const busRes = await fetch(
        `http://localhost:4000/business-source/list`,
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const busData =
        await busRes.json();

      setBusinessSourceList(
        busData.data || []
      );

      // ---------------- ROOM CATEGORY ----------------
      const roomCatRes = await fetch(
        `http://localhost:4000/room-category-data/room-category`,
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const roomCatData =
        await roomCatRes.json();

      setRoomCategoryList(
        roomCatData.data || []
      );

      // ---------------- ROOM MASTER ----------------
      const roomMasterRes = await fetch(
        `http://localhost:4000/room-master/list`,
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const roomMasterData =
        await roomMasterRes.json();

      setRoomMasterList(
        roomMasterData.data || []
      );

      // ---------------- PLAN MASTER ----------------
      const planRes = await fetch(
        `http://localhost:4000/plan-master/list`,
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const planData =
        await planRes.json();

      setPlanList(
        planData.data || []
      );

      // ---------------- CITY ----------------
      const cityRes = await fetch(
        `http://localhost:4000/city/list`,
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const cityData =
        await cityRes.json();

      setCityList(
        cityData.data || []
      );

      // ---------------- STATE ----------------
      const stateRes = await fetch(
        `http://localhost:4000/state`,
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const stateData =
        await stateRes.json();

      setStateList(
        stateData.data || []
      );

      // ---------------- COUNTRY ----------------
      const countryRes = await fetch(
        `http://localhost:4000/country`,
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const countryData =
        await countryRes.json();

      setCountryList(
        countryData.data || []
      );

    } catch (err) {
      console.error(
        "Dropdown Fetch Error:",
        err
      );
    }
  };

  // ---------------- VALIDATION ----------------
  const validateForm = () => {
    if (!form.checkInDate)
      return toast.error(
        "Check-In Date required"
      );

    if (!form.checkInTime)
      return toast.error(
        "Check-In Time required"
      );

    if (!form.nights)
      return toast.error(
        "Nights required"
      );

    // MAIN GUEST
    if (!form.guestFullName.trim())
      return toast.error(
        "Guest full name required"
      );

    if (!form.mobile.trim())
      return toast.error(
        "Mobile number required"
      );

    // BILLING
    if (!form.company)
      return toast.error(
        "Company required"
      );

    if (!form.bookingSource)
      return toast.error(
        "Booking Source required"
      );

    if (!form.businessSource)
      return toast.error(
        "Business Source required"
      );

    // ADDRESS
    if (!form.city)
      return toast.error(
        "City required"
      );

    if (!form.state)
      return toast.error(
        "State required"
      );

    if (!form.country)
      return toast.error(
        "Country required"
      );

    // ROOMS
    for (
      let i = 0;
      i < rooms.length;
      i++
    ) {
      const r = rooms[i];

      if (!r.roomType)
        return toast.error(
          `Room Type required in row ${i + 1}`
        );

      if (!r.room)
        return toast.error(
          `Room Number required in row ${i + 1}`
        );

      if (!r.plans)
        return toast.error(
          `Plan required in row ${i + 1}`
        );

      if (
        r.rateRs === "" ||
        r.rateRs === null ||
        r.rateRs === undefined
      ) {
        return toast.error(
          `Rate required in row ${i + 1}`
        );
      }

      if (Number(r.adult) <= 0)
        return toast.error(
          `At least 1 Adult required in row ${i + 1}`
        );
    }

    return true;
  };

  // ---------------- SUBMIT ----------------
  const handleCheckIn = async () => {
    if (!validateForm()) return;

    const payload = {
      hotelId: auth?.user?.hotelId,
      userId: auth?.user?.id,

      ...form,

      nights: Number(form.nights),

      rooms,

      roomInclusions,

      guestMembers,
    };

    try {
      const res = await fetch(
        `http://localhost:4000/checkin/create`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
            Authorization: auth.token,
          },

          body: JSON.stringify(payload),
        }
      );

      const data =
        await res.json();

      if (res.ok) {
        toast.success(
          "Check-In Successful!"
        );

        resetForm();

        setTimeout(() => {
          navigate(
            "/front-office/room-status"
          );
        }, 1000);
      } else {
        toast.error(
          data.message ||
          "Check-in failed"
        );
      }

    } catch (error) {
      console.log(error);

      toast.error(
        "Server error"
      );
    }
  };

  // ---------------- ROOM TYPES ----------------
  const roomTypes = [
    ...new Set(
      roomMasterList
        .filter(
          (rm) => rm.roomCategory
        )
        .map(
          (rm) =>
            rm.roomCategory.roomType
        )
    ),
  ];

  // ---------------- BOOKED ROOMS ----------------
  const fetchBookedRooms = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/checkin/my-checkins`,
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const data =
        await res.json();

      setBookedRooms(
        data.data || []
      );

    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (!auth?.token) return;

    fetchBookedRooms();
  }, [auth?.token]);

  const isRoomBooked = (
    roomId
  ) => {
    if (
      !form.checkInDate ||
      !form.checkOutDate
    ) {
      return false;
    }

    return bookedRooms.some(
      (b) =>
        !b.isCheckedOut &&
        b.rooms?.some(
          (r) =>
            String(r.room) ===
              String(roomId) &&
            b.checkInDate <
              form.checkOutDate &&
            b.checkOutDate >
              form.checkInDate
        )
    );
  };

  // =====================================================
  // MAIN GUEST STATE CHANGE
  // =====================================================
  const handleStateChange = (
    stateId
  ) => {
    const selectedState =
      stateList.find(
        (s) =>
          String(s.id) ===
          String(stateId)
      );

    if (!selectedState) return;

    const countryId =
      selectedState.countryId?.id ||
      selectedState.countryId ||
      "";

    setForm((prev) => ({
      ...prev,
      state: stateId,
      country: countryId,
    }));
  };

  // =====================================================
  // MAIN GUEST CITY CHANGE
  // CITY -> STATE -> COUNTRY AUTO
  // =====================================================
  const handleCityChange = (
    cityId
  ) => {
    const selectedCity =
      cityList.find(
        (c) =>
          String(c.id) ===
          String(cityId)
      );

    if (!selectedCity) return;

    const matchedState =
      stateList.find(
        (s) =>
          s.stateName
            ?.trim()
            .toUpperCase() ===
          selectedCity.state
            ?.trim()
            .toUpperCase()
      );

    const countryId =
      matchedState?.countryId?.id ||
      matchedState?.countryId ||
      selectedCity?.countryId?.id ||
      selectedCity?.countryId ||
      "";

    setForm((prev) => ({
      ...prev,

      city: cityId,

      state:
        matchedState?.id || "",

      country: countryId,
    }));
  };

  // ---------------- BUSINESS DATE ----------------
  useEffect(() => {
    if (!auth?.token) return;

    const loadBusinessDate = async () => {
      try {
        const res = await fetch(
          "http://localhost:4000/night-audit/business-date",
          {
            method: "GET",
            headers: {
              Authorization: auth.token,
            },
          }
        );

        const data =
          await res.json();

        console.log(
          "Business Date API Response:",
          data
        );

        if (!res.ok) {
          console.error(
            "Business Date API Error:",
            data
          );
          return;
        }

        if (data.businessDate) {
          const businessDate =
            new Date(
              data.businessDate
            );

          const year =
            businessDate.getFullYear();

          const month = String(
            businessDate.getMonth() + 1
          ).padStart(2, "0");

          const day = String(
            businessDate.getDate()
          ).padStart(2, "0");

          const formattedBusinessDate =
            `${year}-${month}-${day}`;

          const now = new Date();

          const hours = String(
            now.getHours()
          ).padStart(2, "0");

          const mins = String(
            now.getMinutes()
          ).padStart(2, "0");

          setForm((prev) => ({
            ...prev,
            checkInDate:
              formattedBusinessDate,
            checkInTime:
              `${hours}:${mins}`,
          }));

          console.log(
            "Check-In Date Set To:",
            formattedBusinessDate
          );
        }

      } catch (err) {
        console.error(
          "Business Date Fetch Error:",
          err
        );
      }
    };

    loadBusinessDate();
  }, [auth?.token]);

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="checkin-containera">

      {/* =================================================
          TOP SECTION
      ================================================= */}

      <div className="top-sectiona">

        <div className="fielda">
          <label>
            Check-In Date
          </label>

          <input
            type="date"
            name="checkInDate"
            value={
              form.checkInDate
            }
            readOnly
          />
        </div>

        <div className="fielda">
          <label>
            Check-In Time
          </label>

          <input
            type="time"
            name="checkInTime"
            value={
              form.checkInTime
            }
            onChange={
              handleInput
            }
          />
        </div>

        <div className="fielda">
          <label>
            Nights
          </label>

          <input
            type="number"
            name="nights"
            value={
              form.nights
            }
            onChange={
              handleInput
            }
          />
        </div>

        <div className="fielda">
          <label>
            Check-Out Date
          </label>

          <input
            type="date"
            name="checkOutDate"
            value={
              form.checkOutDate
            }
            readOnly
          />
        </div>

        <div className="fielda">
          <label>
            Check-Out Time
          </label>

          <input
            type="time"
            name="checkOutTime"
            value={
              form.checkOutTime
            }
            onChange={
              handleInput
            }
          />
        </div>

        <div className="fielda">
          <label>
            Remarks
          </label>

          <input
            type="text"
            name="remarks"
            value={
              form.remarks
            }
            onChange={
              handleInput
            }
          />
        </div>

        <div className="fielda">
          <label>
            Pick Up/Drop
          </label>

          <input
            type="text"
            name="pickupDrop"
            value={
              form.pickupDrop
            }
            onChange={
              handleInput
            }
          />
        </div>

      </div>

      {/* =================================================
          BILLING / BUSINESS
      ================================================= */}

      <h3 className="section-titlea">
        BILLING / BUSINESS DETAILS
      </h3>

      <div className="guest-infoa">

        <div className="fielda">
          <label>
            Company
          </label>

          <select
            name="company"
            value={
              form.company
            }
            onChange={
              handleInput
            }
          >
            <option value="">
              Select Company
            </option>

            {companyList.map(
              (item) => (
                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.accountName}
                </option>
              )
            )}
          </select>
        </div>

        <div className="a">
          <label>
            Booking Source
          </label>

          <select
            name="bookingSource"
            value={
              form.bookingSource
            }
            onChange={
              handleInput
            }
          >
            <option value="">
              Select Booking Source
            </option>

            {bookingSourceList.map(
              (item) => (
                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </option>
              )
            )}
          </select>
        </div>

        <div className="a">
          <label>
            Business Source
          </label>

          <select
            name="businessSource"
            value={
              form.businessSource
            }
            onChange={
              handleInput
            }
          >
            <option value="">
              Select Business Source
            </option>

            {businessSourceList.map(
              (item) => (
                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </option>
              )
            )}
          </select>
        </div>

        <div className="a">
          <label>
            Bill To
          </label>

          <select
            name="billTo"
            value={
              form.billTo
            }
            onChange={
              handleInput
            }
          >
            <option value="">
              Select Bill To
            </option>
          </select>
        </div>

      </div>

      {/* =================================================
          ROOMS
      ================================================= */}

      <div className="room-tablea">

        <div className="table-headera">

          <span>
            Room Type
          </span>

          <span>
            Room
          </span>

          <span>
            Adult
          </span>

          <span>
            Child
          </span>

          <span>
            Plans
          </span>

          <span>
            Rate Rs.
          </span>

          <span>
            Tax Inc.
          </span>

          <span>
            Leader
          </span>

          <span>
            Action
          </span>

        </div>

        {rooms.map(
          (room, index) => (

            <div
              className="table-rowa"
              key={index}
            >

              {/* ROOM TYPE */}
              <select
                value={
                  room.roomType
                }
                onChange={(e) => {

                  const selectedType =
                    e.target.value;

                  const firstRoom =
                    roomMasterList.find(
                      (rm) =>
                        rm.roomCategory
                          ?.roomType ===
                        selectedType
                    );

                  handleRoomChange(
                    index,
                    "roomType",
                    selectedType
                  );

                  handleRoomChange(
                    index,
                    "room",
                    firstRoom?.id || ""
                  );

                }}
              >

                <option value="">
                  Select Room Type
                </option>

                {roomTypes.map(
                  (type, i) => (

                    <option
                      key={i}
                      value={type}
                    >
                      {type}
                    </option>

                  )
                )}

              </select>

              {/* ROOM NUMBER */}
              <select
                value={
                  room.room
                }
                onChange={(e) => {

                  const selectedRoomId =
                    e.target.value;

                  const selectedRoom =
                    roomMasterList.find(
                      (rm) =>
                        String(rm.id) ===
                        String(
                          selectedRoomId
                        )
                    );

                  handleRoomChange(
                    index,
                    "room",
                    selectedRoomId
                  );

                  handleRoomChange(
                    index,
                    "roomType",
                    selectedRoom
                      ?.roomCategory
                      ?.roomType || ""
                  );

                }}
              >

                <option value="">
                  Select Room No
                </option>

                {roomMasterList
                  .filter(
                    (rm) =>
                      (
                        !room.roomType ||
                        rm.roomCategory
                          ?.roomType ===
                          room.roomType
                      ) &&
                      !isRoomBooked(
                        rm.id
                      )
                  )
                  .map(
                    (rm) => (

                      <option
                        key={rm.id}
                        value={rm.id}
                      >
                        {rm.roomNo}
                      </option>

                    )
                  )}

              </select>

              {/* ADULT */}
              <input
                type="number"
                value={
                  room.adult
                }
                onChange={(e) =>
                  handleRoomChange(
                    index,
                    "adult",
                    e.target.value
                  )
                }
              />

              {/* CHILD */}
              <input
                type="number"
                value={
                  room.child
                }
                onChange={(e) =>
                  handleRoomChange(
                    index,
                    "child",
                    e.target.value
                  )
                }
              />

              {/* PLAN */}
              <select
                value={
                  room.plans
                }
                onChange={(e) =>
                  handleRoomChange(
                    index,
                    "plans",
                    e.target.value
                  )
                }
              >

                <option value="">
                  Select Plan
                </option>

                {planList.map(
                  (plan) => (

                    <option
                      key={plan.id}
                      value={plan.id}
                    >
                      {plan.planName}
                    </option>

                  )
                )}

              </select>

              {/* RATE FROM PLAN MASTER */}
              <input
                type="number"
                value={
                  room.rateRs
                }
                readOnly
              />

              {/* TAX INC */}
              <select
                value={
                  room.taxInc
                }
                onChange={(e) =>
                  handleRoomChange(
                    index,
                    "taxInc",
                    e.target.value
                  )
                }
              >
                <option>
                  Yes
                </option>

                <option>
                  No
                </option>
              </select>

              {/* LEADER */}
              <select
                value={
                  room.leader
                }
                onChange={(e) =>
                  handleRoomChange(
                    index,
                    "leader",
                    e.target.value
                  )
                }
              >

                <option>
                  No
                </option>

                <option>
                  Yes
                </option>

              </select>

              {/* DELETE ROOM */}
              {rooms.length > 1 && (

                <button
                  className="delete-btna"
                  onClick={() =>
                    removeRoom(index)
                  }
                >
                  🗑
                </button>

              )}

            </div>

          )
        )}

      </div>

      <button
        className="btn-rooma"
        onClick={() =>
          setShowRoomInclusion(true)
        }
      >
        + Room Inclusion
      </button>

      <button
        className="add-room-btna"
        onClick={addRoom}
      >
        + Add Room
      </button>

      <br />

      {/* =================================================
          MAIN GUEST INFORMATION
      ================================================= */}

      <h3 className="section-titlea">
        GUEST INFORMATION
      </h3>

      <div className="guest-infoa">

        <div className="">
          <label>
            Title
          </label>

          <select
            name="guestTitle"
            value={
              form.guestTitle
            }
            onChange={
              handleInput
            }
          >

            <option>
              Mr.
            </option>

            <option>
              Mrs.
            </option>

            <option>
              Ms.
            </option>

          </select>
        </div>

        <div className="fielda">
          <label>
            Full Name
          </label>

          <input
            type="text"
            name="guestFullName"
            value={
              form.guestFullName
            }
            onChange={
              handleInput
            }
          />
        </div>

        <div className="fielda">
          <label>
            Mobile
          </label>

          <input
            name="mobile"
            value={
              form.mobile
            }
            onChange={
              handleInput
            }
          />
        </div>

        <div className="fielda">
          <label>
            Email
          </label>

          <input
            name="email"
            value={
              form.email
            }
            onChange={
              handleInput
            }
          />
        </div>

        <div className="a">
          <label>
            City
          </label>

          <select
            name="city"
            value={
              form.city
            }
            onChange={(e) =>
              handleCityChange(
                e.target.value
              )
            }
          >

            <option value="">
              Select City
            </option>

            {cityList.map(
              (c) => (

                <option
                  key={c.id}
                  value={c.id}
                >
                  {c.cityName}
                </option>

              )
            )}

          </select>
        </div>

        <div className="a">
          <label>
            State
          </label>

          <select
            name="state"
            value={
              form.state
            }
            onChange={(e) =>
              handleStateChange(
                e.target.value
              )
            }
          >

            <option value="">
              Select State
            </option>

            {stateList.map(
              (s) => (

                <option
                  key={s.id}
                  value={s.id}
                >
                  {s.stateName}
                </option>

              )
            )}

          </select>
        </div>

        <div className="a">
          <label>
            Country
          </label>

          <select
            name="country"
            value={
              form.country
            }
            disabled
          >

            <option value="">
              Select Country
            </option>

            {countryList.map(
              (c) => (

                <option
                  key={c.id}
                  value={c.id}
                >
                  {c.countryName}
                </option>

              )
            )}

          </select>
        </div>

        <div className="fielda">
          <label>
            Nationality
          </label>

          <input
            name="nationality"
            value={
              form.nationality
            }
            onChange={
              handleInput
            }
          />
        </div>

        <div className="fielda">
          <label>
            Zip Code
          </label>

          <input
            name="zipCode"
            value={
              form.zipCode
            }
            onChange={
              handleInput
            }
          />
        </div>

        <div className="fielda">
          <label>
            Address 1
          </label>

          <input
            name="address1"
            value={
              form.address1
            }
            onChange={
              handleInput
            }
          />
        </div>

        <div className="fielda">
          <label>
            Address 2
          </label>

          <input
            name="address2"
            value={
              form.address2
            }
            onChange={
              handleInput
            }
          />
        </div>

        <div className="fielda">

          <label>

            <span>
              Complimentary Room
            </span>

            <input
              type="checkbox"
              name="complimentaryRoom"
              checked={
                form.complimentaryRoom
              }
              onChange={
                handleCheckbox
              }
            />

          </label>

        </div>

      </div>

      {/* =================================================
          ADD GUEST BUTTON
      ================================================= */}

      <button
        className="add-room-btna"
        type="button"
        onClick={
          addGuestMember
        }
      >
        + Add Guest
      </button>

      <br />

      {/* =================================================
          ADDITIONAL GUEST MEMBERS
      ================================================= */}

      {guestMembers.map(
        (guest, index) => (

          <React.Fragment
            key={index}
          >

            <h3 className="section-titlea">

              GUEST INFORMATION{" "}
              {index + 2}

            </h3>

            <div className="guest-infoa">

              <div className="">
                <label>
                  Title
                </label>

                <select
                  value={
                    guest.guestTitle
                  }
                  onChange={(e) =>
                    handleGuestMemberChange(
                      index,
                      "guestTitle",
                      e.target.value
                    )
                  }
                >

                  <option>
                    Mr.
                  </option>

                  <option>
                    Mrs.
                  </option>

                  <option>
                    Ms.
                  </option>

                </select>

              </div>

              <div className="fielda">

                <label>
                  Full Name
                </label>

                <input
                  type="text"
                  value={
                    guest.guestFullName
                  }
                  onChange={(e) =>
                    handleGuestMemberChange(
                      index,
                      "guestFullName",
                      e.target.value
                    )
                  }
                />

              </div>

              <div className="fielda">

                <label>
                  Mobile
                </label>

                <input
                  value={
                    guest.mobile
                  }
                  onChange={(e) =>
                    handleGuestMemberChange(
                      index,
                      "mobile",
                      e.target.value
                    )
                  }
                />

              </div>

              <div className="fielda">

                <label>
                  Email
                </label>

                <input
                  value={
                    guest.email
                  }
                  onChange={(e) =>
                    handleGuestMemberChange(
                      index,
                      "email",
                      e.target.value
                    )
                  }
                />

              </div>

              <div className="a">

                <label>
                  City
                </label>

                <select
                  value={
                    guest.city
                  }
                  onChange={(e) =>
                    handleGuestMemberCityChange(
                      index,
                      e.target.value
                    )
                  }
                >

                  <option value="">
                    Select City
                  </option>

                  {cityList.map(
                    (c) => (

                      <option
                        key={c.id}
                        value={c.id}
                      >
                        {c.cityName}
                      </option>

                    )
                  )}

                </select>

              </div>

              <div className="a">

                <label>
                  State
                </label>

                <select
                  value={
                    guest.state
                  }
                  onChange={(e) =>
                    handleGuestMemberStateChange(
                      index,
                      e.target.value
                    )
                  }
                >

                  <option value="">
                    Select State
                  </option>

                  {stateList.map(
                    (s) => (

                      <option
                        key={s.id}
                        value={s.id}
                      >
                        {s.stateName}
                      </option>

                    )
                  )}

                </select>

              </div>

              <div className="a">

                <label>
                  Country
                </label>

                <select
                  value={
                    guest.country
                  }
                  disabled
                >

                  <option value="">
                    Select Country
                  </option>

                  {countryList.map(
                    (c) => (

                      <option
                        key={c.id}
                        value={c.id}
                      >
                        {c.countryName}
                      </option>

                    )
                  )}

                </select>

              </div>

              <div className="fielda">

                <label>
                  Nationality
                </label>

                <input
                  value={
                    guest.nationality
                  }
                  onChange={(e) =>
                    handleGuestMemberChange(
                      index,
                      "nationality",
                      e.target.value
                    )
                  }
                />

              </div>

              <div className="fielda">

                <label>
                  Zip Code
                </label>

                <input
                  value={
                    guest.zipCode
                  }
                  onChange={(e) =>
                    handleGuestMemberChange(
                      index,
                      "zipCode",
                      e.target.value
                    )
                  }
                />

              </div>

              <div className="fielda">

                <label>
                  Address 1
                </label>

                <input
                  value={
                    guest.address1
                  }
                  onChange={(e) =>
                    handleGuestMemberChange(
                      index,
                      "address1",
                      e.target.value
                    )
                  }
                />

              </div>

              <div className="fielda">

                <label>
                  Address 2
                </label>

                <input
                  value={
                    guest.address2
                  }
                  onChange={(e) =>
                    handleGuestMemberChange(
                      index,
                      "address2",
                      e.target.value
                    )
                  }
                />

              </div>

              <button
                className="delete-btna"
                type="button"
                onClick={() =>
                  removeGuestMember(
                    index
                  )
                }
              >
                🗑 Remove Guest
              </button>

            </div>

          </React.Fragment>

        )
      )}

      {/* =================================================
          OTHER INFORMATION
      ================================================= */}

      <h3 className="section-titlea">
        OTHER INFORMATION
      </h3>

      <div className="other-infoa">

        <label>

          <input
            type="checkbox"
            name="sendEmailCheckout"
            checked={
              form.sendEmailCheckout
            }
            onChange={
              handleCheckbox
            }
          />

          Send Email At Checkout

        </label>

        <label>

          <input
            type="checkbox"
            name="suppressRate"
            checked={
              form.suppressRate
            }
            onChange={
              handleCheckbox
            }
          />

          Suppress Rate On Registration Card

        </label>

      </div>

      {/* =================================================
          BUTTONS
      ================================================= */}

      <div className="btn-rowa">

        <button
          className="cancel-btna"
          type="button"
          onClick={resetForm}
        >
          Cancel
        </button>

        <button
          className="checkin-btna"
          type="button"
          onClick={
            handleCheckIn
          }
        >
          Check In
        </button>

      </div>

      {/* =================================================
          ROOM INCLUSION MODAL
      ================================================= */}

      {showRoomInclusion && (

        <RoomInclusionModal
          onClose={() =>
            setShowRoomInclusion(
              false
            )
          }
          onSave={(data) =>
            setRoomInclusions(
              data
            )
          }
        />

      )}

    </div>
  );
};

export default CheckInForm;