import { useState } from "react";
import "../styles/PrintingSetup.css";
import BillPrintingSetup from "./BillPrinting";
import KOTPrintingSetup from "./KOTPrintingSetup";

export default function PrintingSetup() {
  const tabs = [
    { id: "bill", label: "Bill Printing", component: <BillPrintingSetup /> },
    { id: "kot", label: "KOT Printing", component: <KOTPrintingSetup /> }
  ];

  const [active, setActive] = useState("bill");

  return (
    <div className="print-wrapper">
      {/* Tabs */}
      <div className="print-navbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActive(tab.id)}
            className={`print-tab ${active === tab.id ? "active" : ""}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="print-content">
        {tabs.find((t) => t.id === active)?.component}
      </div>
    </div>
  );
}
