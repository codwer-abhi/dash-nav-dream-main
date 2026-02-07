// src/components/authcontext.js
import React, { createContext, useContext, useEffect, useState } from "react";
import Cookies from "js-cookie";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({
    token: null,
    user: null,
    isAuthenticated: false,
  });

  // Decode JWT
  const decodeToken = (token) => {
    try {
      const base64 = token.split(".")[1];
      return JSON.parse(atob(base64));
    } catch {
      return null;
    }
  };

  // ⭐ NEW: Save token + user in cookies + context
  const saveTokenToCookies = (token) => {
    // Save into cookies
    Cookies.set("token", token, {
      expires: 7,
      secure: false,
      sameSite: "strict",
    });

    // Decode user
    const user = decodeToken(token);

    // Save global auth state
    setAuth({
      token,
      user,
      isAuthenticated: true,
    });
  };

  // Load user from cookies
  const loadUserFromCookies = () => {
    const token = Cookies.get("token") || Cookies.get("adminToken");

    if (token) {
      const user = decodeToken(token);

      setAuth({
        token,
        user,
        isAuthenticated: true,
      });
    } else {
      setAuth({
        token: null,
        user: null,
        isAuthenticated: false,
      });
    }
  };

  useEffect(() => {
    loadUserFromCookies();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        auth,
        setAuth,
        loadUserFromCookies,
        saveTokenToCookies, // ⭐ exposed here
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
