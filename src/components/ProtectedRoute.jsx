import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./authcontext";  // 👈 सही import

const ProtectedRoute = ({ children }) => {
  const { auth } = useAuth(); // 👈 token, user, isAuthenticated yaha milega

  // 👇 Cookies load hone tak wait
  if (auth.token === null && !auth.isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // 👇 If NOT logged in → redirect to login
  if (!auth.token) {
    return <Navigate to="/" replace />;
  }

  // 👇 Authorized → show protected component
  return children;
};

export default ProtectedRoute;
