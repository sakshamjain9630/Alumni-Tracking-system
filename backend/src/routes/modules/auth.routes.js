'use strict';

const router = require('express').Router();
const { body } = require('express-validator');
const AuthController = require('../../controllers/auth.controller');

router.post(
  '/admin/seed',
  [body('name').isString().notEmpty(), body('email').isEmail(), body('password').isLength({ min: 8 })],
  AuthController.seedAdmin
);

router.post('/login', [body('email').isEmail(), body('password').isString().notEmpty()], AuthController.login);

router.post(
  '/alumni/register',
  [
    body('fullName').isString().notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 8 }),
    body('deptId').isInt(),
    body('batchId').isInt()
  ],
  AuthController.registerAlumni
);

module.exports = router;


