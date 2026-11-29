'use strict';
const { body } = require('express-validator');

// tope razonable de categorías que puede elegir un usuario
const MAX_PREFERRED_CATEGORIES = 20;
// mayor id que entra en una columna INTEGER de la base
const MAX_ID = 2147483647;

// todos los campos son opcionales: se actualiza solo lo que llega
const updateMeRules = [
  body('nickname').optional().isString().withMessage('El nombre de usuario debe ser texto').bail().trim().isLength({ min: 3, max: 30 }).withMessage('El nombre de usuario debe tener entre 3 y 30 caracteres'),
  body('bio').optional({ values: 'null' }).isString().isLength({ max: 500 }).withMessage('La biografía admite hasta 500 caracteres'),
  body('avatar').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('El avatar debe ser una URL válida'),
  body('location').optional({ values: 'null' }).isString().isLength({ max: 100 }).withMessage('La ubicación admite hasta 100 caracteres'),
  body('birthdate').optional({ values: 'falsy' }).isISO8601({ strict: true }).withMessage('La fecha de nacimiento debe tener formato AAAA-MM-DD'),
  body('categoryIds').optional().isArray({ max: MAX_PREFERRED_CATEGORIES })
    .withMessage(`Las categorías preferidas deben ser una lista de hasta ${MAX_PREFERRED_CATEGORIES} ids`)
    .bail()
    .custom((ids) => ids.every((id) => Number.isInteger(id) && id >= 1 && id <= MAX_ID))
    .withMessage('Cada categoría debe indicarse con un id numérico válido')
];

module.exports = { updateMeRules };
