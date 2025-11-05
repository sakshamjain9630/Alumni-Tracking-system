'use strict';

const router = require('express').Router();
const { authenticate, authorize } = require('../../middleware/auth');
const ReportsController = require('../../controllers/reports.controller');

router.get('/summary', authenticate, authorize(['Admin']), ReportsController.summary);
router.get('/alumni-by-dept', authenticate, authorize(['Admin']), ReportsController.alumniByDept);
router.get('/alumni-by-batch', authenticate, authorize(['Admin']), ReportsController.alumniByBatch);
router.get('/event-participation', authenticate, authorize(['Admin']), ReportsController.eventParticipation);

module.exports = router;


