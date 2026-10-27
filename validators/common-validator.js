'use strict';
const { param } = require('express-validator');

// valida y convierte a número un parámetro de ruta que es un id
const idParam = (name = 'id') => param(name).isInt({ min: 1 }).withMessage('El id debe ser un número entero positivo').toInt();

module.exports = { idParam };
