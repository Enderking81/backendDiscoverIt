'use strict';
const { validationResult } = require('express-validator');

// recibe las reglas de express-validator y responde 400 con el detalle si alguna falla
const validate = (rules) => [
  ...rules,
  (req, res, next) => {
    const result = validationResult(req);
    if (result.isEmpty()) return next();

    res.status(400).json({
      error: 'Datos inválidos',
      details: result.array().map((e) => ({ field: e.path, message: e.msg }))
    });
  }
];

module.exports = validate;
