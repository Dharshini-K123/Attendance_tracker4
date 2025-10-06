// src/AdminSignupForm.js

import React, { useState } from 'react';
import { collegeList } from '../collegeList'; 

// Component now accepts onSwitchToLogin prop
const AdminSignupForm = ({ onClose, onSwitchToLogin }) => { 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [collegeName, setCollegeName] = useState(''); 
  const [message, setMessage] = useState('');

  const handleSignup = (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setMessage('Error: Passwords do not match.');
      return;
    }
    if (!collegeName) { 
      setMessage('Error: Please select your college.');
      return;
    }
    
    setMessage(`Success! Account created for ${collegeName}. Redirecting...`);
    
    setTimeout(() => {
      onClose(); 
    }, 1500);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="login-modal-card" onClick={(e) => e.stopPropagation()}>
        
        <button className="close-btn" onClick={onClose}>&times;</button>
        
        <h3 className="modal-title">Admin Sign Up</h3>
        <p className="modal-message" style={{color: message.includes('Success') ? 'green' : 'red'}}>
          {message}
        </p>
        
        <form onSubmit={handleSignup} className="modal-form">
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          
          <select 
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              className="college-dropdown"
              required
          >
              <option value="" disabled>Select your College Name</option>
              {collegeList.map((college, index) => (
                  <option key={index} value={college}>
                      {college}
                  </option>
              ))}
          </select>

          <input
            type="password"
            placeholder="Choose Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          
          <button type="submit" className="modal-login-btn">
            Sign Up
          </button>
        </form>

        <div className="modal-footer">
            <span>Already have an account?</span>
            {/* Call the prop function to switch to Login modal */}
            <button className="modal-signup-btn" onClick={onSwitchToLogin}>Login</button> 
        </div>

      </div>
    </div>
  );
};

export default AdminSignupForm;