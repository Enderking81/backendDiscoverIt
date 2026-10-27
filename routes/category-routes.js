'use strict';
const express = require('express');
const validate = require('../middlewares/validate');
const { requireAuth, requireAdmin } = require('../middlewares/auth-middleware');
const { idParam } = require('../validators/common-validator');
const { createCategoryRules, updateCategoryRules } = require('../validators/category-validator');
const categoryController = require('../controllers/category-controller');

const router = express.Router();

// lectura pública
router.get('/',    categoryController.list);
router.get('/:id', validate([idParam()]), categoryController.getById);

// escritura solo para administradores
router.post('/',      requireAuth, requireAdmin, validate(createCategoryRules), categoryController.create);
router.put('/:id',    requireAuth, requireAdmin, validate([idParam(), ...updateCategoryRules]), categoryController.update);
router.delete('/:id', requireAuth, requireAdmin, validate([idParam()]), categoryController.remove);

module.exports = router;
