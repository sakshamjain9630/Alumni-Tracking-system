'use strict';

const { getDbPool } = require('../shared/db');

async function summary(_req, res) {
  const pool = getDbPool();
  const [[{ count: alumniCount }]] = await pool.query('SELECT COUNT(*) as count FROM Alumni');
  const [[{ count: deptCount }]] = await pool.query('SELECT COUNT(*) as count FROM Department');
  const [[{ count: eventCount }]] = await pool.query('SELECT COUNT(*) as count FROM Events');
  res.json({ alumniCount, deptCount, eventCount });
}

async function alumniByDept(_req, res) {
  const pool = getDbPool();
  const [rows] = await pool.query(
    `SELECT d.DeptName, COUNT(a.AlumniID) as count
     FROM Department d LEFT JOIN Alumni a ON a.DeptID = d.DeptID
     GROUP BY d.DeptID, d.DeptName ORDER BY count DESC`
  );
  res.json(rows);
}

async function alumniByBatch(_req, res) {
  const pool = getDbPool();
  const [rows] = await pool.query(
    `SELECT b.StartYear, b.EndYear, COUNT(a.AlumniID) as count
     FROM Batch b LEFT JOIN Alumni a ON a.BatchID = b.BatchID
     GROUP BY b.BatchID, b.StartYear, b.EndYear ORDER BY b.StartYear DESC`
  );
  res.json(rows);
}

async function eventParticipation(_req, res) {
  const pool = getDbPool();
  const [rows] = await pool.query(
    `SELECT e.Title, e.Date, COUNT(ae.ID) as registrations,
            SUM(CASE WHEN ae.AttendanceStatus = 'Present' THEN 1 ELSE 0 END) as attended
     FROM Events e LEFT JOIN Alumni_Events ae ON ae.EventID = e.EventID
     GROUP BY e.EventID, e.Title, e.Date ORDER BY e.Date DESC`
  );
  res.json(rows);
}

module.exports = { summary, alumniByDept, alumniByBatch, eventParticipation };


