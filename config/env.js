'use strict';
require('dotenv').config({ quiet: true });

const nodeEnv = process.env.NODE_ENV || 'development';

// corta el arranque si falta una variable obligatoria, así el error aparece al iniciar y no en medio de un request
function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Falta la variable de entorno ${name} (ver .env.example)`);
  return value;
}

module.exports = {
  nodeEnv,
  port:         Number(process.env.PORT) || 3000,
  corsOrigin:   process.env.CORS_ORIGIN || 'http://localhost:4200',
  jwtSecret:    required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h'
};
