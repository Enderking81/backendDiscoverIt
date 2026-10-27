'use strict';
const { body } = require('express-validator');

// todos los campos son opcionales: se actualiza solo lo que llega
const updateMeRules = [
  body('nickname').optional().trim().isLength({ min: 3, max: 30 }).withMessage('El nombre de usuario debe tener entre 3 y 30 caracteres'),
  body('bio').optional({ values: 'null' }).isString().isLength({ max: 500 }).withMessage('La biografía admite hasta 500 caracteres'),
  body('avatar').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('El avatar debe ser una URL válida'),
  body('location').optional({ values: 'null' }).isString().isLength({ max: 100 }).withMessage('La ubicación admite hasta 100 caracteres'),
  body('birthdate').optional({ values: 'falsy' }).isISO8601({ strict: true }).withMessage('La fecha de nacimiento debe tener formato AAAA-MM-DD')
];

module.exports = { updateMeRules };
