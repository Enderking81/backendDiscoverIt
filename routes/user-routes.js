'use strict';
const express = require('express');
const validate = require('../middlewares/validate');
const { requireAuth } = require('../middlewares/auth-middleware');
const { updateMeRules } = require('../validators/user-validator');
const userController = require('../controllers/user-controller');

const router = express.Router();

// nivel usuario: cada uno gestiona solo su propia cuenta
router.use(requireAuth);

router.get('/me',    userController.getMe);
router.put('/me',    validate(updateMeRules), userController.updateMe);
router.delete('/me', userController.deleteMe);

module.exports = router;
