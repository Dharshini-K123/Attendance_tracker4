// src/App.js

import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import HomePage from './HomePage';
import AdminDashboard from './Admin/AdminDashboard'; // Import the dashboard
import Class from './Class';
import ClassSetup from './Admin/ClassSetup';
import TeacherSetup from './Admin/TeacherSetup';
import AttendanceGeoFence from './Admin/AttendanceGeoFence';
import MarkAttendancePage from './MarkAttendance';

// ----------------------------------------------------------------------
// 1. AuthWrapper Component
// This component passes the auth state and handlers to the HomePage.
const AuthWrapper = ({ onLoginSuccess, collegeName }) => {
    // The HomePage needs to know when a login is successful so App.js can update state.
    return (
        <HomePage 
            // Pass the function that handles successful login back up to App.js
            onAdminLoginSuccess={onLoginSuccess} 
        />
    );
};
// ----------------------------------------------------------------------

const App = () => {
    // State to manage the authenticated user details
    const [auth, setAuth] = useState({
        isLoggedIn: false,
        userRole: null, // 'admin', 'teacher', etc.
        collegeName: null,
    });
    
    // Function passed down to be called after successful login validation
    const handleLoginSuccess = (role, college) => {
        setAuth({
            isLoggedIn: true,
            userRole: role,
            collegeName: college,
        });
        // Note: The redirection will now be handled automatically by the conditional rendering
    };

    return (
        <Router>
            <Routes>
                {/* 2. Admin Dashboard Route (Protected) */}
                <Route 
                    path="/admin/dashboard" 
                    element={
                        (auth.isLoggedIn && auth.userRole === 'admin') ? (
                            <AdminDashboard loggedInCollegeName={auth.collegeName} />
                        ) : (
                            <AuthWrapper onLoginSuccess={handleLoginSuccess} collegeName={auth.collegeName} />
                        )
                    } 
                />

                {/* 3. HomePage Route - Uses the AuthWrapper */}
                <Route 
                    path="/" 
                    element={
                        <AuthWrapper onLoginSuccess={handleLoginSuccess} collegeName={auth.collegeName} />
                    } 
                />
                
                {/* Other Routes */}
                <Route path="/class" element={<Class />} />
                  <Route path="/class-setup" element={<ClassSetup />} />
                  <Route path="/TeacherSetup" element={<TeacherSetup />} />
                  <Route path="/ClassRoom" element={<AttendanceGeoFence />} />
                  <Route path="//mark-attendance" element={<MarkAttendancePage />} />



            </Routes>
        </Router>
    );
};

export default App;