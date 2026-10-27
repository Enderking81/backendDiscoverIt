// test de integración: recorre la API real (rutas + validación + services + ORM) contra SQLite en memoria
const request = require('supertest');
const app = require('../../app');
const { sequelize, User } = require('../../models');

const api = request(app);
const auth = (token) => ({ Authorization: `Bearer ${token}` });

let adminToken;
let userToken;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  // el admin no se puede registrar por la API: se crea directo en la base como hace el seeder
  await User.create({ nickname: 'admin', email: 'admin@test.com', password: 'admin123', isAdmin: true });
  const adminLogin = await api.post('/api/auth/login').send({ email: 'admin@test.com', password: 'admin123' });
  adminToken = adminLogin.body.token;

  const register = await api.post('/api/auth/register')
    .send({ nickname: 'mateo', email: 'mateo@test.com', password: 'secreta123' });
  userToken = register.body.token;
});

afterAll(() => sequelize.close());

describe('CUU: el admin publica un lugar y un usuario lo recomienda', () => {
  let categoryId;
  let placeId;

  it('un usuario común no puede crear lugares (403)', async () => {
    const res = await api.post('/api/places').set(auth(userToken)).send({ name: 'Bar X', categoryId: 1 });
    expect(res.status).toBe(403);
  });

  it('el admin crea una categoría y un lugar', async () => {
    const category = await api.post('/api/categories').set(auth(adminToken)).send({ name: 'Museos' });
    expect(category.status).toBe(201);
    categoryId = category.body.id;

    const place = await api.post('/api/places').set(auth(adminToken))
      .send({ name: 'Museo Castagnino', categoryId, location: 'Av. Pellegrini 2202' });
    expect(place.status).toBe(201);
    expect(place.body.average_rating).toBeNull();
    placeId = place.body.id;
  });

  it('rechaza una recomendación con puntaje fuera de rango (400)', async () => {
    const res = await api.post(`/api/places/${placeId}/recommendations`).set(auth(userToken)).send({ points: 9 });
    expect(res.status).toBe(400);
    expect(res.body.details[0].field).toBe('points');
  });

  it('el usuario recomienda el lugar y se actualiza el rating', async () => {
    const res = await api.post(`/api/places/${placeId}/recommendations`).set(auth(userToken))
      .send({ points: 4, description: 'Muy buena colección' });
    expect(res.status).toBe(201);

    const detail = await api.get(`/api/places/${placeId}`);
    expect(detail.body.average_rating).toBe(4);
    expect(detail.body.Recommendations).toHaveLength(1);
    expect(detail.body.Recommendations[0].User.nickname).toBe('mateo');
  });

  it('no permite recomendar dos veces el mismo lugar (409)', async () => {
    const res = await api.post(`/api/places/${placeId}/recommendations`).set(auth(userToken)).send({ points: 5 });
    expect(res.status).toBe(409);
  });

  it('el listado filtra por categoría y por texto', async () => {
    const byCategory = await api.get(`/api/places?categoryId=${categoryId}`);
    expect(byCategory.body.map((p) => p.id)).toEqual([placeId]);

    const bySearch = await api.get('/api/places?search=inexistente');
    expect(bySearch.body).toEqual([]);
  });

  it('no deja borrar una categoría que tiene lugares (409)', async () => {
    const res = await api.delete(`/api/categories/${categoryId}`).set(auth(adminToken));
    expect(res.status).toBe(409);
  });

  it('el usuario agrega el lugar a favoritos y lo ve en su perfil', async () => {
    const add = await api.post(`/api/favorites/${placeId}`).set(auth(userToken));
    expect(add.status).toBe(201);

    const me = await api.get('/api/users/me').set(auth(userToken));
    expect(me.body.stats).toEqual({ recommendations: 1, favorites: 1 });
    expect(me.body).not.toHaveProperty('password');
  });
});
