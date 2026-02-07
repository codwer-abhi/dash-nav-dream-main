import React from "react";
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

const Dashboard = () => {
  // -------- Table Data (from image) ----------
  const propertyInfo = {
    propertyId: "103",
    companyCode: "ANA003",
    serialNumber: "1001",
    startDate: "01-04-2025",
    endDate: "31-03-2026",
    address: "A-2039 Ews Awas Vikas Colony, Hanspuram Naubasta",
    country: "IN",
    state: "UTTAR PRADESH",
    city: "Kanpur",
    name: "Analysis Software Servic",
    mobile: "9161380170",
    email: "pushpendragupt@yahoo.com",
  };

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

  const topStats = [
    { title: "TOTAL CHECK-INS", value: "128", sub: "+12 today", color: "#3B82F6" },
    { title: "TOTAL REVENUE", value: "$48,600", sub: "+8% this week", color: "#22C55E" },
    { title: "AVAILABLE ROOMS", value: "32 / 120", sub: "74% occupied", color: "#FACC15" },
    { title: "BOOKINGS TODAY", value: "58", sub: "+5 new bookings", color: "#A78BFA" },
  ];

  const bottomStats = [
    { title: "Guest Satisfaction", value: "92%", status: "↑ Excellent", color: "#22C55E" },
    { title: "Pending Service Requests", value: "14", status: "Resolve soon", color: "#FACC15" },
    { title: "Upcoming Check-Ins", value: "25", status: "Next 24 hours", color: "#3B82F6" },
    { title: "Total Guests", value: "310", status: "Current in-house", color: "#A78BFA" },
  ];

  // ---------- Pie chart data ----------
  const todayBookings = 58;
  const totalPossible = 100;
  const pieData = [
    { name: "Bookings", value: todayBookings },
    { name: "Remaining", value: totalPossible - todayBookings },
  ];
  const COLORS = ["#6366F1", "#E5E7EB"];

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <h2>Hotel Management Dashboard</h2>
        <p>Monitor daily performance, occupancy, and guest activities.</p>
      </div>

    {/* ---------- Top Info Table ---------- */}
<div className="info-table">
  {/* Username Header */}
  <div className="info-header">
    <h3>Welcome, sa</h3>
  </div>

  <div className="info-table-content">
    <div className="info-left">
      <table>
        <tbody>
          <tr><td>Property ID</td><td>{propertyInfo.propertyId}</td></tr>
          <tr><td>Company Code</td><td>{propertyInfo.companyCode}</td></tr>
          <tr><td>Serial Number</td><td>{propertyInfo.serialNumber}</td></tr>
          <tr><td>Start Date</td><td>{propertyInfo.startDate}</td></tr>
          <tr><td>End Date</td><td>{propertyInfo.endDate}</td></tr>
          <tr><td>Address</td><td>{propertyInfo.address}</td></tr>
        </tbody>
      </table>
    </div>

    <div className="info-right">
      <table>
        <tbody>
          <tr><td>Country</td><td>{propertyInfo.country}</td></tr>
          <tr><td>State</td><td>{propertyInfo.state}</td></tr>
          <tr><td>City</td><td>{propertyInfo.city}</td></tr>
          <tr><td>Name</td><td>{propertyInfo.name}</td></tr>
          <tr><td>Mobile</td><td>{propertyInfo.mobile}</td></tr>
          <tr><td>Email</td><td>{propertyInfo.email}</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>


      {/* ---------- Top Stats ---------- */}
      <div className="stats-row">
        {topStats.map((card, i) => (
          <div key={i} className="card" style={{ borderLeftColor: card.color }}>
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
              <BarChart data={occupancyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="bookings" fill="#60A5FA" radius={[5, 5, 0, 0]} name="Bookings" />
                <Line
                  type="monotone"
                  dataKey="occupancy"
                  stroke="#22C55E"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  name="Occupancy %"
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
        {bottomStats.map((card, i) => (
          <div key={i} className="card bottom-card">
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
