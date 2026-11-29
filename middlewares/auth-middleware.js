'use strict';
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');

// exige un token JWT válido en el header "Authorization: Bearer <token>"
function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Token requerido' });
  }

  try {
    const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
    req.user = { id: payload.id, isAdmin: Boolean(payload.isAdmin) };
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido o vencido' });
  }
}

// nivel de acceso de administrador: se usa siempre después de requireAuth
function requireAdmin(req, res, next) {
  if (!req.user?.isAdmin) {
    return res.status(403).json({ error: 'Acceso restringido a administradores' });
  }
  next();
}

module.exports = { requireAuth, requireAdmin };
