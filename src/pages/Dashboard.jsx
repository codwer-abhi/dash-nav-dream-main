import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import "../styles/Dashboard.css";
import { useAuth } from "../components/authcontext";
import video from "../../public/huly_laser_remix_scene.webm"
import API_URL from "../utils/apiUrl.jsx";
const Dashboard = () => {
  const { auth } = useAuth();   // ✅ TOKEN FROM CONTEXT
  const [user, setUser] = useState(null);
const [time, setTime] = useState(new Date());
const [greeting, setGreeting] = useState("");
const [location, setLocation] = useState("Loading...");
const [checkins, setCheckins] = useState([]);
const [rooms, setRooms] = useState([]);

useEffect(() => {
  const fetchRooms = async () => {
    try {
      const res = await fetch(`http://localhost:4000/room-master/list`, {
        headers: { Authorization: auth.token },
      });

      const data = await res.json();
      setRooms(data.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  if (auth.token) fetchRooms();
}, [auth.token]);
const availableRooms = rooms.filter((room) => {
  return !checkins.some(
    (b) =>
      !b.isCheckedOut &&
      b.rooms?.some((r) => String(r.room) === String(room.id))
  );
}).length;
const totalRooms = rooms.length;

const occupiedRooms = totalRooms - availableRooms;

const occupancyPercent = totalRooms
  ? Math.round((occupiedRooms / totalRooms) * 100)
  : 0;
useEffect(() => {
  const fetchCheckins = async () => {
    try {
      const res = await fetch(`http://localhost:4000/checkin/my-checkins`, {
        headers: {
          Authorization: auth.token,
        },
      });

      const data = await res.json();

      if (res.ok) {
        setCheckins(data.data || []);
      }
    } catch (err) {
      console.log("Checkin Fetch Error:", err);
    }
  };

  if (auth.token) fetchCheckins();
}, [auth.token]);
const today = new Date().toISOString().slice(0, 10);
const todayValidCheckins = checkins.filter((c) => {
  return (
    c.checkInDate?.slice(0, 10) === today && 
    !c.billSettled   // ❌ settled हटाओ
  );
});
const totalCheckins = todayValidCheckins.length;




const todayCheckins = checkins.filter(
  (c) => c.checkInDate?.slice(0, 10) === today
).length;
const todayBooking = new Date().toISOString().slice(0, 10);

const todayBookingsCount = todayValidCheckins.length;
useEffect(() => {
  const interval = setInterval(() => {
    setTime(new Date());
  }, 1000);

  return () => clearInterval(interval);
}, []);

const seconds = time.getSeconds();
const minutes = time.getMinutes();
const hours = time.getHours();

const secondDeg = seconds * 6;
const minuteDeg = minutes * 6;
const hourDeg = hours * 30 + minutes * 0.5;

useEffect(() => {
  const interval = setInterval(() => {
    const now = new Date();
    setTime(now);

    const hour = now.getHours();

    if (hour < 12) setGreeting("Good Morning ☀️");
    else if (hour < 17) setGreeting("Good Afternoon 🌤️");
    else if (hour < 21) setGreeting("Good Evening 🌆");
    else setGreeting("Good Night 🌙");
  }, 1000);

  return () => clearInterval(interval);
}, []);
useEffect(() => {
  const fetchLocation = async () => {
    try {
      const res = await fetch("https://ipapi.co/json/");
      const data = await res.json();

      setLocation(`${data.city}, ${data.country_name}`);
    } catch (error) {
      setLocation("Location unavailable");
    }
  };

  fetchLocation();
}, []);
const formattedTime = time.toLocaleTimeString();
const formattedDate = time.toDateString();
  // 🔥 FETCH USER DATA
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(`http://localhost:4000/user/logedin`, {
          headers: {
            Authorization: `Bearer ${auth.token}`, // ✅ IMPORTANT FIX
          },
        });

        const data = await res.json();
        console.log("Dashboard User:", data);

        if (res.ok) {
          setUser(data.data);
        }
      } catch (error) {
        console.log(error);
      }
    };

    if (auth.token) fetchUser();
  }, [auth.token]);

  // -------- Chart and stats data ----------
  const occupancyData = [
    { date: "Oct 01", occupancy: 70, bookings: 45 },
    { date: "Oct 02", occupancy: 75, bookings: 50 },
    { date: "Oct 03", occupancy: 65, bookings: 38 },
    { date: "Oct 04", occupancy: 80, bookings: 60 },
    { date: "Oct 05", occupancy: 60, bookings: 30 },
    { date: "Oct 06", occupancy: 82, bookings: 70 },
    { date: "Oct 07", occupancy: 90, bookings: 75 },
  ];
const totalRevenue = todayValidCheckins.reduce((total, booking) => {
  const todayCharges = booking.postedCharges?.filter(
    (charge) => charge.postDate === today
  ) || [];

  const bookingTotal = todayCharges.reduce(
    (sum, charge) => sum + Number(charge.amount || 0),
    0
  );

  return total + bookingTotal;
}, 0);

const topStats = [
  {
    title: "TOTAL CHECK-INS",
    value: totalCheckins,
    sub: "Today active check-ins",
    color: "#3B82F6",
  },
  {
    title: "TOTAL REVENUE",
    value: `₹ ${Math.round(totalRevenue)}`,
    sub: "Today's charge posting",
    color: "#22C55E",
  },
  {
    title: "AVAILABLE ROOMS",
    value: `${availableRooms} / ${totalRooms}`,
    sub: `${occupancyPercent}% occupied`,
    color: "#FACC15",
  },
  {
    title: "BOOKINGS TODAY",
    value: todayBookingsCount,
    sub: "Only today's bookings",
    color: "#A78BFA",
  },
];

  // ---------- Pie chart data ----------
const todayBookings = todayBookingsCount;
const totalPossible = totalRooms || 100;
const pieData = [
  { name: "Today Bookings", value: todayBookings },
  { name: "Remaining", value: totalPossible - todayBookings },
];
  const COLORS = ["#6366F1", "#E5E7EB"];
const bottomStats = [
  { title: "Guest Satisfaction", value: "92%", status: "↑ Excellent", color: "#22C55E" },
  { title: "Pending Service Requests", value: "14", status: "Resolve soon", color: "#FACC15" },
  { title: "Upcoming Check-Ins", value: "25", status: "Next 24 hours", color: "#3B82F6" },
  { title: "Total Guests", value: "310", status: "Current in-house", color: "#A78BFA" },
];
// 🟢 Last 5 days booking data
const getLast5DaysData = () => {
  const days = [];

  for (let i = 4; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);

    const dateStr = d.toISOString().slice(0, 10);

    const count = checkins.filter(
      (c) => c.checkInDate?.slice(0, 10) === dateStr
    ).length;

    days.push({
      date: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      bookings: count,
    });
  }

  return days;
};

const bookingChartData = getLast5DaysData();
  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <h2>AXIS IT INFO Dashboard</h2>
      </div>
    
<div className="hero-section">

<video
  className="hero-video"
  src={video}
  autoPlay
  muted
  playsInline
  onLoadedMetadata={(e) => {
    const vid = e.target;
    vid.currentTime = vid.duration / 2;
  }}
  onEnded={(e) => {
    const vid = e.target;
    vid.currentTime = vid.duration / 2;
    vid.play();
  }}
/>
  {/* 🔥 Overlay Content */}
  <div className="hero-content">
    <div className="hero-leftis">
      <h2>{greeting} {user?.name}</h2>
      <p>📅 {formattedDate}</p>
      <p>📍 {location}</p>
    </div>

    <div className="hero-right">
      <div className="clock">
        {[...Array(12)].map((_, i) => (
          <span key={i} style={{ transform: `rotate(${i * 30}deg)` }} />
        ))}

        <div className="hand hour" style={{ transform: `rotate(${hourDeg}deg)` }} />
        <div className="hand minute" style={{ transform: `rotate(${minuteDeg}deg)` }} />
        <div className="hand second" style={{ transform: `rotate(${secondDeg}deg)` }} />
      </div>

      <div className="digital-time">
        {time.toLocaleTimeString()}
      </div>
    </div>
  </div>
</div>


    {/* ---------- Top Info Table ---------- */}

  {/* Username Header */}
 
 

      {/* ---------- Top Stats ---------- */}
      <div className="stats-row">
       {topStats.map((card) => (
  <div key={card.title} className="card" style={{ borderLeftColor: card.color }}>
            <div className="card-header">{card.title}</div>
            <div className="card-content">
              <p className="card-value" style={{ color: card.color }}>
                {card.value}
              </p>
              <p className="card-sub">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ---------- Chart Section ---------- */}
      <div className="chart-card">
        <div className="chart-header">
          <span>Occupancy & Booking Trends</span>
          <button className="chart-button">View Details</button>
        </div>

        <div className="chart-content">
          <div className="main-chart">
            <ResponsiveContainer width="100%" height="100%">
        <BarChart data={bookingChartData}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="date" />
  <YAxis />
  <Tooltip />
  <Bar
    dataKey="bookings"
    fill="#3B82F6"
    radius={[6, 6, 0, 0]}
    name="Bookings"
  />
</BarChart>
            </ResponsiveContainer>
          </div>

          <div className="circle-chart">
            <div className="circle-chart-inner">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="circle-center">
                <h4>{todayBookings}</h4>
                <p>Today's Bookings</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Bottom Stats ---------- */}
      <div className="stats-row">
       {bottomStats.map((card) => (
  <div key={card.title} className="card bottom-card">
            <div className="card-content text-center">
              <p className="bottom-title">{card.title}</p>
              <p className="bottom-value" style={{ color: card.color }}>
                {card.value}
              </p>
              <p className="bottom-status">{card.status}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
