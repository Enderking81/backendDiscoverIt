'use strict';
const express = require('express');
const validate = require('../middlewares/validate');
const { requireAuth, requireAdmin } = require('../middlewares/auth-middleware');
const { idParam } = require('../validators/common-validator');
const { createPlaceRules, updatePlaceRules, listPlacesRules } = require('../validators/place-validator');
const placeController = require('../controllers/place-controller');

const router = express.Router();

// lectura pública (un invitado puede explorar sin registrarse)
router.get('/',    validate(listPlacesRules), placeController.list);
router.get('/:id', validate([idParam()]), placeController.getById);

// alta, edición y baja solo para administradores
router.post('/',      requireAuth, requireAdmin, validate(createPlaceRules), placeController.create);
router.put('/:id',    requireAuth, requireAdmin, validate([idParam(), ...updatePlaceRules]), placeController.update);
router.delete('/:id', requireAuth, requireAdmin, validate([idParam()]), placeController.remove);

module.exports = router;
