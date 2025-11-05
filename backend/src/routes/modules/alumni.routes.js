'use strict';

const router = require('express').Router();
const { body, param, query } = require('express-validator');
const { authenticate, authorize } = require('../../middleware/auth');
const AlumniController = require('../../controllers/alumni.controller');

router.get('/', authenticate, authorize(['Admin']), [
  query('q').optional().isString(),
  query('deptId').optional().isInt(),
  query('batchId').optional().isInt(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], AlumniController.list);

router.get('/me', authenticate, authorize(['Alumni', 'Admin']), AlumniController.me);
router.put('/me', authenticate, authorize(['Alumni']), [
  body('phone').optional().isString(),
  body('linkedIn').optional().isString(),
  body('jobTitle').optional().isString(),
  body('organization').optional().isString(),
  body('location').optional().isString()
], AlumniController.updateMe);

router.patch('/:id/approve', authenticate, authorize(['Admin']), [param('id').isInt()], AlumniController.approve);
router.patch('/:id/verify', authenticate, authorize(['Admin']), [param('id').isInt()], AlumniController.verify);

module.exports = router;


