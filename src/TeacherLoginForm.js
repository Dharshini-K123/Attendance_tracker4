// src/TeacherLoginForm.js

import React, { useState } from 'react';
// This component relies on styles in HomePage.css for the modal appearance

const TeacherLoginForm = ({ onClose }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    
    // Placeholder credentials for Teacher
    if (email === 'teacher@college.com' && password === 'adminpass') {
      setMessage('Login Successful! Redirecting to Teacher Dashboard...');
      setTimeout(() => {
        onClose(); 
      }, 1500);
    } else {
      setMessage('Invalid email or password. Please try again.');
    }
  };

  return (
    // Reusing the modal-overlay style
    <div className="modal-overlay" onClick={onClose}>
      <div className="login-modal-card" onClick={(e) => e.stopPropagation()}>
        
        <button className="close-btn" onClick={onClose}>&times;</button>
        
        <h3 className="modal-title">Teacher Login</h3>
        <p className="modal-message" style={{color: message.includes('Successful') ? 'green' : 'red'}}>
          {message || 'Use "teacher@college.com" and "adminpass"'}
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

export default TeacherLoginForm;