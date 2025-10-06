// src/ReportsView.js
import React, { useState, useEffect } from "react";

const ReportsView = () => {
  const [attendance, setAttendance] = useState([]);
  const [filters, setFilters] = useState({ classroom: "", date: "", name: "" });
  const [filteredData, setFilteredData] = useState([]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("attendance") || "[]");
    setAttendance(data);
  }, []);

  useEffect(() => {
    let filtered = [...attendance];

    if (filters.classroom)
      filtered = filtered.filter(a => a.classroom.toLowerCase().includes(filters.classroom.toLowerCase()));
    if (filters.date)
      filtered = filtered.filter(a => a.date === filters.date);
    if (filters.name)
      filtered = filtered.filter(a => a.name.toLowerCase().includes(filters.name.toLowerCase()));

    setFilteredData(filtered);
  }, [filters, attendance]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  return (
    <div style={{ padding: 20, fontFamily: "'Segoe UI', sans-serif" }}>
      <h2 style={{ marginBottom: 20 }}>Attendance Reports</h2>

      <div style={{ marginBottom: 20, display: "flex", gap: 10 }}>
        <input
          type="text"
          placeholder="Filter by Classroom"
          name="classroom"
          value={filters.classroom}
          onChange={handleFilterChange}
        />
        <input
          type="date"
          name="date"
          value={filters.date}
          onChange={handleFilterChange}
        />
        <input
          type="text"
          placeholder="Filter by Student Name"
          name="name"
          value={filters.name}
          onChange={handleFilterChange}
        />
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ backgroundColor: "#007bff", color: "#fff" }}>
            <th style={{ padding: 8, border: "1px solid #ddd" }}>Name</th>
            <th style={{ padding: 8, border: "1px solid #ddd" }}>Email</th>
            <th style={{ padding: 8, border: "1px solid #ddd" }}>Classroom</th>
            <th style={{ padding: 8, border: "1px solid #ddd" }}>Date</th>
            <th style={{ padding: 8, border: "1px solid #ddd" }}>Time</th>
            <th style={{ padding: 8, border: "1px solid #ddd" }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.length > 0 ? (
            filteredData.map((a, idx) => (
              <tr key={idx} style={{ borderBottom: "1px solid #ddd" }}>
                <td style={{ padding: 8 }}>{a.name}</td>
                <td style={{ padding: 8 }}>{a.email}</td>
                <td style={{ padding: 8 }}>{a.classroom}</td>
                <td style={{ padding: 8 }}>{a.date}</td>
                <td style={{ padding: 8 }}>{a.time}</td>
                <td style={{ padding: 8, color: a.status === "Present" ? "green" : "red", fontWeight: 600 }}>
                  {a.status}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6} style={{ textAlign: "center", padding: 20 }}>No records found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ReportsView;
