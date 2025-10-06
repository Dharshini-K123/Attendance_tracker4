import React, { useState, useEffect } from "react";
import "./TeacherSetup.css";

export default function TeacherSetup() {
  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    department: "",
    email: "",
    phone: "",
    qualification: "",
    designation: "",
    joinDate: "",
  });

  const [filters, setFilters] = useState({
    department: "",
    designation: "",
    joinDate: "",
  });

  useEffect(() => {
    const storedTeachers = JSON.parse(localStorage.getItem("teachers")) || [];
    const storedClasses = JSON.parse(localStorage.getItem("classSetup")) || [];
    const deptList = [...new Set(storedClasses.map((cls) => cls.department))];
    setDepartments(deptList);

    if (storedTeachers.length === 0) {
      const defaultTeachers = [
        {
          id: 1,
          name: "Dr. Bharathi",
          department: "CSE",
          email: "bharathi@college.com",
          phone: "9876543210",
          qualification: "PhD",
          designation: "Professor",
          joinDate: "2020-06-01",
        },
        {
          id: 2,
          name: "Prof. Kumar",
          department: "ECE",
          email: "kumar@college.com",
          phone: "8765432109",
          qualification: "M.Tech",
          designation: "Associate Professor",
          joinDate: "2019-08-10",
        },
      ];
      localStorage.setItem("teachers", JSON.stringify(defaultTeachers));
      setTeachers(defaultTeachers);
    } else {
      setTeachers(storedTeachers);
    }
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const resetFilters = () => {
    setFilters({ department: "", designation: "", joinDate: "" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.department || !formData.email) {
      alert("Please fill required fields!");
      return;
    }

    let updatedTeachers;
    if (editId) {
      updatedTeachers = teachers.map((t) =>
        t.id === editId ? { ...t, ...formData, id: editId } : t
      );
    } else {
      const newTeacher = {
        id: teachers.length > 0 ? teachers[teachers.length - 1].id + 1 : 1,
        ...formData,
      };
      updatedTeachers = [...teachers, newTeacher];
    }

    setTeachers(updatedTeachers);
    localStorage.setItem("teachers", JSON.stringify(updatedTeachers));
    closeForm();
  };

  const handleDelete = (id) => {
    const updatedTeachers = teachers.filter((t) => t.id !== id);
    setTeachers(updatedTeachers);
    localStorage.setItem("teachers", JSON.stringify(updatedTeachers));
  };

  const handleEdit = (teacher) => {
    setFormData(teacher);
    setEditId(teacher.id);
    setShowForm(true);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const rows = text.split("\n").map((r) => r.trim()).filter(Boolean);
      const headers = rows[0].split(",");
      const newTeachers = rows.slice(1).map((row, index) => {
        const values = row.split(",");
        let obj = { id: teachers.length + index + 1 };
        headers.forEach((header, i) => {
          obj[header.trim()] = values[i]?.trim() || "";
        });
        return obj;
      });

      const updatedTeachers = [...teachers, ...newTeachers];
      setTeachers(updatedTeachers);
      localStorage.setItem("teachers", JSON.stringify(updatedTeachers));
    };
    reader.readAsText(file);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
    setFormData({
      name: "",
      department: "",
      email: "",
      phone: "",
      qualification: "",
      designation: "",
      joinDate: "",
    });
  };

  const filteredTeachers = teachers.filter((t) => {
    return (
      (!filters.department || t.department === filters.department) &&
      (!filters.designation ||
        t.designation.toLowerCase().includes(filters.designation.toLowerCase())) &&
      (!filters.joinDate || t.joinDate === filters.joinDate)
    );
  });

  return (
    <div className="teacher-setup-container">
      <h2 className="teacher-header">Teacher Management</h2>

      <button className="btn btn-primary add-btn" onClick={() => setShowForm(true)}>
        + Add Teacher
      </button>

      {/* Filters */}
      <div className="filters">
        <select
          className="form-select"
          name="department"
          value={filters.department}
          onChange={handleFilterChange}
        >
          <option value="">All Departments</option>
          {departments.map((dept, i) => (
            <option key={i} value={dept}>{dept}</option>
          ))}
        </select>

        <input
          type="text"
          className="form-input"
          name="designation"
          placeholder="Search by Designation"
          value={filters.designation}
          onChange={handleFilterChange}
        />

        <input
          type="date"
          className="form-input"
          name="joinDate"
          value={filters.joinDate}
          onChange={handleFilterChange}
        />

        <button className="btn btn-secondary reset-btn" onClick={resetFilters}>
          Reset Filters
        </button>
      </div>

      {/* Teacher Table */}
      <div className="teacher-list">
        {filteredTeachers.length === 0 ? (
          <p>No teachers available.</p>
        ) : (
          <table className="teacher-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Department</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Qualification</th>
                <th>Designation</th>
                <th>Join Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeachers.map((teacher) => (
                <tr key={teacher.id}>
                  <td>{teacher.name}</td>
                  <td>{teacher.department}</td>
                  <td>{teacher.email}</td>
                  <td>{teacher.phone}</td>
                  <td>{teacher.qualification}</td>
                  <td>{teacher.designation}</td>
                  <td>{teacher.joinDate}</td>
                  <td>
                    <button className="table-btn edit" onClick={() => handleEdit(teacher)}>Edit</button>
                    <button className="table-btn delete" onClick={() => handleDelete(teacher.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Popup Form */}
      {showForm && (
        <div className="popup-overlay">
          <div className="popup">
            <h3 className="popup-header">{editId ? "Update Teacher" : "Add Teacher"}</h3>

            <form onSubmit={handleSubmit} className="teacher-form">
              {[
                { label: "Name", name: "name", type: "text", required: true, placeholder: "Enter full name" },
                { label: "Department", name: "department", type: "select", required: true, options: departments },
                { label: "Email", name: "email", type: "email", required: true, placeholder: "Enter email address" },
                { label: "Phone", name: "phone", type: "text", placeholder: "Enter phone number" },
                { label: "Qualification", name: "qualification", type: "text", placeholder: "Enter qualification (e.g., PhD, M.Tech)" },
                { label: "Designation", name: "designation", type: "text", placeholder: "Enter designation (e.g., Professor)" },
                { label: "Join Date", name: "joinDate", type: "date" },
              ].map((field) => (
                <div className={`form-group ${field.required ? "required" : ""}`} key={field.name}>
                  <label className="form-label">{field.label}</label>
                  {field.type === "select" ? (
                    <select name={field.name} className="form-select" value={formData[field.name]} onChange={handleChange} required={field.required}>
                      <option value="">Select {field.label}</option>
                      {field.options.map((opt, idx) => <option key={idx} value={opt}>{opt}</option>)}
                    </select>
                  ) : (
                    <input type={field.type} name={field.name} className="form-input" value={formData[field.name]} placeholder={field.placeholder || ""} onChange={handleChange} required={field.required} />
                  )}
                </div>
              ))}

              <div className="form-buttons">
                <button type="submit" className="btn btn-success">{editId ? "Update" : "Save"}</button>
                <button type="button" className="btn btn-danger cancel-btn" onClick={closeForm}>Cancel</button>
              </div>
            </form>

            {/* CSV Upload */}
            <div className="bulk-upload">
              <label className="bulk-upload-label">Bulk Upload (CSV): </label>
              <input type="file" className="bulk-upload-input" accept=".csv" onChange={handleFileUpload} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
