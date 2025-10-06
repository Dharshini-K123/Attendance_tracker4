// src/Navbar.js
import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom'; // <-- REMOVED useNavigate
import './Navbar.css';

// Navbar now accepts an onLoginAdmin function as a prop
const Navbar = ({ onLoginAdmin, onSignupAdmin }) => { 
  // const navigate = useNavigate(); // <-- REMOVED unused variable
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    document.body.className = darkMode ? 'dark' : 'light';
  }, [darkMode]);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  return (
    <div className="navbar">
      <div className="logo">One<span>Click</span></div>
      <div className="nav-links">
        <a href="#">Product ▾</a>
        <a href="#">Solutions ▾</a>
        <a href="#">Pricing</a>
        <a href="#">Customers</a>
        <a href="#">Features ▾</a>
        <a href="#">Resources ▾</a>
      </div>
      <div className="auth-buttons">
        <button className="theme-toggle" onClick={toggleTheme}>
          {darkMode ? '☀️ Light' : '🌙 Dark'}
        </button>
        
        {/* Call the prop function to open the modal */}
        <button className="login" onClick={onLoginAdmin}>Login as Admin</button>
        
        {/* Assuming Signup button is a placeholder or also opens a modal/navigates */}
        <button className="signup" onClick={onSignupAdmin}>Sign Up as Admin</button>
      </div>
    </div>
  );
};

export default Navbar;