'use strict';

// Express 4 no captura errores de funciones async: este wrapper los manda al error-handler
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
