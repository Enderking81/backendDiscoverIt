'use strict';
const express = require('express');
const validate = require('../middlewares/validate');
const { registerRules, loginRules } = require('../validators/auth-validator');
const authController = require('../controllers/auth-controller');

const router = express.Router();

// rutas públicas
router.post('/register', validate(registerRules), authController.register);
router.post('/login',    validate(loginRules),    authController.login);

module.exports = router;
