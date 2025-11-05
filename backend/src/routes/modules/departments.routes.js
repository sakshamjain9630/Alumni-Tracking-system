'use strict';

const router = require('express').Router();
const { body, param } = require('express-validator');
const { authenticate, authorize } = require('../../middleware/auth');
const DepartmentsController = require('../../controllers/departments.controller');

router.get('/', authenticate, authorize(['Admin']), DepartmentsController.list);
router.post('/', authenticate, authorize(['Admin']), [body('deptName').isString().notEmpty(), body('headName').optional().isString()], DepartmentsController.create);
router.put('/:id', authenticate, authorize(['Admin']), [param('id').isInt(), body('deptName').optional().isString(), body('headName').optional().isString()], DepartmentsController.update);
router.delete('/:id', authenticate, authorize(['Admin']), [param('id').isInt()], DepartmentsController.remove);

module.exports = router;


