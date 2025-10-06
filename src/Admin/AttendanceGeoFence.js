import React, { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Polygon, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

// Haversine distance
function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Check if point is inside polygon
function pointInPolygon(point, polygon) {
  let x = point.lat,
    y = point.lng;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lat,
      yi = polygon[i].lng;
    const xj = polygon[j].lat,
      yj = polygon[j].lng;
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

// Distance from point to polygon corners
function distanceToPolygonMeters(point, polygon) {
  return Math.min(...polygon.map((c) => getDistanceMeters(point.lat, point.lng, c.lat, c.lng)));
}

export default function AdminGeoFence() {
  const [classroom, setClassroom] = useState("");
  const [corners, setCorners] = useState([null, null, null, null]);
  const [position, setPosition] = useState(null);
  const [status, setStatus] = useState("N/A");
  const [marginMeters, setMarginMeters] = useState(5);
  const [error, setError] = useState(null);
  const [savedClassrooms, setSavedClassrooms] = useState([]);

  const watcherRef = useRef(null);

  // Load saved classrooms from localStorage
  useEffect(() => {
    const existing = JSON.parse(localStorage.getItem("classrooms") || "[]");
    setSavedClassrooms(existing);
  }, []);

  // Track user position
  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setError("Geolocation not supported by browser");
      return;
    }
    const success = (pos) =>
      setPosition({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
        timestamp: pos.timestamp,
      });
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

  // Update INSIDE/OUTSIDE status
  useEffect(() => {
    if (!position || savedClassrooms.length === 0) {
      setStatus("Waiting for classrooms/position...");
      return;
    }

    const insideAny = savedClassrooms.some((cls) => {
      const inside = pointInPolygon(position, cls.corners);
      const dist = distanceToPolygonMeters(position, cls.corners);
      return inside || dist <= cls.marginMeters;
    });

    setStatus(insideAny ? "INSIDE" : "OUTSIDE");
  }, [position, savedClassrooms]);

  // Capture a corner
  const captureCorner = (index) => {
    if (!("geolocation" in navigator)) return alert("Geolocation not supported by browser");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newCorners = [...corners];
        newCorners[index] = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCorners(newCorners);
      },
      (err) => alert("Error getting location: " + err.message),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
    );
  };

  const clearCorners = () => setCorners([null, null, null, null]);

  // Save classroom
  const saveClassroom = () => {
    if (!classroom.trim() || corners.some((c) => c === null)) {
      alert("Enter classroom name and capture all 4 corners.");
      return;
    }

    const savedData = {
      classroom,
      corners,
      marginMeters,
      savedAt: new Date().toISOString(),
    };

    const existing = JSON.parse(localStorage.getItem("classrooms") || "[]");
    existing.push(savedData);
    localStorage.setItem("classrooms", JSON.stringify(existing));
    setSavedClassrooms(existing);

    alert(`Classroom "${classroom}" saved successfully!`);
    setClassroom("");
    clearCorners();
  };

  // Polygon center for map
  const polygonCenter =
    savedClassrooms.length > 0 && savedClassrooms[0].corners[0]
      ? [savedClassrooms[0].corners[0].lat, savedClassrooms[0].corners[0].lng]
      : [0, 0];

  return (
    <div style={{ padding: 20, fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", maxWidth: 2000, margin: "0 auto", backgroundColor: "#fafafa", borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.15)", color: "#222" }}>
      <h1 style={{ textAlign: "center", color: "#003366", fontWeight: "700", marginBottom: 25 }}>Admin GeoFence</h1>

      {/* Classroom Info */}
      <section style={{ marginBottom: 20, background: "#ffffff", padding: 20, borderRadius: 8, boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
        <h2 style={{ marginBottom: 12, color: "#004080" }}>Classroom Info</h2>
        <input
          type="text"
          placeholder="Enter Classroom Name"
          value={classroom}
          onChange={(e) => setClassroom(e.target.value)}
          style={{ padding: 10, width: "100%", borderRadius: 6, border: "1.5px solid #6699cc", fontSize: 16, outlineColor: "#6699cc", transition: "border-color 0.3s" }}
          onFocus={(e) => (e.target.style.borderColor = "#336699")}
          onBlur={(e) => (e.target.style.borderColor = "#6699cc")}
        />
      </section>

      {/* Current Location */}
      <section style={{ marginBottom: 20, background: "#ffffff", padding: 20, borderRadius: 8, boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
        <h2 style={{ marginBottom: 12, color: "#004080" }}>Current Location</h2>
        <p style={{ fontSize: 15, margin: "2px 0" }}>Lat: {position ? position.lat.toFixed(7) : "—"}</p>
        <p style={{ fontSize: 15, margin: "2px 0" }}>Lng: {position ? position.lng.toFixed(7) : "—"}</p>
        <p style={{ fontSize: 15, margin: "2px 0" }}>Accuracy: {position ? position.accuracy : "—"} m</p>
        <p style={{ fontSize: 15, margin: "8px 0" }}>Status: <strong>{status}</strong></p>
        {error && <p style={{ color: "red", fontWeight: "600" }}>{error}</p>}
      </section>

      {/* Capture Corners */}
      <section style={{ marginBottom: 20, background: "#ffffff", padding: 20, borderRadius: 8, boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
        <h2 style={{ marginBottom: 12, color: "#004080" }}>Capture Four Corners</h2>
        {corners.map((c, i) => (
          <div key={i} style={{ marginBottom: 12, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 15, color: c ? "#003366" : "#999" }}>
            <div><strong>Corner {i + 1}:</strong> {c ? `${c.lat.toFixed(7)}, ${c.lng.toFixed(7)}` : "Not captured yet"}</div>
            <button
              onClick={() => captureCorner(i)}
              style={{ padding: "6px 16px", borderRadius: 6, cursor: "pointer", backgroundColor: "#007bff", color: "white", border: "none", fontWeight: "600", transition: "background-color 0.3s" }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#0056b3")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#007bff")}
            >Capture</button>
          </div>
        ))}
        <button
          onClick={clearCorners}
          style={{ marginTop: 10, padding: "8px 20px", borderRadius: 6, cursor: "pointer", backgroundColor: "#dc3545", color: "white", border: "none", fontWeight: "600", transition: "background-color 0.3s" }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#a71d2a")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#dc3545")}
        >Clear All Corners</button>
      </section>

      {/* Settings */}
      <section style={{ marginBottom: 30, background: "#ffffff", padding: 20, borderRadius: 8, boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
        <h2 style={{ marginBottom: 12, color: "#004080" }}>Settings</h2>
        <label style={{ fontSize: 15, fontWeight: "600" }}>
          Margin / tolerance (meters):{" "}
          <input
            type="number"
            value={marginMeters}
            onChange={(e) => setMarginMeters(Number(e.target.value))}
            min="0"
            step="0.5"
            style={{ marginLeft: 8, padding: 6, width: 100, borderRadius: 6, border: "1.5px solid #6699cc", fontSize: 14, outlineColor: "#6699cc", transition: "border-color 0.3s" }}
            onFocus={(e) => (e.target.style.borderColor = "#336699")}
            onBlur={(e) => (e.target.style.borderColor = "#6699cc")}
          />
        </label>
        <div style={{ marginTop: 15 }}>
          <button
            onClick={saveClassroom}
            style={{ padding: "10px 25px", borderRadius: 6, cursor: "pointer", backgroundColor: "#28a745", border: "none", color: "white", fontWeight: "700", fontSize: 16, transition: "background-color 0.3s" }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1e7e34")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#28a745")}
          >Save Classroom</button>
        </div>
      </section>

      {/* Map */}
      {savedClassrooms.length > 0 && (
        <MapContainer
          center={polygonCenter}
          zoom={18}
          scrollWheelZoom={false}
          style={{ height: 500, width: "100%", borderRadius: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />

          {savedClassrooms.map((cls, idx) => (
            <Polygon
              key={idx}
              positions={cls.corners.map((c) => [c.lat, c.lng])}
              color="#007bff"
            >
              <Popup>
                <strong>{cls.classroom}</strong>
                <br />
                Margin: {cls.marginMeters} m
              </Popup>
            </Polygon>
          ))}

          {position && (
            <CircleMarker
              center={[position.lat, position.lng]}
              radius={8}
              color={savedClassrooms.some((cls) => pointInPolygon(position, cls.corners)) ? "#28a745" : "#dc3545"}
            >
              <Popup>
                You are{" "}
                {savedClassrooms.some((cls) => pointInPolygon(position, cls.corners))
                  ? "inside a classroom"
                  : "outside any classroom"}
              </Popup>
            </CircleMarker>
          )}
        </MapContainer>
      )}
    </div>
  );
}
