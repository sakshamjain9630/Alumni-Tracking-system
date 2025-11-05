'use strict';

const { validationResult } = require('express-validator');
const { getDbPool } = require('../shared/db');

async function list(_req, res) {
  const pool = getDbPool();
  const [rows] = await pool.execute(
    'SELECT BatchID, DeptID, StartYear, EndYear FROM Batch ORDER BY StartYear DESC, EndYear DESC'
  );
  res.json(rows);
}

async function create(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { deptId, startYear, endYear } = req.body;
  const pool = getDbPool();
  await pool.execute('INSERT INTO Batch (DeptID, StartYear, EndYear) VALUES (?, ?, ?)', [deptId, startYear, endYear]);
  res.status(201).json({ message: 'Batch created' });
}

async function update(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const id = Number(req.params.id);
  const { deptId, startYear, endYear } = req.body;
  const pool = getDbPool();
  await pool.execute(
    'UPDATE Batch SET DeptID = COALESCE(?, DeptID), StartYear = COALESCE(?, StartYear), EndYear = COALESCE(?, EndYear) WHERE BatchID = ?',
    [deptId || null, startYear || null, endYear || null, id]
  );
  res.json({ message: 'Batch updated' });
}

async function remove(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const id = Number(req.params.id);
  const pool = getDbPool();
  await pool.execute('DELETE FROM Batch WHERE BatchID = ?', [id]);
  res.json({ message: 'Batch deleted' });
}

module.exports = { list, create, update, remove };


