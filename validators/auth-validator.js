'use strict';
const { body } = require('express-validator');

const email = () => body('email').isString().withMessage('El email no es válido').bail().trim().toLowerCase().isEmail().withMessage('El email no es válido');

const registerRules = [
  body('nickname').isString().withMessage('El nombre de usuario debe ser texto').bail().trim().isLength({ min: 3, max: 30 }).withMessage('El nombre de usuario debe tener entre 3 y 30 caracteres'),
  email(),
  body('password').isString().isLength({ min: 6, max: 72 }).withMessage('La contraseña debe tener entre 6 y 72 caracteres')
];

const loginRules = [
  email(),
  body('password').isString().notEmpty().withMessage('La contraseña es obligatoria')
];

module.exports = { registerRules, loginRules };
