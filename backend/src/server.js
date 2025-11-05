'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const { loadConfig } = require('./shared/config');
const { getDbPool } = require('./shared/db');

// Routes
const apiRouter = require('./routes');

async function start() {
  const config = loadConfig();
  const app = express();

  // Security & middleware
  app.use(helmet());
  app.use(cors({ origin: config.corsOrigin, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(morgan('dev'));

  // Health
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  // API routes
  app.use('/api', apiRouter);

  // 404
  app.use((req, res) => {
    res.status(404).json({ message: 'Not Found' });
  });

  // Error handler
  app.use((err, _req, res, _next) => {
    // eslint-disable-next-line no-console
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || 'Server Error' });
  });

  // Verify DB connection on startup
  try {
    const pool = getDbPool();
    await pool.query('SELECT 1');
    // eslint-disable-next-line no-console
    console.log('Database connection OK');
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('Database connection failed:', e.message);
    process.exit(1);
  }

  app.listen(config.port, () => {
    // eslint-disable-next-line no-console
    console.log(`ATS backend running on http://localhost:${config.port}`);
  });
}

start();


