// Class.js
import React, { useState } from "react";

const Class = ({ onSave }) => {
  const [corners, setCorners] = useState([
    { lat: null, lng: null, accuracy: null, captured: false },
    { lat: null, lng: null, accuracy: null, captured: false },
    { lat: null, lng: null, accuracy: null, captured: false },
    { lat: null, lng: null, accuracy: null, captured: false },
  ]);

  // Capture a specific corner
  const captureCorner = (index) => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          const newCorners = [...corners];
          newCorners[index] = {
            lat: latitude,
            lng: longitude,
            accuracy: accuracy,
            captured: true,
          };
          setCorners(newCorners);

          alert(
            `Corner ${index + 1} captured!\nLatitude: ${latitude}\nLongitude: ${longitude}\nAccuracy: ${accuracy} meters`
          );

          // Pass data to parent component if needed
          if (onSave) onSave(newCorners);
        },
        (error) => {
          alert("Error getting location: " + error.message);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      alert("Geolocation not supported by your browser");
    }
  };

  // Reset all corners
  const resetCorners = () => {
    setCorners([
      { lat: null, lng: null, accuracy: null, captured: false },
      { lat: null, lng: null, accuracy: null, captured: false },
      { lat: null, lng: null, accuracy: null, captured: false },
      { lat: null, lng: null, accuracy: null, captured: false },
    ]);
  };

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "auto" }}>
      <h2>Classroom Corner Capture</h2>
      <p>
        Use the "Capture" button to record each corner's coordinates with high
        accuracy.
      </p>

      {corners.map((corner, index) => (
        <div
          key={index}
          style={{
            display: "flex",
            alignItems: "center",
            marginBottom: "10px",
            gap: "10px",
          }}
        >
          <span>Corner {index + 1}:</span>
          {corner.captured ? (
            <span style={{ color: "green", fontWeight: "bold" }}>✔ Captured</span>
          ) : (
            <button onClick={() => captureCorner(index)}>Capture</button>
          )}
          {corner.captured && (
            <span>
              (Lat: {corner.lat.toFixed(6)}, Lng: {corner.lng.toFixed(6)}, Accuracy:{" "}
              {corner.accuracy.toFixed(2)} m)
            </span>
          )}
        </div>
      ))}

      <button
        onClick={resetCorners}
        style={{ marginTop: "20px", backgroundColor: "#f44336", color: "#fff", padding: "10px", border: "none", cursor: "pointer" }}
      >
        Reset All Corners
      </button>
    </div>
  );
};

export default Class;
