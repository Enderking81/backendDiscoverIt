'use strict';
const { body, query } = require('express-validator');

// en la creación nombre y categoría son obligatorios; en la edición todo es opcional
const placeRules = ({ partial }) => {
  const required = (chain) => (partial ? chain.optional() : chain);
  return [
    required(body('name')).trim().isLength({ min: 2, max: 120 }).withMessage('El nombre debe tener entre 2 y 120 caracteres'),
    required(body('categoryId')).isInt({ min: 1 }).withMessage('La categoría es obligatoria').toInt(),
    body('description').optional({ values: 'null' }).trim().isLength({ max: 255 }).withMessage('La descripción admite hasta 255 caracteres'),
    body('location').optional({ values: 'null' }).trim().isLength({ max: 255 }).withMessage('La dirección admite hasta 255 caracteres'),
    body('image').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('La imagen debe ser una URL válida'),
    body('latitude').optional({ values: 'null' }).isFloat({ min: -90, max: 90 }).withMessage('La latitud debe estar entre -90 y 90').toFloat(),
    body('longitude').optional({ values: 'null' }).isFloat({ min: -180, max: 180 }).withMessage('La longitud debe estar entre -180 y 180').toFloat()
  ];
};

const listPlacesRules = [
  query('categoryId').optional().isInt({ min: 1 }).withMessage('categoryId debe ser un número entero positivo').toInt(),
  query('search').optional().trim().isLength({ max: 100 }).withMessage('La búsqueda admite hasta 100 caracteres')
];

module.exports = {
  createPlaceRules: placeRules({ partial: false }),
  updatePlaceRules: placeRules({ partial: true }),
  listPlacesRules
};
