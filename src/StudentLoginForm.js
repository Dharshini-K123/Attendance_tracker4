// src/StudentLoginForm.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // for navigation

// Example student data (replace with API call in real app)
const STUDENTS = [
  { email: "alice@mail.com", password: "password", classroom: "CSE101" },
  { email: "bob@mail.com", password: "password", classroom: "CSE101" },
  { email: "bharathi@college.com", password: "password", classroom: "CSE102" },
];

const StudentLoginForm = ({ onClose }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    const student = STUDENTS.find(
      (s) => s.email === email && s.password === password
    );

    if (student) {
      // Save logged-in student email
      localStorage.setItem("loggedInStudent", student.email);

      // Map student email → classroom key
      localStorage.setItem(`student-${student.email}`, student.classroom);

      setMessage("Login Successful! Redirecting...");

      setTimeout(() => {
        onClose(); // close modal if applicable
        navigate("/mark-attendance", { state: { studentEmail: student.email } });
      }, 1000);
    } else {
      setMessage("Invalid email or password. Please try again.");
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="login-modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>
          &times;
        </button>
        <h3 className="modal-title">Login</h3>
        <p
          className="modal-message"
          style={{ color: message.includes("Successful") ? "green" : "red" }}
        >
          {message}
        </p>
        <form onSubmit={handleLogin} className="modal-form">
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="modal-login-btn">
            Login
          </button>
        </form>
        <div className="modal-footer">
          <span>Don't have an account?</span>
          <button className="modal-signup-btn">Sign Up</button>
        </div>
      </div>
    </div>
  );
};

export default StudentLoginForm;
