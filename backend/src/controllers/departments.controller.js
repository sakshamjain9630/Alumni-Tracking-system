'use strict';

const { validationResult } = require('express-validator');
const { getDbPool } = require('../shared/db');

async function list(_req, res) {
  const pool = getDbPool();
  const [rows] = await pool.execute('SELECT DeptID, DeptName, HeadName FROM Department ORDER BY DeptName');
  res.json(rows);
}

async function create(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { deptName, headName } = req.body;
  const pool = getDbPool();
  await pool.execute('INSERT INTO Department (DeptName, HeadName) VALUES (?, ?)', [deptName, headName || null]);
  res.status(201).json({ message: 'Department created' });
}

async function update(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const id = Number(req.params.id);
  const { deptName, headName } = req.body;
  const pool = getDbPool();
  await pool.execute('UPDATE Department SET DeptName = COALESCE(?, DeptName), HeadName = COALESCE(?, HeadName) WHERE DeptID = ?', [deptName || null, headName || null, id]);
  res.json({ message: 'Department updated' });
}

async function remove(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const id = Number(req.params.id);
  const pool = getDbPool();
  await pool.execute('DELETE FROM Department WHERE DeptID = ?', [id]);
  res.json({ message: 'Department deleted' });
}

module.exports = { list, create, update, remove };


