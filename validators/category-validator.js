'use strict';
const { body } = require('express-validator');

// en la creación el nombre es obligatorio; en la edición todo es opcional
const categoryRules = ({ partial }) => {
  const name = body('name');
  return [
    (partial ? name.optional() : name).trim().isLength({ min: 2, max: 50 }).withMessage('El nombre debe tener entre 2 y 50 caracteres'),
    body('description').optional({ values: 'null' }).trim().isLength({ max: 255 }).withMessage('La descripción admite hasta 255 caracteres')
  ];
};

module.exports = {
  createCategoryRules: categoryRules({ partial: false }),
  updateCategoryRules: categoryRules({ partial: true })
};
