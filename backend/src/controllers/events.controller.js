'use strict';

const { validationResult } = require('express-validator');
const { getDbPool } = require('../shared/db');

async function list(_req, res) {
  const pool = getDbPool();
  const [rows] = await pool.execute(
    `SELECT e.EventID, e.Title, e.Description, e.EventType, e.Venue, e.Date, e.CreatedByAdmin, e.Created_At, e.Updated_At,
            a.Name as CreatedByName
     FROM Events e LEFT JOIN Admin a ON a.AdminID = e.CreatedByAdmin
     ORDER BY e.Date DESC`
  );
  res.json(rows);
}

async function create(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { title, description, eventType, venue, date } = req.body;
  const pool = getDbPool();
  await pool.execute(
    `INSERT INTO Events (Title, Description, EventType, Venue, Date, CreatedByAdmin, Created_At, Updated_At)
     VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [title, description || null, eventType, venue, new Date(date), req.user.id]
  );
  res.status(201).json({ message: 'Event created' });
}

async function update(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const id = Number(req.params.id);
  const { title, description, eventType, venue, date } = req.body;
  const pool = getDbPool();
  await pool.execute(
    `UPDATE Events SET Title = COALESCE(?, Title), Description = COALESCE(?, Description), EventType = COALESCE(?, EventType), Venue = COALESCE(?, Venue), Date = COALESCE(?, Date), Updated_At = NOW() WHERE EventID = ?`,
    [title || null, description || null, eventType || null, venue || null, date ? new Date(date) : null, id]
  );
  res.json({ message: 'Event updated' });
}

async function remove(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const id = Number(req.params.id);
  const pool = getDbPool();
  await pool.execute('DELETE FROM Events WHERE EventID = ?', [id]);
  res.json({ message: 'Event deleted' });
}

async function register(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const eventId = Number(req.params.id);
  const alumniId = req.user.id;
  const pool = getDbPool();

  const [exists] = await pool.execute(
    'SELECT ID FROM Alumni_Events WHERE AlumniID = ? AND EventID = ?',
    [alumniId, eventId]
  );
  if (exists.length > 0) return res.status(200).json({ message: 'Already registered' });

  await pool.execute(
    'INSERT INTO Alumni_Events (AlumniID, EventID, RegistrationDate, AttendanceStatus) VALUES (?, ?, NOW(), ?)',
    [alumniId, eventId, 'Pending']
  );

  res.status(201).json({ message: 'Registered' });
}

async function markAttendance(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const eventId = Number(req.params.id);
  const { alumniId, status } = req.body;
  const pool = getDbPool();
  await pool.execute(
    'UPDATE Alumni_Events SET AttendanceStatus = ? WHERE EventID = ? AND AlumniID = ?',
    [status, eventId, alumniId]
  );
  res.json({ message: 'Attendance updated' });
}

module.exports = { list, create, update, remove, register, markAttendance };


