// src/HomePage.js

import React, { useState } from "react";
import "./HomePage.css";
import heroImg from "./image.png";
import Navbar from "./Navbar";

// Admin Modals
import AdminLoginForm from "./Admin/AdminLoginForm"; 
import AdminSignupForm from "./Admin/AdminSignupForm"; 

// Role-based Modals
import StudentLoginForm from "./StudentLoginForm"; 
import ParentLoginForm from "./ParentLoginForm"; 
import TeacherLoginForm from "./TeacherLoginForm"; 

// Import university logos
import logo1 from "./assets/anna.png";
import logo2 from "./assets/cit.png";
import logo3 from "./assets/gct.png";
import logo4 from "./assets/psg.png";
import logo5 from "./assets/skcet.png";

import FeatureHighlight from "./FeatureHighlight";
import FeatureSection from "./FeatureSection";


// IMPORTANT: HomePage now accepts the onAdminLoginSuccess prop from App.js/AuthWrapper
const HomePage = ({ onAdminLoginSuccess }) => { 
  // State variables for all modals
  const [showStudentLogin, setShowStudentLogin] = useState(false);
  const [showTeacherLogin, setShowTeacherLogin] = useState(false);
  const [showParentLogin, setShowParentLogin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false); 
  const [showAdminSignup, setShowAdminSignup] = useState(false); 

  // Function to switch from Admin Login to Admin Signup
  const switchToAdminSignup = () => {
    setShowAdminLogin(false); // Close Login
    setShowAdminSignup(true);  // Open Signup
  };

  // Function to switch from Admin Signup to Admin Login
  const switchToAdminLogin = () => {
    setShowAdminSignup(false); // Close Signup
    setShowAdminLogin(true);   // Open Login
  };

  return (
    <div className="home-container">
      {/* Navbar receives props to control Admin modals */}
      <Navbar 
        onLoginAdmin={() => setShowAdminLogin(true)} 
        onSignupAdmin={() => setShowAdminSignup(true)}
      />

      <main className="main-content">
        <div className="text-section">
          <p className="sub-heading">Attendance Tracking System for Teachers and Students</p>
          <h1>
            Simplify Class Management with <span className="blue">OneTap</span>
          </h1>
          <p className="description">
            OneTap is built for both teachers and students to manage attendance digitally.
            <br /><br />
            Teachers can easily create sessions, and students can check in with a single tap using their own devices.
          </p>
          <div className="role-buttons">
            {/* Role Buttons - open respective modals */}
            <button className="teacher-btn" onClick={() => setShowTeacherLogin(true)}>
                Login as Teacher
            </button>
            <button className="student-btn" onClick={() => setShowStudentLogin(true)}>
                Login as Student
            </button>
            <button className="parent-btn" onClick={() => setShowParentLogin(true)}>
                Login as Parent
            </button>
          </div>
          <p className="trust-text">✅ Trusted by 50,000+ users</p>

          {/* Conditional Rendering for ALL Modals */}
          
          {showStudentLogin && <StudentLoginForm onClose={() => setShowStudentLogin(false)} />}
          {showTeacherLogin && <TeacherLoginForm onClose={() => setShowTeacherLogin(false)} />}
          {showParentLogin && <ParentLoginForm onClose={() => setShowParentLogin(false)} />}
          
          {/* Admin Login Modal - PASSES the success handler to the login form */}
          {showAdminLogin && (
            <AdminLoginForm 
                onClose={() => setShowAdminLogin(false)}
                onSwitchToSignup={switchToAdminSignup}
                onLoginSuccess={onAdminLoginSuccess} // <-- FIXED: Prop is passed here
            />
          )}

          {/* Admin Sign Up Modal - Passed the function to switch to Login */}
          {showAdminSignup && (
            <AdminSignupForm 
                onClose={() => setShowAdminSignup(false)}
                onSwitchToLogin={switchToAdminLogin}
            />
          )}

        </div>

        <div className="image-section">
          <img src={heroImg} alt="Classroom Illustration" />
        </div>
      </main>

      <div className="university-logos">
        <p className="logo-heading">Trusted by top universities and colleges</p>
        <div className="carousel-container">
          <div className="logos-row">
            <img src={logo1} alt="Anna University" className="university-logo" />
            <img src={logo2} alt="CIT" className="university-logo" />
            <img src={logo3} alt="GCT" className="university-logo" />
            <img src={logo4} alt="PSG" className="university-logo" />
            <img src={logo5} alt="SKCET" className="university-logo" />
          </div>
        </div>
      </div>

      <FeatureHighlight />
      <FeatureSection />
    </div>
  );
};

export default HomePage;