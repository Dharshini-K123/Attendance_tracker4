// src/Admin/AdminDashboard.js
import React, { useState } from 'react';
import './AdminDashboard.css';
import TimetableScheduler from './TimetableScheduler';
import ClassSetup from './ClassSetup';
import TeacherSetup from './TeacherSetup';
import AttendanceGeoFence from './AttendanceGeoFence';
import ReportsView from './ReportsView';



// Sidebar Navigation Component
const Sidebar = ({ collegeName, currentView, onViewChange }) => (
    <aside className="sidebar">
        <div className="sidebar-logo">Admin Panel</div>
        <div className="sidebar-college">{collegeName}</div>
        <nav className="sidebar-nav">
            <button
                className={currentView === 'classSetup' ? 'active' : ''}
                onClick={() => onViewChange('classSetup')}
            >
                Class Setup
            </button>
            <button
                className={currentView === 'TeacherSetup' ? 'active' : ''}
                onClick={() => onViewChange('TeacherSetup')}
            >
                Add Teachers
            </button>
            <button
                className={currentView === 'ClassRoom' ? 'active' : ''}
                onClick={() => onViewChange('ClassRoom')}
            >
                ClassRoom Data
            </button>
            <button
                className={currentView === 'timetable' ? 'active' : ''}
                onClick={() => onViewChange('timetable')}
            >
                Timetable
            </button>
            <button
                className={currentView === 'reports' ? 'active' : ''}
                onClick={() => onViewChange('reports')}
            >
                Reports
            </button>
            <button className="logout-btn" onClick={() => alert("Logging out...")}>
                Logout
            </button>
        </nav>
    </aside>
);

const AdminDashboard = ({ loggedInCollegeName }) => {
    const [currentView, setCurrentView] = useState('timetable');

    const college = loggedInCollegeName || "Default University Name";

    const renderView = () => {
        switch (currentView) {
            case 'classSetup':
                return <ClassSetup onNavigate={setCurrentView} />;
            case 'TeacherSetup':
                return <TeacherSetup />;
            case 'ClassRoom':
                return <AttendanceGeoFence />;
            case 'reports':
                return <ReportsView />;
            case 'timetable':
            default:
                return <TimetableScheduler />;
        }
    };

    return (
        <div className="admin-dashboard-wrapper">
            <Sidebar 
                collegeName={college} 
                currentView={currentView} 
                onViewChange={setCurrentView} 
            />
            <main className="dashboard-main">
                <h1 className="welcome-heading">
                    Welcome, Admin of <span className="college-name-highlight">{college}</span>
                </h1>
                {renderView()}
            </main>
        </div>
    );
};

export default AdminDashboard;
