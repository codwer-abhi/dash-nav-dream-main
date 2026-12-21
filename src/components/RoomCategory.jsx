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
      occ1: {
        highRate: "0",
        rackRate: "0",
        disk1Rate: "0",
        disk2Rate: "0",
        disk3Rate: "0",
      },
      occ2: {
        highRate: "0",
        rackRate: "0",
        disk1Rate: "0",
        disk2Rate: "0",
        disk3Rate: "0",
      },
      occ3: {
        highRate: "0",
        rackRate: "0",
        disk1Rate: "0",
        disk2Rate: "0",
        disk3Rate: "0",
      },
      occ4: {
        highRate: "0",
        rackRate: "0",
        disk1Rate: "0",
        disk2Rate: "0",
        disk3Rate: "0",
      },
    },
  };

  const [formData, setFormData] = useState(initialFormState);

  // ---------------- FETCH CHARGE LIST ----------------

  const fetchChargeList = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/charge-master/list`,
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const data = await res.json();

      setChargeList(data.data || []);
    } catch (err) {
      console.log("Charge fetch error", err);
    }
  };

  // ---------------- FETCH ROOM CATEGORY LIST ----------------

  const fetchList = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/room-category/list`,
        {
          headers: {
            Authorization: auth.token,
          },
        }
      );

      const data = await res.json();

      setCategoryList(data.data || []);
      setLoading(false);
    } catch (err) {
      console.log("Room category fetch error", err);
      setLoading(false);
    }
  };

  // ---------------- USE EFFECT ----------------

  useEffect(() => {
    if (auth.isAuthenticated) {
      fetchList();
      fetchChargeList();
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

  // =====================================================
  // CREATE ROOM CATEGORY
  // =====================================================

  const handleSubmit = async () => {
    try {
      const payload = new FormData();

      // ---------------- NORMAL FIELDS ----------------

      payload.append("roomType", formData.roomType);
      payload.append("multiplePerson", formData.multiplePerson);
      payload.append("shortName", formData.shortName);
      payload.append("roomsAvailable", formData.roomsAvailable);
      payload.append("revenueCharge", formData.revenueCharge);
      payload.append("includeRoomCount", formData.includeRoomCount);
      payload.append("mapCode", formData.mapCode);

      // ---------------- AMENITIES ----------------

      const amenitiesArray = formData.amenities
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item !== "");

      payload.append(
        "amenities",
        JSON.stringify(amenitiesArray)
      );

      // ---------------- IMAGES ----------------

      if (formData.images && formData.images.length > 0) {
        Array.from(formData.images).forEach((img) => {
          payload.append("images", img);
        });
      }

      // ---------------- RATES ----------------

      const ratesArray = [
        {
          occType: "occ1",
          highRate: Number(formData.rates.occ1.highRate) || 0,
          rackRate: Number(formData.rates.occ1.rackRate) || 0,
          disk1: Number(formData.rates.occ1.disk1Rate) || 0,
          disk2: Number(formData.rates.occ1.disk2Rate) || 0,
          disk3: Number(formData.rates.occ1.disk3Rate) || 0,
        },
        {
          occType: "occ2",
          highRate: Number(formData.rates.occ2.highRate) || 0,
          rackRate: Number(formData.rates.occ2.rackRate) || 0,
          disk1: Number(formData.rates.occ2.disk1Rate) || 0,
          disk2: Number(formData.rates.occ2.disk2Rate) || 0,
          disk3: Number(formData.rates.occ2.disk3Rate) || 0,
        },
        {
          occType: "occ3",
          highRate: Number(formData.rates.occ3.highRate) || 0,
          rackRate: Number(formData.rates.occ3.rackRate) || 0,
          disk1: Number(formData.rates.occ3.disk1Rate) || 0,
          disk2: Number(formData.rates.occ3.disk2Rate) || 0,
          disk3: Number(formData.rates.occ3.disk3Rate) || 0,
        },
        {
          occType: "occ4",
          highRate: Number(formData.rates.occ4.highRate) || 0,
          rackRate: Number(formData.rates.occ4.rackRate) || 0,
          disk1: Number(formData.rates.occ4.disk1Rate) || 0,
          disk2: Number(formData.rates.occ4.disk2Rate) || 0,
          disk3: Number(formData.rates.occ4.disk3Rate) || 0,
        },
      ];

      payload.append(
        "rates",
        JSON.stringify(ratesArray)
      );

      // ---------------- DEBUG ----------------

      for (const [key, value] of payload.entries()) {
        console.log("FORM DATA:", key, value);
      }

      // ---------------- API ----------------

      const res = await fetch(
        `http://localhost:4000/room-category/create`,
        {
          method: "POST",
          headers: {
            Authorization: auth.token,
          },
          body: payload,
        }
      );

      const data = await res.json();

      console.log(
        "Create Room Category Response:",
        data
      );

      if (res.ok) {
        toast.success("Room Category Created!");

        setFormData({
          ...initialFormState,
        });

        fetchList();
      } else {
        toast.error(
          data.message ||
            "Error creating room category"
        );

        console.error(
          "Backend Error:",
          data
        );
      }
    } catch (error) {
      console.error(
        "Create Room Category Error:",
        error
      );

      toast.error("Something went wrong");
    }
  };

  // =====================================================
  // START EDIT
  // =====================================================

  const startEdit = (row) => {
    setEditMode(true);
    setEditId(row.id);

    // ---------------- FORMAT RATE ----------------

    const formatRate = (item = {}) => ({
      highRate:
        item.highRate !== undefined &&
        item.highRate !== null
          ? String(item.highRate)
          : "0",

      rackRate:
        item.rackRate !== undefined &&
        item.rackRate !== null
          ? String(item.rackRate)
          : "0",

      disk1Rate:
        item.disk1 !== undefined &&
        item.disk1 !== null
          ? String(item.disk1)
          : "0",

      disk2Rate:
        item.disk2 !== undefined &&
        item.disk2 !== null
          ? String(item.disk2)
          : "0",

      disk3Rate:
        item.disk3 !== undefined &&
        item.disk3 !== null
          ? String(item.disk3)
          : "0",
    });

    const rates = row.rates || [];

    const rateObj = {
      occ1: formatRate(
        rates.find(
          (r) => r.occType === "occ1"
        )
      ),

      occ2: formatRate(
        rates.find(
          (r) => r.occType === "occ2"
        )
      ),

      occ3: formatRate(
        rates.find(
          (r) => r.occType === "occ3"
        )
      ),

      occ4: formatRate(
        rates.find(
          (r) => r.occType === "occ4"
        )
      ),
    };

    // ---------------- AMENITIES ----------------
    // Backend se array aata hai
    // Input ko string chahiye

    const amenitiesValue = Array.isArray(
      row.amenities
    )
      ? row.amenities.join(", ")
      : row.amenities || "";

    // ---------------- SET FORM ----------------

    setFormData({
      roomType: row.roomType || "",
      multiplePerson:
        row.multiplePerson ?? "",
      shortName: row.shortName || "",
      roomsAvailable:
        row.roomsAvailable ?? "",
      revenueCharge:
        row.revenueCharge || "",
      includeRoomCount:
        row.includeRoomCount || "Active",
      amenities: amenitiesValue,
      mapCode: row.mapCode || "",
      images: [],
      rates: rateObj,
    });
  };

  // =====================================================
  // UPDATE ROOM CATEGORY
  // =====================================================

  const handleUpdate = async () => {
    try {
      const payload = new FormData();

      // ---------------- NORMAL FIELDS ----------------

      payload.append(
        "roomType",
        formData.roomType
      );

      payload.append(
        "multiplePerson",
        formData.multiplePerson
      );

      payload.append(
        "shortName",
        formData.shortName
      );

      payload.append(
        "roomsAvailable",
        formData.roomsAvailable
      );

      payload.append(
        "revenueCharge",
        formData.revenueCharge
      );

      payload.append(
        "includeRoomCount",
        formData.includeRoomCount
      );

      payload.append(
        "mapCode",
        formData.mapCode
      );

      // ---------------- AMENITIES ----------------

      const amenitiesArray = formData.amenities
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item !== "");

      payload.append(
        "amenities",
        JSON.stringify(amenitiesArray)
      );

      // ---------------- IMAGES ----------------

      if (
        formData.images &&
        formData.images.length > 0
      ) {
        Array.from(formData.images).forEach(
          (img) => {
            payload.append("images", img);
          }
        );
      }

      // ---------------- RATES ----------------

      const ratesArray = [
        {
          occType: "occ1",

          highRate:
            Number(
              formData.rates.occ1.highRate
            ) || 0,

          rackRate:
            Number(
              formData.rates.occ1.rackRate
            ) || 0,

          disk1:
            Number(
              formData.rates.occ1.disk1Rate
            ) || 0,

          disk2:
            Number(
              formData.rates.occ1.disk2Rate
            ) || 0,

          disk3:
            Number(
              formData.rates.occ1.disk3Rate
            ) || 0,
        },

        {
          occType: "occ2",

          highRate:
            Number(
              formData.rates.occ2.highRate
            ) || 0,

          rackRate:
            Number(
              formData.rates.occ2.rackRate
            ) || 0,

          disk1:
            Number(
              formData.rates.occ2.disk1Rate
            ) || 0,

          disk2:
            Number(
              formData.rates.occ2.disk2Rate
            ) || 0,

          disk3:
            Number(
              formData.rates.occ2.disk3Rate
            ) || 0,
        },

        {
          occType: "occ3",

          highRate:
            Number(
              formData.rates.occ3.highRate
            ) || 0,

          rackRate:
            Number(
              formData.rates.occ3.rackRate
            ) || 0,

          disk1:
            Number(
              formData.rates.occ3.disk1Rate
            ) || 0,

          disk2:
            Number(
              formData.rates.occ3.disk2Rate
            ) || 0,

          disk3:
            Number(
              formData.rates.occ3.disk3Rate
            ) || 0,
        },

        {
          occType: "occ4",

          highRate:
            Number(
              formData.rates.occ4.highRate
            ) || 0,

          rackRate:
            Number(
              formData.rates.occ4.rackRate
            ) || 0,

          disk1:
            Number(
              formData.rates.occ4.disk1Rate
            ) || 0,

          disk2:
            Number(
              formData.rates.occ4.disk2Rate
            ) || 0,

          disk3:
            Number(
              formData.rates.occ4.disk3Rate
            ) || 0,
        },
      ];

      payload.append(
        "rates",
        JSON.stringify(ratesArray)
      );

      // ---------------- DEBUG ----------------

      console.log(
        "UPDATE ID:",
        editId
      );

      for (const [key, value] of payload.entries()) {
        console.log(
          "UPDATE FORM DATA:",
          key,
          value
        );
      }

      // ---------------- API ----------------

      const res = await fetch(
        `http://localhost:4000/room-category/update/${editId}`,
        {
          method: "PUT",
          headers: {
            Authorization: auth.token,
          },
          body: payload,
        }
      );

      const data = await res.json();

      console.log(
        "Update Room Category Response:",
        data
      );

      if (res.ok) {
        toast.success(
          "Updated Successfully"
        );

        setEditMode(false);
        setEditId(null);

        setFormData({
          ...initialFormState,
        });

        fetchList();
      } else {
        toast.error(
          data.message ||
            "Error updating room category"
        );

        console.error(
          "Update Backend Error:",
          data
        );
      }
    } catch (error) {
      console.error(
        "Update Room Category Error:",
        error
      );

      toast.error(
        "Something went wrong"
      );
    }
  };

  // =====================================================
  // DELETE
  // =====================================================

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure?"
      )
    ) {
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:4000/room-category/delete/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: auth.token,
          },
        }
      );

      if (res.ok) {
        toast.success(
          "Deleted Successfully"
        );

        setCategoryList(
          categoryList.filter(
            (x) => x.id !== id
          )
        );
      } else {
        const data = await res.json();

        toast.error(
          data.message ||
            "Delete failed"
        );
      }
    } catch (error) {
      console.error(
        "Delete error:",
        error
      );

      toast.error(
        "Something went wrong"
      );
    }
  };

  // =====================================================
  // FILTER
  // =====================================================

  const filtered =
    categoryList.filter(
      (row) =>
        row.roomType
          ?.toLowerCase()
          .includes(
            search.toLowerCase()
          ) ||
        row.mapCode
          ?.toLowerCase()
          .includes(
            search.toLowerCase()
          )
    );

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="rc-wrapper">

      {/* ---------- FORM ---------- */}

      <div className="rc-card">

        <div className="rc-grid">

          <div className="rc-field">
            <label>
              Room Type
            </label>

            <input
              name="roomType"
              value={
                formData.roomType
              }
              onChange={
                handleChange
              }
            />
          </div>

          <div className="rc-field">
            <label>
              Multiple Person
            </label>

            <input
              name="multiplePerson"
              value={
                formData.multiplePerson
              }
              onChange={
                handleChange
              }
            />
          </div>

          <div className="rc-field two-col">
            <label>
              Short Name
            </label>

            <input
              name="shortName"
              value={
                formData.shortName
              }
              onChange={
                handleChange
              }
            />
          </div>

          <div className="rc-field two-col">
            <label>
              Rooms Available
            </label>

            <input
              name="roomsAvailable"
              value={
                formData.roomsAvailable
              }
              onChange={
                handleChange
              }
            />
          </div>

          <div className="rc-field two-col">

            <label>
              Revenue Charge
            </label>

            <select
              name="revenueCharge"
              value={
                formData.revenueCharge
              }
              onChange={
                handleChange
              }
            >

              <option value="">
                -- Select Revenue Charge --
              </option>

              {chargeList.map(
                (charge) => (
                  <option
                    key={charge.id}
                    value={
                      charge.chargeName
                    }
                  >
                    {
                      charge.chargeName
                    }
                  </option>
                )
              )}

            </select>

          </div>

          <div className="rc-field two-col">

            <label>
              Include Room Count
            </label>

            <select
              name="includeRoomCount"
              value={
                formData.includeRoomCount
              }
              onChange={
                handleChange
              }
            >

              <option value="Active">
                Active
              </option>

              <option value="Inactive">
                Inactive
              </option>

            </select>

          </div>

          <div className="rc-field two-col">

            <label>
              Amenities
            </label>

            <input
              name="amenities"
              value={
                formData.amenities
              }
              onChange={
                handleChange
              }
              placeholder="WiFi, AC, TV"
            />

          </div>

          <div className="rc-field two-col">

            <label>
              Map Code
            </label>

            <input
              name="mapCode"
              value={
                formData.mapCode
              }
              onChange={
                handleChange
              }
            />

          </div>

          <div className="rc-field full">

            <label>
              Images
            </label>

            <input
              type="file"
              multiple
              onChange={
                handleImageChange
              }
            />

          </div>

        </div>

      </div>

      {/* ---------- RATE TABLE ---------- */}

      <div className="rc-rate-card">

        <table className="rc-rate-table">

          <thead>

            <tr>
              <th>
                Occ Type
              </th>

              <th>
                High Rate
              </th>

              <th>
                Rack Rate
              </th>

              <th>
                Disk 1
              </th>

              <th>
                Disk 2
              </th>

              <th>
                Disk 3
              </th>
            </tr>

          </thead>

          <tbody>

            {[
              "occ1",
              "occ2",
              "occ3",
              "occ4",
            ].map((occ) => (

              <tr key={occ}>

                <td>
                  {occ.toUpperCase()}
                </td>

                {[
                  "highRate",
                  "rackRate",
                  "disk1Rate",
                  "disk2Rate",
                  "disk3Rate",
                ].map(
                  (rate) => (

                    <td key={rate}>

                      <input
                        value={
                          formData.rates[
                            occ
                          ][rate]
                        }
                        onChange={(e) =>
                          handleRateChange(
                            occ,
                            rate,
                            e.target.value
                          )
                        }
                      />

                    </td>

                  )
                )}

              </tr>

            ))}

          </tbody>

        </table>

        <button
          className="rc-submit"
          onClick={
            editMode
              ? handleUpdate
              : handleSubmit
          }
        >
          {
            editMode
              ? "Update"
              : "Submit"
          }
        </button>

      </div>

      {/* ---------- LIST TABLE ---------- */}

      <div className="rc-table-box">

        <div className="search-box">

          <label>
            Search:
          </label>

          <input
            type="text"
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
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

            {filtered.map(
              (row, i) => (

                <tr key={row.id}>

                  <td>
                    {i + 1}
                  </td>

                  <td>
                    {row.roomType}
                  </td>

                  <td>
                    {row.mapCode}
                  </td>

                  <td>
                    {row.shortName}
                  </td>

                  <td>
                    {row.revenueCharge}
                  </td>

                  <td>

                    <button
                      className="rc-btn rc-edit-btn"
                      onClick={() =>
                        startEdit(row)
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="rc-btn rc-delete-btn"
                      onClick={() =>
                        handleDelete(
                          row.id
                        )
                      }
                    >
                      Delete
                    </button>

                  </td>

                </tr>

              )
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}