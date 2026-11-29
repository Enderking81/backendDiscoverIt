'use strict';
const express = require('express');
const validate = require('../middlewares/validate');
const { registerRules, loginRules } = require('../validators/auth-validator');
const { createAuthLimiter } = require('../middlewares/rate-limit');
const authController = require('../controllers/auth-controller');

const router = express.Router();

// rutas públicas
const registerLimiter = createAuthLimiter();
const loginLimiter = createAuthLimiter({ skipSuccessfulRequests: true });

router.post('/register', registerLimiter, validate(registerRules), authController.register);
router.post('/login',    loginLimiter, validate(loginRules),    authController.login);

module.exports = router;
