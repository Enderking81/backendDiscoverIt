'use strict';
require('dotenv').config({ quiet: true });

const nodeEnv = process.env.NODE_ENV || 'development';

// corta el arranque si falta una variable obligatoria, así el error aparece al iniciar y no en medio de un request
function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Falta la variable de entorno ${name} (ver .env.example)`);
  return value;
}

// en producción el secreto tiene que ser largo: uno corto se puede descubrir por fuerza bruta y permitiría falsificar tokens de admin
function strongSecret(secret) {
  if (nodeEnv === 'production' && secret.length < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 caracteres en producción');
  }
  return secret;
}

module.exports = {
  nodeEnv,
  port:         Number(process.env.PORT) || 3000,
  corsOrigin:   process.env.CORS_ORIGIN || 'http://localhost:4200',
  jwtSecret:    strongSecret(required('JWT_SECRET')),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  // intentos de login/registro por IP cada 15 minutos (flojo en desarrollo para no molestar a los tests e2e)
  authRateLimit: Number(process.env.AUTH_RATE_LIMIT) || (nodeEnv === 'production' ? 20 : 1000)
};
