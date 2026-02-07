// TabNavbar.jsx
import { useState } from "react";
import "../styles/FormsComponent.css";
import ReservationForm from "./GeneralParameter";
import CheckoutParameter from "./CheckoutParameterForm";
import PostingParameter from "./PostingParameterForm";
import RateType from "./RateTypeForm";
import Instructions from "./Instructions";

export default function TabNavbar() {
  const tabs = [
    { id: "general", label: "General Parameter", component: <ReservationForm /> },
    { id: "checkout", label: "Checkout Parameter", component: <CheckoutParameter /> },
    { id: "posting", label: "Posting Parameter", component: <PostingParameter /> },
    { id: "rate", label: "Rate Type", component: <RateType /> },
    { id: "instructions", label: "Instructions (Res.)", component: <Instructions /> }
  ];

  const [active, setActive] = useState("general");

  return (
    <div className="tab-wrapper">
      {/* Navbar */}
      <div className="tab-navbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActive(tab.id)}
            className={`tab-btn ${active === tab.id ? "active" : ""}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active Component */}
      <div className="tab-content">
        {tabs.find((t) => t.id === active)?.component}
      </div>
    </div>
  );
}