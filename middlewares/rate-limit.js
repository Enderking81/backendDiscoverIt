'use strict';
const rateLimit = require('express-rate-limit');
const { authRateLimit } = require('../config/env');

// frena la fuerza bruta en login y registro: pasado el límite responde 429 con el formato de error de la API
// con skipSuccessfulRequests solo cuentan los intentos fallidos (para el login: así no se bloquean entre sí varios usuarios detrás de la misma IP)
function createAuthLimiter({ limit = authRateLimit, windowMs = 15 * 60 * 1000, skipSuccessfulRequests = false } = {}) {
  return rateLimit({
    windowMs,
    limit,
    skipSuccessfulRequests,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ error: 'Demasiados intentos, probá de nuevo en unos minutos' })
  });
}

module.exports = { createAuthLimiter };
