'use strict';
const jwt = require('jsonwebtoken');
const { User, Profile, sequelize } = require('../models');
const HttpError = require('../utils/http-error');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

// datos del usuario que viajan al front (nunca el hash de la contraseña)
function toPublicUser(user) {
  return { id: user.id, nickname: user.nickname, email: user.email, isAdmin: user.isAdmin };
}

function buildSession(user) {
  const token = jwt.sign({ id: user.id, isAdmin: user.isAdmin }, jwtSecret, { expiresIn: jwtExpiresIn, algorithm: 'HS256' });
  return { token, user: toPublicUser(user) };
}

async function register({ nickname, email, password }) {
  const existing = await User.findOne({ where: { email } });
  if (existing) throw new HttpError(409, 'El email ya está registrado');

  // usuario y perfil se crean juntos: si falla uno no queda ninguno a medias
  const user = await sequelize.transaction(async (transaction) => {
    const created = await User.create({ nickname, email, password }, { transaction });
    await Profile.create({ userId: created.id }, { transaction });
    return created;
  });

  return buildSession(user);
}

async function login({ email, password }) {
  const user = await User.scope('withPassword').findOne({ where: { email } });
  // mismo mensaje para email inexistente o contraseña incorrecta: no revela qué emails existen
  if (!user || !(await user.validPassword(password))) {
    throw new HttpError(401, 'Credenciales inválidas');
  }
  return buildSession(user);
}

module.exports = { register, login, toPublicUser };
