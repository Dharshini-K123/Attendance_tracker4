// src/Admin/TimetableScheduler.js
import React, { useState, useEffect } from 'react';
import './TimetableScheduler.css';

// --- Time conversion utility ---
const timeToMinutes = (time) => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
};

// --- Modal Component ---
const ScheduleModal = ({ isOpen, onClose, scheduleItem, subjects, teachers, onSave, onDelete }) => {
    const [formData, setFormData] = useState(scheduleItem || { 
        id: Date.now(), day: 'Mon', start: '09:00', end: '10:00', course: '', teacher: '', color: 'blue' 
    });

    useEffect(() => {
        if (scheduleItem) setFormData(scheduleItem);
    }, [scheduleItem]);

    if (!isOpen) return null;

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleSubmit = (e) => { e.preventDefault(); onSave(formData); };

    const isEditing = !!scheduleItem;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="schedule-modal-card" onClick={(e) => e.stopPropagation()}>
                <h3>{isEditing ? 'Edit Schedule Slot' : 'Add New Slot'}</h3>
                <form onSubmit={handleSubmit} className="modal-form-content">
                    <label>Day</label>
                    <select name="day" value={formData.day} onChange={handleChange} required>
                        {['Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <option key={d} value={d}>{d}</option>)}
                    </select>

                    <div className="time-group">
                        <label>Start Time</label>
                        <input type="time" name="start" value={formData.start} onChange={handleChange} required />
                        <label>End Time</label>
                        <input type="time" name="end" value={formData.end} onChange={handleChange} required />
                    </div>

                    <label>Course</label>
                    <select name="course" value={formData.course} onChange={handleChange} required>
                        <option value="" disabled>Select Course</option>
                        {subjects.map(sub => <option key={sub.code} value={sub.name}>{sub.name}</option>)}
                    </select>

                    <label>Professor</label>
                    <select name="teacher" value={formData.teacher} onChange={handleChange} required>
                        <option value="" disabled>Select Professor</option>
                        {teachers.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                    </select>

                    <div className="modal-actions">
                        {isEditing && <button type="button" className="delete-btn" onClick={() => onDelete(formData.id)}>Remove</button>}
                        <button type="submit" className="save-btn">{isEditing ? 'Update Slot' : 'Add Slot'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// --- Main Component ---
const TimetableScheduler = () => {
    const [classes, setClasses] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [selectedClassId, setSelectedClassId] = useState(null);
    const [scheduleByClass, setScheduleByClass] = useState({});
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    useEffect(() => {
        const storedClasses = JSON.parse(localStorage.getItem('classSetup')) || [];
        const storedTeachers = JSON.parse(localStorage.getItem('teachers')) || [];
        setClasses(storedClasses);
        setTeachers(storedTeachers);
    }, []);

    const days = ['Mon','Tue','Wed','Thu','Fri','Sat'];
    const startTimeMinutes = timeToMinutes('08:00');
    const endTimeMinutes = timeToMinutes('16:00'); 
    const intervalMinutes = 30;
    const gridRows = Math.ceil((endTimeMinutes - startTimeMinutes) / intervalMinutes);

    const timeSlots = [];
    for (let i = 0; i <= gridRows; i++) {
        const totalMinutes = startTimeMinutes + i * intervalMinutes;
        const h = Math.floor(totalMinutes / 60);
        const m = totalMinutes % 60;
        timeSlots.push(`${h<10?'0'+h:h}:${m<10?'0'+m:m}`);
    }

    const selectedClass = classes.find(c => c.id === selectedClassId);
    const schedule = selectedClassId ? scheduleByClass[selectedClassId] || [] : [];

    const handleOpenAdd = () => {
        if (!selectedClassId) return;
        setEditingItem(null);
        setIsModalOpen(true);
    };

    const handleBlockClick = (block) => {
        setEditingItem(block);
        setIsModalOpen(true);
    };

    const handleSave = (newSlot) => {
        if (!selectedClassId) return;
        setScheduleByClass(prev => {
            const prevClassSchedule = prev[selectedClassId] || [];
            const updated = editingItem 
                ? prevClassSchedule.map(item => item.id === newSlot.id ? newSlot : item)
                : [...prevClassSchedule, { ...newSlot, id: Date.now() }];
            return { ...prev, [selectedClassId]: updated };
        });
        setIsModalOpen(false);
        setEditingItem(null);
    };

    const handleDelete = (id) => {
        if (!selectedClassId) return;
        setScheduleByClass(prev => {
            const updated = (prev[selectedClassId] || []).filter(item => item.id !== id);
            return { ...prev, [selectedClassId]: updated };
        });
        setIsModalOpen(false);
        setEditingItem(null);
    };

    const getBlockStyle = (block) => {
        const startMin = timeToMinutes(block.start);
        const endMin = timeToMinutes(block.end);
        const startRow = (startMin - startTimeMinutes)/intervalMinutes + 3;
        const spanRows = (endMin - startMin)/intervalMinutes;
        const dayIndex = days.indexOf(block.day);
        return {
            gridRow: `${startRow} / span ${spanRows}`,
            gridColumn: dayIndex + 2,
            backgroundColor: `var(--color-${block.color})`,
        };
    };

    return (
        <div className="scheduler-page-container">
            <ScheduleModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                scheduleItem={editingItem}
                subjects={selectedClass?.semesters.flatMap(s => s.subjects) || []}
                teachers={teachers}
                onSave={handleSave}
                onDelete={handleDelete}
            />

            <div className="scheduler-header">
                <div className="header-nav">
                    <button className="nav-btn">{"<"}</button>
                    <button className="nav-btn today-btn">Current Week</button>
                    <button className="nav-btn">{">"}</button>
                    <span className="date-range">Class-wise Timetable</span>
                </div>
            </div>

            <div className="scheduler-main">
                <div className="control-panel-sidebar">
                    <h3 className="sidebar-title">Select Class</h3>
                    <select value={selectedClassId || ""} onChange={e => setSelectedClassId(Number(e.target.value))}>
                        <option value="" disabled>Select Class</option>
                        {classes.map(c => <option key={c.id} value={c.id}>{c.batch} {c.section} - {c.department}</option>)}
                    </select>
                    <button className="action-btn add-btn" onClick={handleOpenAdd} disabled={!selectedClassId}>
                        + Add Slot
                    </button>
                </div>

                <div className="timetable-grid-wrapper">
                    <div className="timetable-grid" style={{ gridTemplateRows: `auto auto repeat(${gridRows}, ${intervalMinutes}px)` }}>
                        <div className="grid-header-corner grid-item">Time</div>
                        {days.map(d => <div key={d} className="grid-header-day grid-item">{d}</div>)}
                        <div className="grid-header-corner grid-item"></div>
                        {days.map((_, i) => <div key={i} className="grid-header-day-label grid-item">Batch/Section</div>)}

                        {timeSlots.slice(0,-1).map((time) => (
                            <React.Fragment key={time}>
                                <div className="grid-time-axis grid-item">{time}</div>
                                {days.map(d => <div key={`${d}-${time}`} className="grid-cell"></div>)}
                            </React.Fragment>
                        ))}

                        {schedule.map(block => (
                            <div key={block.id} className={`schedule-block ${block.color}`} style={getBlockStyle(block)} onClick={() => handleBlockClick(block)}>
                                <span className="block-time">{block.start} - {block.end}</span>
                                <span className="block-subject">{block.course}</span>
                                <span className="block-teacher">{block.teacher}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TimetableScheduler;
