'use strict';

const router = require('express').Router();

const authRoutes = require('./modules/auth.routes');
const deptRoutes = require('./modules/departments.routes');
const batchRoutes = require('./modules/batches.routes');
const alumniRoutes = require('./modules/alumni.routes');
const eventsRoutes = require('./modules/events.routes');
const reportsRoutes = require('./modules/reports.routes');

router.use('/auth', authRoutes);
router.use('/departments', deptRoutes);
router.use('/batches', batchRoutes);
router.use('/alumni', alumniRoutes);
router.use('/events', eventsRoutes);
router.use('/reports', reportsRoutes);

module.exports = router;


