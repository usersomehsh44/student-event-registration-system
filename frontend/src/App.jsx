import { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api/registrations';

const EVENTS = [
  'Hackathon 2026',
  'Code Sprint',
  'AI & ML Workshop',
  'Cybersecurity CTF',
  'UI/UX Design Jam'
];

const CATEGORIES = ['Technical', 'Workshop', 'Competition', 'Cultural'];

export default function App() {
  const [registrations, setRegistrations] = useState([]);
  const [eventCounts, setEventCounts] = useState([]);
  const [filterEvent, setFilterEvent] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [formData, setFormData] = useState({
    studentId: '',
    studentName: '',
    email: '',
    eventName: EVENTS[0],
    eventCategory: CATEGORIES[0]
  });

  const fetchData = async () => {
    try {
      const query = filterEvent !== 'All' ? `?eventName=${encodeURIComponent(filterEvent)}` : '';
      const [regRes, countRes] = await Promise.all([
        fetch(`${API_URL}${query}`),
        fetch(`${API_URL}/counts`)
      ]);
      const regData = await regRes.json();
      const countData = await countRes.json();
      setRegistrations(Array.isArray(regData) ? regData : []);
      setEventCounts(Array.isArray(countData) ? countData : []);
    } catch (err) {
      setErrorMsg('Backend server connect avvaledu. Port 5000 run avuthundo ledo check cheyyandi.');
    }
  };

  useEffect(() => {
    fetchData();
  }, [filterEvent]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setFormData({
      studentId: '',
      studentName: '',
      email: '',
      eventName: EVENTS[0],
      eventCategory: CATEGORIES[0]
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `${API_URL}/${editingId}` : API_URL;

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.error || 'Something went wrong.');
        return;
      }

      setSuccessMsg(editingId ? 'Participant updated!' : 'Registration successful!');
      resetForm();
      fetchData();
    } catch (err) {
      setErrorMsg('Server error while saving registration.');
    }
  };

  const handleEdit = (participant) => {
    setErrorMsg('');
    setSuccessMsg('');
    setEditingId(participant.id);
    setFormData({
      studentId: participant.studentId,
      studentName: participant.studentName,
      email: participant.email,
      eventName: participant.eventName,
      eventCategory: participant.eventCategory
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this registration?')) return;
    setErrorMsg('');
    setSuccessMsg('');

    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      setSuccessMsg('Registration deleted.');
      fetchData();
    } catch (err) {
      setErrorMsg('Failed to delete registration.');
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Student Event Registration System</h1>
        <p>Manage event signups, track live headcounts, and prevent duplicate entries</p>
      </header>

      <section className="counts-section">
        <h2>Event-Wise Participant Counts</h2>
        <div className="counts-grid">
          {EVENTS.map((ev) => {
            const found = eventCounts.find((item) => item.eventName === ev);
            return (
              <div key={ev} className="count-card">
                <span className="count-number">{found ? found.count : 0}</span>
                <span className="count-label">{ev}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card">
        <h2>{editingId ? 'Update Registration' : 'Register for an Event'}</h2>
        {errorMsg && <div className="alert error">{errorMsg}</div>}
        {successMsg && <div className="alert success">{successMsg}</div>}

        <form onSubmit={handleSubmit} className="reg-form">
          <div className="form-group">
            <label>Student ID</label>
            <input
              type="text"
              name="studentId"
              placeholder="e.g., 23CSE104"
              value={formData.studentId}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Student Name</label>
            <input
              type="text"
              name="studentName"
              placeholder="Enter full name"
              value={formData.studentName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="student@college.edu"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Event Name</label>
            <select name="eventName" value={formData.eventName} onChange={handleChange}>
              {EVENTS.map((ev) => (
                <option key={ev} value={ev}>{ev}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Event Category</label>
            <select name="eventCategory" value={formData.eventCategory} onChange={handleChange}>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn primary">
              {editingId ? 'Update Participant' : 'Submit Registration'}
            </button>
            {editingId && (
              <button type="button" className="btn secondary" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <div className="table-header">
          <h2>Registered Participants ({registrations.length})</h2>
          <div className="filter-box">
            <label>Filter by Event: </label>
            <select value={filterEvent} onChange={(e) => setFilterEvent(e.target.value)}>
              <option value="All">All Events</option>
              {EVENTS.map((ev) => (
                <option key={ev} value={ev}>{ev}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>Email</th>
                <th>Event Name</th>
                <th>Category</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {registrations.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-row">No registrations found.</td>
                </tr>
              ) : (
                registrations.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.studentId}</strong></td>
                    <td>{item.studentName}</td>
                    <td>{item.email}</td>
                    <td><span className="badge">{item.eventName}</span></td>
                    <td>{item.eventCategory}</td>
                    <td className="action-buttons">
                      <button className="btn edit" onClick={() => handleEdit(item)}>Edit</button>
                      <button className="btn delete" onClick={() => handleDelete(item.id)}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
