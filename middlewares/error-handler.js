'use strict';
const { ValidationError, UniqueConstraintError, ForeignKeyConstraintError } = require('sequelize');
const HttpError = require('../utils/http-error');

// middleware global de errores: traduce cada tipo de error a un código HTTP y un JSON uniforme
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  // UniqueConstraintError hereda de ValidationError, por eso va primero
  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({ error: 'Ya existe un registro con esos datos' });
  }
  if (err instanceof ValidationError) {
    return res.status(400).json({ error: 'Datos inválidos', details: err.errors.map((e) => e.message) });
  }
  if (err instanceof ForeignKeyConstraintError) {
    return res.status(409).json({ error: 'El registro está relacionado con otros datos' });
  }
  // JSON mal formado en el body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }

  // error no esperado: se loguea completo pero al cliente no se le exponen detalles internos
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}

module.exports = errorHandler;
