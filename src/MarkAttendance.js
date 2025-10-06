// src/MarkAttendancePage.js
import React, { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Polygon, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

// Haversine distance
const getDistanceMeters = (lat1, lon1, lat2, lon2) => {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Point in polygon
const pointInPolygon = (point, polygon) => {
  let x = point.lat, y = point.lng;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lat, yi = polygon[i].lng;
    const xj = polygon[j].lat, yj = polygon[j].lng;
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
};

// Distance to polygon vertices
const distanceToPolygonMeters = (point, polygon) =>
  Math.min(...polygon.map((c) => getDistanceMeters(point.lat, point.lng, c.lat, c.lng)));

export default function MarkAttendancePage() {
  const [studentEmail, setStudentEmail] = useState("");
  const [position, setPosition] = useState(null);
  const [status, setStatus] = useState("N/A");
  const [corners, setCorners] = useState([]);
  const [marginMeters, setMarginMeters] = useState(5);
  const [classroom, setClassroom] = useState("");
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const watcherRef = useRef(null);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Load logged-in student and classroom
  useEffect(() => {
    const email = localStorage.getItem("loggedInStudent");
    if (!email) {
      setError("No student logged in.");
      return;
    }
    setStudentEmail(email);

    const studentClassroom = localStorage.getItem(`student-${email}`);
    if (!studentClassroom) {
      setError("No classroom assigned for this student.");
      return;
    }

    const classroomsArray = JSON.parse(localStorage.getItem("classrooms") || "[]");
    const classroomData = classroomsArray.find(c => c.classroom === studentClassroom);

    if (!classroomData) {
      setError("Classroom data not found.");
      return;
    }

    setClassroom(classroomData.classroom);
    setCorners(classroomData.corners || []);
    setMarginMeters(classroomData.marginMeters || 5);
  }, []);

  // Geolocation tracking
  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setError("Geolocation not supported.");
      return;
    }

    const success = (pos) => {
      const newPos = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
        timestamp: pos.timestamp,
      };
      setPosition(newPos);
    };

    const err = (e) => setError(e.message);

    watcherRef.current = navigator.geolocation.watchPosition(success, err, {
      enableHighAccuracy: true,
      maximumAge: 1000,
      timeout: 10000,
    });

    return () => {
      if (watcherRef.current) navigator.geolocation.clearWatch(watcherRef.current);
    };
  }, []);

  // Update INSIDE/OUTSIDE status and save attendance
  useEffect(() => {
    if (!position || corners.length !== 4) {
      setStatus("Waiting for location...");
      return;
    }

    const inside = pointInPolygon(position, corners);
    const dist = distanceToPolygonMeters(position, corners);
    const currentStatus = inside || dist <= marginMeters ? "INSIDE" : "OUTSIDE";
    setStatus(currentStatus);

    // Save attendance
    const attendance = JSON.parse(localStorage.getItem("attendance") || "[]");
    const now = new Date();
    const dateStr = now.toISOString().split("T")[0]; // YYYY-MM-DD
    const timeStr = now.toLocaleTimeString();

    // Prevent duplicate entry for same student, same date
    const existingIndex = attendance.findIndex(
      (a) => a.email === studentEmail && a.date === dateStr
    );

    const record = {
      name: studentEmail.split("@")[0],
      email: studentEmail,
      classroom,
      date: dateStr,
      time: timeStr,
      status: currentStatus === "INSIDE" ? "Present" : "Absent",
    };

    if (existingIndex > -1) {
      attendance[existingIndex] = record; // update
    } else {
      attendance.push(record); // add new
    }

    localStorage.setItem("attendance", JSON.stringify(attendance));
  }, [position, corners, marginMeters, studentEmail, classroom]);

  const polygonCenter =
    corners.length === 4
      ? [
          corners.reduce((sum, c) => sum + c.lat, 0) / corners.length,
          corners.reduce((sum, c) => sum + c.lng, 0) / corners.length,
        ]
      : [0, 0];

  return (
    <div style={{ padding: 20, maxWidth: 1000, margin: "0 auto", fontFamily: "'Segoe UI', sans-serif" }}>
      <h1 style={{ textAlign: "center", color: "#003366", marginBottom: 20 }}>Mark Attendance</h1>

      <section style={{ marginBottom: 20, padding: 15, background: "#fefefe", borderRadius: 8, boxShadow: "0 1px 6px rgba(0,0,0,0.1)" }}>
        <p><strong>Student Email:</strong> {studentEmail}</p>
        <p><strong>Classroom:</strong> {classroom || "N/A"}</p>
        <p><strong>Current Date & Time:</strong> {currentTime.toLocaleString()}</p>
        <p><strong>Status:</strong>{" "}
          <span style={{ color: status === "INSIDE" ? "green" : "red", fontWeight: 700 }}>
            {status === "INSIDE" ? "Present" : "Absent"}
          </span>
        </p>
        {error && <p style={{ color: "red" }}>{error}</p>}
      </section>

      {corners.length === 4 && (
        <MapContainer
          center={polygonCenter}
          zoom={20}
          scrollWheelZoom={false}
          style={{ height: 400, width: "100%", borderRadius: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          <Polygon positions={corners.map(c => [c.lat, c.lng])} color="#007bff" />
          {position && (
            <CircleMarker
              center={[position.lat, position.lng]}
              radius={8}
              color={status === "INSIDE" ? "#28a745" : "#dc3545"}
            >
              <Popup>You are {status === "INSIDE" ? "inside" : "outside"} the classroom</Popup>
            </CircleMarker>
          )}
        </MapContainer>
      )}
    </div>
  );
}
