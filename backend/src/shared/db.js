'use strict';

const mysql = require('mysql2/promise');
const { loadConfig } = require('./config');

let pool;

function getDbPool() {
  if (!pool) {
    const cfg = loadConfig();
    pool = mysql.createPool({
      host: cfg.db.host,
      port: cfg.db.port,
      user: cfg.db.user,
      password: cfg.db.password,
      database: cfg.db.database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      timezone: 'Z'
    });
  }
  return pool;
}

module.exports = { getDbPool };


