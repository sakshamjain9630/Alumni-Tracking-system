'use strict';

const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDbPool } = require('../shared/db');
const { loadConfig } = require('../shared/config');

async function seedAdmin(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, password } = req.body;
  const pool = getDbPool();

  const [exists] = await pool.execute('SELECT AdminID FROM Admin WHERE Email = ?', [email]);
  if (exists.length > 0) return res.status(200).json({ message: 'Admin already exists' });

  const hash = await bcrypt.hash(password, 10);
  await pool.execute(
    'INSERT INTO Admin (Name, Email, PasswordHash, Role, Created_At) VALUES (?, ?, ?, ?, NOW())',
    [name, email, hash, 'Admin']
  );
  return res.status(201).json({ message: 'Admin created' });
}

async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const cfg = loadConfig();
  const { email, password } = req.body;
  const pool = getDbPool();

  // Try admin first
  const [adminRows] = await pool.execute('SELECT * FROM Admin WHERE Email = ?', [email]);
  if (adminRows.length > 0) {
    const admin = adminRows[0];
    const ok = await bcrypt.compare(password, admin.PasswordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: admin.AdminID, role: 'Admin', email: admin.Email }, cfg.jwt.secret, {
      expiresIn: cfg.jwt.expiresIn
    });
    return res.json({ token, role: 'Admin' });
  }

  // Then alumni
  const [alRows] = await pool.execute('SELECT * FROM Alumni WHERE Email = ?', [email]);
  if (alRows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
  const alumni = alRows[0];
  const ok = await bcrypt.compare(password, alumni.PasswordHash || '');
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  if (!alumni.Verified || !alumni.Approved)
    return res.status(403).json({ message: 'Account not verified/approved' });

  const token = jwt.sign({ id: alumni.AlumniID, role: 'Alumni', email: alumni.Email }, cfg.jwt.secret, {
    expiresIn: cfg.jwt.expiresIn
  });
  return res.json({ token, role: 'Alumni' });
}

async function registerAlumni(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { fullName, email, password, deptId, batchId } = req.body;
  const pool = getDbPool();

  const [exists] = await pool.execute('SELECT AlumniID FROM Alumni WHERE Email = ?', [email]);
  if (exists.length > 0) return res.status(409).json({ message: 'Email already registered' });

  const hash = await bcrypt.hash(password, 10);
  await pool.execute(
    `INSERT INTO Alumni (FullName, Email, PasswordHash, DeptID, BatchID, Verified, Approved, Created_At)
     VALUES (?, ?, ?, ?, ?, 0, 0, NOW())`,
    [fullName, email, hash, deptId, batchId]
  );
  // Email verification token + send email can be added here (placeholder)
  return res.status(201).json({ message: 'Registered. Await verification and approval.' });
}

module.exports = { seedAdmin, login, registerAlumni };


