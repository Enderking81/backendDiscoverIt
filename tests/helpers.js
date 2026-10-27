// utilidades compartidas por los tests de integración
const request = require('supertest');
const app = require('../app');
const { sequelize, User } = require('../models');

const api = request(app);
const auth = (token) => ({ Authorization: `Bearer ${token}` });

// base de datos limpia en memoria para cada archivo de tests
async function resetDatabase() {
  await sequelize.sync({ force: true });
}

// el admin no se puede registrar por la API: se crea directo en la base como hace el seeder
async function createAdmin() {
  await User.create({ nickname: 'admin', email: 'admin@test.com', password: 'admin123', isAdmin: true });
  const res = await api.post('/api/auth/login').send({ email: 'admin@test.com', password: 'admin123' });
  return res.body.token;
}

let userCounter = 0;
async function registerUser(nickname = `usuario${++userCounter}`) {
  const res = await api.post('/api/auth/register')
    .send({ nickname, email: `${nickname}@test.com`, password: 'secreta123' });
  return { token: res.body.token, user: res.body.user };
}

async function createCategory(adminToken, name = `Categoría ${++userCounter}`) {
  const res = await api.post('/api/categories').set(auth(adminToken)).send({ name });
  return res.body;
}

async function createPlace(adminToken, categoryId, data = {}) {
  const res = await api.post('/api/places').set(auth(adminToken))
    .send({ name: `Lugar ${++userCounter}`, categoryId, ...data });
  return res.body;
}

module.exports = { api, auth, sequelize, resetDatabase, createAdmin, registerUser, createCategory, createPlace };
