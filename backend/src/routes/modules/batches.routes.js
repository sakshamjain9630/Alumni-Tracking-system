'use strict';

const router = require('express').Router();
const { body, param } = require('express-validator');
const { authenticate, authorize } = require('../../middleware/auth');
const BatchesController = require('../../controllers/batches.controller');

router.get('/', authenticate, authorize(['Admin']), BatchesController.list);
router.post('/', authenticate, authorize(['Admin']), [
  body('deptId').isInt(),
  body('startYear').isInt({ min: 1900 }),
  body('endYear').isInt({ min: 1900 })
], BatchesController.create);
router.put('/:id', authenticate, authorize(['Admin']), [
  param('id').isInt(),
  body('deptId').optional().isInt(),
  body('startYear').optional().isInt({ min: 1900 }),
  body('endYear').optional().isInt({ min: 1900 })
], BatchesController.update);
router.delete('/:id', authenticate, authorize(['Admin']), [param('id').isInt()], BatchesController.remove);

module.exports = router;


