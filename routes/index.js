'use strict';
const express = require('express');

// punto de entrada de la API: todo cuelga de /api (ver app.js)
const router = express.Router();

router.use('/auth',       require('./auth-routes'));
router.use('/users',      require('./user-routes'));
router.use('/categories', require('./category-routes'));
router.use('/places',     require('./place-routes'));
router.use('/',           require('./recommendation-routes'));
router.use('/favorites',  require('./favorite-routes'));
router.use('/admin',      require('./admin-routes'));

module.exports = router;
