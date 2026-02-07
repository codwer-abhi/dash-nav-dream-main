import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { useAuth } from "../components/authcontext";   // ⭐ Context import

const Logout = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuth();   // ⭐ Context access

  useEffect(() => {
    // 1️⃣ Delete token from cookies
    Cookies.remove("token");

    // 2️⃣ Reset global auth context state
    setAuth({
      token: null,
      user: null,
      isAuthenticated: false,
    });

    // 3️⃣ Redirect to login page
    navigate("/", { replace: true });
  }, [navigate, setAuth]);

  return null;
};

export default Logout;
