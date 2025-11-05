'use strict';

const { validationResult } = require('express-validator');
const { getDbPool } = require('../shared/db');

async function list(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { q, deptId, batchId } = req.query;
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 20);
  const offset = (page - 1) * limit;

  const pool = getDbPool();
  const where = [];
  const params = [];
  if (q) {
    where.push('(FullName LIKE ? OR Email LIKE ? OR Organization LIKE ? OR Location LIKE ?)');
    params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (deptId) { where.push('DeptID = ?'); params.push(Number(deptId)); }
  if (batchId) { where.push('BatchID = ?'); params.push(Number(batchId)); }
  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

  const [rows] = await pool.execute(
    `SELECT AlumniID, FullName, Email, DeptID, BatchID, JobTitle, Organization, Location, Verified, Approved
     FROM Alumni ${whereSql} ORDER BY Created_At DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  res.json({ page, limit, data: rows });
}

async function me(req, res) {
  const pool = getDbPool();
  const [rows] = await pool.execute(
    `SELECT AlumniID, FullName, DOB, Gender, DeptID, BatchID, Email, Phone, LinkedIn, JobTitle, Organization, Location, Verified, Approved, Created_At
     FROM Alumni WHERE AlumniID = ?`,
    [req.user.id]
  );
  if (rows.length === 0) return res.status(404).json({ message: 'Not found' });
  res.json(rows[0]);
}

async function updateMe(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { phone, linkedIn, jobTitle, organization, location } = req.body;
  const pool = getDbPool();
  await pool.execute(
    `UPDATE Alumni SET Phone = COALESCE(?, Phone), LinkedIn = COALESCE(?, LinkedIn), JobTitle = COALESCE(?, JobTitle), Organization = COALESCE(?, Organization), Location = COALESCE(?, Location)
     WHERE AlumniID = ?`,
    [phone || null, linkedIn || null, jobTitle || null, organization || null, location || null, req.user.id]
  );
  res.json({ message: 'Profile updated' });
}

async function approve(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const id = Number(req.params.id);
  const pool = getDbPool();
  await pool.execute('UPDATE Alumni SET Approved = 1 WHERE AlumniID = ?', [id]);
  res.json({ message: 'Approved' });
}

async function verify(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const id = Number(req.params.id);
  const pool = getDbPool();
  await pool.execute('UPDATE Alumni SET Verified = 1 WHERE AlumniID = ?', [id]);
  res.json({ message: 'Verified' });
}

module.exports = { list, me, updateMe, approve, verify };


