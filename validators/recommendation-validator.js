'use strict';
const { body } = require('express-validator');

const points = () => body('points').isInt({ min: 1, max: 5 }).withMessage('El puntaje debe ser un número entero entre 1 y 5').toInt();
const description = () => body('description').optional({ values: 'null' }).trim().isLength({ max: 1000 }).withMessage('La opinión admite hasta 1000 caracteres');

module.exports = {
  createRecommendationRules: [points(), description()],
  updateRecommendationRules: [points().optional(), description()]
};
