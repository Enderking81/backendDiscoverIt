'use strict';
const express = require('express');
const validate = require('../middlewares/validate');
const { requireAuth } = require('../middlewares/auth-middleware');
const { idParam } = require('../validators/common-validator');
const favoriteController = require('../controllers/favorite-controller');

const router = express.Router();

// los favoritos son personales: todas las rutas requieren sesión
router.use(requireAuth);

router.get('/',            favoriteController.list);
router.post('/:placeId',   validate([idParam('placeId')]), favoriteController.add);
router.delete('/:placeId', validate([idParam('placeId')]), favoriteController.remove);

module.exports = router;
