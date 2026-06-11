import React, { useEffect, useState } from "react";
import "../styles/AnalysisReport.css";
import { useAuth } from "./authcontext";
import API_URL from "../utils/apiUrl.jsx";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { MultiSelect } from "react-multi-select-component";

export default function AnalysisReport() {
  const { auth } = useAuth();

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [data, setData] = useState([]);

  const [companyList, setCompanyList] = useState([]);
  const [businessSourceList, setBusinessSourceList] = useState([]);
  const [bookingSourceList, setBookingSourceList] = useState([]);

  const [filters, setFilters] = useState({
    company: [],
    businessSource: [],
    bookingSource: [],
  });

  // 🔹 Convert to dropdown options
  const companyOptions = companyList.map((c) => ({
    label: c.accountName,
    value: c._id,
  }));

  const bookingOptions = bookingSourceList.map((b) => ({
    label: b.name,
    value: b._id,
  }));

  const businessOptions = businessSourceList.map((b) => ({
    label: b.name,
    value: b._id,
  }));

  // 🔹 FETCH DROPDOWNS
  const fetchDropdowns = async () => {
    const headers = { Authorization: auth.token };

    const companyRes = await fetch(`${API_URL}/company/list`, { headers });
    const companyData = await companyRes.json();
    setCompanyList(companyData.data || []);

    const bsRes = await fetch(`${API_URL}/booking-source/list`, { headers });
    const bsData = await bsRes.json();
    setBookingSourceList(bsData.data || []);

    const busRes = await fetch(`${API_URL}/business-source/list`, { headers });
    const busData = await busRes.json();
    setBusinessSourceList(busData.data || []);
  };

  // 🔹 FETCH DATA
  const fetchData = async () => {
    try {
      const res = await fetch(`${API_URL}/checkin/my-checkins`, {
        headers: { Authorization: auth.token },
      });

      const result = await res.json();
      let filtered = result.data || [];

      // Date filter
      if (fromDate && toDate) {
        filtered = filtered.filter(
          (item) =>
            item.checkInDate >= fromDate &&
            item.checkInDate <= toDate
        );
      }

      // Multi filters
      if (filters.company.length > 0) {
        filtered = filtered.filter((i) =>
          filters.company.includes(i.company)
        );
      }

      if (filters.businessSource.length > 0) {
        filtered = filtered.filter((i) =>
          filters.businessSource.includes(i.businessSource)
        );
      }

      if (filters.bookingSource.length > 0) {
        filtered = filtered.filter((i) =>
          filters.bookingSource.includes(i.bookingSource)
        );
      }

      setData(filtered);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (auth.isAuthenticated) {
      fetchDropdowns();
      fetchData();
    }
  }, [auth.isAuthenticated]);

  // 🔹 EXPORT EXCEL
  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    XLSX.writeFile(wb, "analysis_report.xlsx");
  };

  // 🔹 EXPORT PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = ["Guest", "Mobile", "CheckIn", "CheckOut"];
    const tableRows = [];

    data.forEach((item) => {
      tableRows.push([
        item.guestFullName,
        item.mobile,
        item.checkInDate,
        item.checkOutDate,
      ]);
    });

    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
    });

    doc.save("report.pdf");
  };

  return (
    <div className="report-wrapper">
      <h2>Analysis Demonstration Package (103) 2026-27</h2>

      {/* FILTER */}
      <div className="filter-box">
        <div>
          <label>From Date</label>
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
        </div>

        <div>
          <label>To Date</label>
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
        </div>

        <button className="refresh-btn" onClick={fetchData}>
          Refresh
        </button>
      </div>

      {/* DROPDOWNS */}
      <div className="dropdowns">
        <MultiSelect
          options={companyOptions}
          value={companyOptions.filter((opt) =>
            filters.company.includes(opt.value)
          )}
          onChange={(selected) =>
            setFilters({
              ...filters,
              company: selected.map((s) => s.value),
            })
          }
          labelledBy="Select Company"
        />

        <MultiSelect
          options={bookingOptions}
          value={bookingOptions.filter((opt) =>
            filters.bookingSource.includes(opt.value)
          )}
          onChange={(selected) =>
            setFilters({
              ...filters,
              bookingSource: selected.map((s) => s.value),
            })
          }
          labelledBy="Travel Agent"
        />

        <MultiSelect
          options={businessOptions}
          value={businessOptions.filter((opt) =>
            filters.businessSource.includes(opt.value)
          )}
          onChange={(selected) =>
            setFilters({
              ...filters,
              businessSource: selected.map((s) => s.value),
            })
          }
          labelledBy="Business Source"
        />
      </div>

      {/* ACTIONS */}
      <div className="actions">
        <button onClick={exportExcel}>Excel</button>
        <button onClick={exportPDF}>PDF</button>
      </div>

      {/* TABLE */}
      <table className="report-table">
        <thead>
          <tr>
            <th>Guest</th>
            <th>Mobile</th>
            <th>Check-In</th>
            <th>Check-Out</th>
          </tr>
        </thead>

        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              <td>{row.guestFullName}</td>
              <td>{row.mobile}</td>
              <td>{row.checkInDate}</td>
              <td>{row.checkOutDate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}