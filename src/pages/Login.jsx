import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";
import { useAuth } from "../components/authcontext.jsx";
import API_URL from "../utils/apiUrl.jsx";
const Login = () => {
  const navigate = useNavigate();
  const { saveTokenToCookies } = useAuth();

  const [loginType, setLoginType] = useState("owner"); // owner | staff

  const [formData, setFormData] = useState({
    hotelCode: "",
    username: "",
    password: ""
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");

  try {
    let response;

    if (loginType === "staff") {
      response = await axios.post(`http://localhost:4000/user/login`, {
        hotelCode: formData.hotelCode,
        username: formData.username,
        password: formData.password
      });
    } else {
      response = await axios.post(`http://localhost:4000/user/loginowner`, {
        hotelCode: formData.hotelCode,
        password: formData.password
      });
    }

    const token = response.data.token;
    saveTokenToCookies(token);

    alert("Login Successful!");
    navigate("/dashboard");

  } catch (error) {
    setError(
      error.response?.data?.message ||
      "Login Failed. Please check credentials."
    );
  }
};


  return (
    <div className="login-page">
      <div className="left-section">
        <h1>Welcome to Axis IT Info Hotel Management Portal</h1>
        <p>Your trusted partner for hotel performance & growth.</p>

        <div className="includes-box">
          <h3>What’s Included?</h3>
          <ul>
            <li>Manage Rooms & Guests</li>
            <li>Track Check-in / Check-out</li>
            <li>View Dashboard Insights</li>
            <li>Secure Login for Each Hotel</li>
          </ul>
        </div>

        <a href="#">Need Help? Contact Support</a>
      </div>

      <div className="right-section">
        <form onSubmit={handleSubmit} className="login-card">
          <h2>
            {loginType === "owner" ? "Owner" : "Staff"} <span>Login</span>
          </h2>

          {/* 🔹 LOGIN TYPE LINKS */}
          <div className="login-switch">
            <span
              className={loginType === "owner" ? "active" : ""}
              onClick={() => setLoginType("owner")}
            >
              Owner Login
            </span>
            |
            <span
              className={loginType === "staff" ? "active" : ""}
              onClick={() => setLoginType("staff")}
            >
              Staff Login
            </span>
          </div>

          {/* STAFF USERNAME */}
          {loginType === "staff" && (
            <input
              type="text"
              name="username"
              placeholder="Username / Staff ID"
              value={formData.username}
              onChange={handleChange}
              required
            />
          )}

          {/* HOTEL CODE */}
          <input
            type="text"
            name="hotelCode"
            placeholder="Enter Hotel Code"
            value={formData.hotelCode}
            onChange={handleChange}
            required
          />

          {/* PASSWORD */}
          <input
            type="password"
            name="password"
            placeholder="Enter Password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {error && <p className="error">{error}</p>}

          <button className="login-btn" type="submit">
            Login
          </button>

          <p className="forgot">Forgot Password?</p>
        </form>
      </div>
    </div>
  );
};

export default Login;
