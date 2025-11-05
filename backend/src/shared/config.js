'use strict';

require('dotenv').config();

function loadConfig() {
  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT || 4000),
    db: {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ats_db'
    },
    jwt: {
      secret: process.env.JWT_SECRET || 'change_me',
      expiresIn: process.env.JWT_EXPIRES_IN || '1d'
    },
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173'
  };
}

module.exports = { loadConfig };


