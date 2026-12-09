const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'Somesh0139p@',
  database: 'event_db',
  allowPublicKeyRetrieval: true
};

async function runQuery(sql, params = []) {
  const conn = await mysql.createConnection(dbConfig);
  try {
    const [results] = await conn.execute(sql, params);
    return results;
  } finally {
    await conn.end();
  }
}

// 1. GET all registrations
app.get('/api/registrations', async (req, res) => {
  try {
    const { eventName } = req.query;
    let query = 'SELECT * FROM registrations ORDER BY id DESC';
    let params = [];

    if (eventName && eventName !== 'All') {
      query = 'SELECT * FROM registrations WHERE eventName = ? ORDER BY id DESC';
      params = [eventName];
    }

    const results = await runQuery(query, params);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. GET event-wise participant counts
app.get('/api/registrations/counts', async (req, res) => {
  try {
    const results = await runQuery(
      'SELECT eventName, COUNT(*) as count FROM registrations GROUP BY eventName'
    );
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. POST new registration
app.post('/api/registrations', async (req, res) => {
  try {
    const { studentId, studentName, email, eventName, eventCategory } = req.body;

    if (!studentId || !studentName || !email || !eventName || !eventCategory) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const result = await runQuery(
      'INSERT INTO registrations (studentId, studentName, email, eventName, eventCategory) VALUES (?, ?, ?, ?, ?)',
      [studentId.trim(), studentName.trim(), email.trim(), eventName, eventCategory]
    );

    res.status(201).json({
      id: result.insertId,
      studentId,
      studentName,
      email,
      eventName,
      eventCategory
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        error: `Student ID "${req.body.studentId}" already "${req.body.eventName}" ki register ayyaru!`
      });
    }
    res.status(500).json({ error: err.message });
  }
});

// 4. PUT update participant
app.put('/api/registrations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { studentId, studentName, email, eventName, eventCategory } = req.body;

    await runQuery(
      'UPDATE registrations SET studentId = ?, studentName = ?, email = ?, eventName = ?, eventCategory = ? WHERE id = ?',
      [studentId.trim(), studentName.trim(), email.trim(), eventName, eventCategory, id]
    );

    res.json({ message: 'Registration updated successfully.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        error: `Student ID "${req.body.studentId}" already "${req.body.eventName}" ki register ayyaru!`
      });
    }
    res.status(500).json({ error: err.message });
  }
});

// 5. DELETE participant
app.delete('/api/registrations/:id', async (req, res) => {
  try {
    await runQuery('DELETE FROM registrations WHERE id = ?', [req.params.id]);
    res.json({ message: 'Registration deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, async () => {
  console.log(`Backend server running at http://localhost:${PORT}`);
  try {
    await runQuery('SELECT 1');
    console.log('Connected to MySQL database (event_db)!');
  } catch (err) {
    console.error('MySQL test error:', err.message);
  }
});
