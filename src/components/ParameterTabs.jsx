import { useState } from "react";
import "../styles/ParameterTabs.css";

import GeneralParameter from "./GeneralParameterpos";
import OutletParameter from "./OutletParameter";
import KOTParameter from "./KOTParameter";
import OrderBookingParameter from "./OrderBookingParameter";

export default function ParameterTabs() {

  const tabs = [
    {
      id: "general",
      label: "General Parameter",
      component: <GeneralParameter />
    },
    {
      id: "outlet",
      label: "Outlet Parameter",
      component: <OutletParameter />
    },
    {
      id: "kot",
      label: "KOT Parameter",
      component: <KOTParameter />
    },
    {
      id: "order",
      label: "Order Booking Parameter",
      component: <OrderBookingParameter />
    }
  ];

  const [activeTab, setActiveTab] = useState("general");

  return (
    <div className="parameter-wrapper">

      {/* Navbar */}
      <div className="parameter-navbar">

        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`parameter-btn ${
              activeTab === tab.id ? "active" : ""
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <span className="check-icon">✔</span>
            )}
          </button>
        ))}

      </div>

      {/* Tab Content */}

      <div className="parameter-content">
        {tabs.find((t) => t.id === activeTab)?.component}
      </div>

    </div>
  );
}