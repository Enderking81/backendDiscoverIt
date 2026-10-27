'use strict';
const express = require('express');
const { requireAuth, requireAdmin } = require('../middlewares/auth-middleware');
const adminController = require('../controllers/admin-controller');

const router = express.Router();

// todo el panel de administración exige token + rol admin
router.use(requireAuth, requireAdmin);

router.get('/stats', adminController.getStats);

module.exports = router;
