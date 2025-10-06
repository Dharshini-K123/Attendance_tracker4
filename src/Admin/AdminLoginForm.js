// src/Admin/AdminLoginForm.js

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; 

// Component accepts onLoginSuccess prop
const AdminLoginForm = ({ onClose, onSwitchToSignup, onLoginSuccess }) => { 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate(); // Initialize useNavigate

  const handleLogin = (e) => {
    e.preventDefault();
    
    // Placeholder credentials
    if (email === 'admin@college.com' && password === 'superadmin') {
      const collegeName = "Sri Krishna College of Engineering and Technology"; // Simulate fetching college name
      setMessage(`Login Successful! Redirecting to ${collegeName}...`);
      
      // 1. Call the handler passed from App.js to update the global auth state
      onLoginSuccess('admin', collegeName); 
      
      setTimeout(() => {
        onClose(); 
        // 2. Redirect the user to the dashboard route
        navigate('/admin/dashboard'); 
      }, 500); 
      
    } else {
      setMessage('Invalid email or password. Please try again.');
    }
  };

  return (
    // Reusing the modal-overlay style from HomePage.css
    <div className="modal-overlay" onClick={onClose}>
      <div className="login-modal-card" onClick={(e) => e.stopPropagation()}>
        
        <button className="close-btn" onClick={onClose}>&times;</button>
        
        <h3 className="modal-title">Admin Login</h3>
        <p className="modal-message" style={{color: message.includes('Successful') ? 'green' : 'red'}}>
          {message || 'Use "admin@college.com" and "superadmin"'}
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
            {/* Call the prop function to switch to Signup modal */}
            <button 
                className="modal-signup-btn"
                onClick={onSwitchToSignup} 
            >
                Sign Up
            </button>
        </div>

      </div>
    </div>
  );
};

export default AdminLoginForm;