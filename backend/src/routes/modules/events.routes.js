'use strict';

const router = require('express').Router();
const { body, param } = require('express-validator');
const { authenticate, authorize } = require('../../middleware/auth');
const EventsController = require('../../controllers/events.controller');

router.get('/', authenticate, authorize(['Admin', 'Alumni']), EventsController.list);
router.post('/', authenticate, authorize(['Admin']), [
  body('title').isString().notEmpty(),
  body('description').optional().isString(),
  body('eventType').isString().notEmpty(),
  body('venue').isString().notEmpty(),
  body('date').isISO8601()
], EventsController.create);
router.put('/:id', authenticate, authorize(['Admin']), [
  param('id').isInt()
], EventsController.update);
router.delete('/:id', authenticate, authorize(['Admin']), [param('id').isInt()], EventsController.remove);

router.post('/:id/register', authenticate, authorize(['Alumni']), [param('id').isInt()], EventsController.register);
router.post('/:id/attendance', authenticate, authorize(['Admin']), [param('id').isInt(), body('alumniId').isInt(), body('status').isIn(['Present', 'Absent'])], EventsController.markAttendance);

module.exports = router;


