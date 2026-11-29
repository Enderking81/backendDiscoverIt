const { api, auth, sequelize, resetDatabase, createAdmin, registerUser, createPlace } = require('../helpers');

let adminToken;
let userToken;

beforeAll(async () => {
  await resetDatabase();
  adminToken = await createAdmin();
  ({ token: userToken } = await registerUser());
});
afterAll(() => sequelize.close());

describe('CRUD de categorías', () => {
  let categoryId;

  it('el admin crea una categoría (201)', async () => {
    const res = await api.post('/api/categories').set(auth(adminToken)).send({ name: '  Museos  ', description: 'Arte' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: 'Museos', description: 'Arte' }); // el nombre llega recortado
    categoryId = res.body.id;
  });

  it('cualquiera puede listarlas ordenadas por nombre, sin token', async () => {
    await api.post('/api/categories').set(auth(adminToken)).send({ name: 'Bares' });
    const res = await api.get('/api/categories');
    expect(res.status).toBe(200);
    expect(res.body.map((c) => c.name)).toEqual(['Bares', 'Museos']);
  });

  it('obtiene una por id y responde 404 si no existe', async () => {
    expect((await api.get(`/api/categories/${categoryId}`)).body.name).toBe('Museos');
    expect((await api.get('/api/categories/9999')).status).toBe(404);
  });

  it('valida el id de la ruta (400)', async () => {
    expect((await api.get('/api/categories/abc')).status).toBe(400);
  });

  it('no permite nombres duplicados (409)', async () => {
    const res = await api.post('/api/categories').set(auth(adminToken)).send({ name: 'Museos' });
    expect(res.status).toBe(409);
  });

  it('tampoco permite el mismo nombre con otras mayúsculas (409)', async () => {
    const res = await api.post('/api/categories').set(auth(adminToken)).send({ name: 'museos' });
    expect(res.status).toBe(409);
  });

  it('edita solo los campos enviados', async () => {
    const res = await api.put(`/api/categories/${categoryId}`).set(auth(adminToken)).send({ description: 'Arte y cultura' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'Museos', description: 'Arte y cultura' });
  });

  it('no deja renombrar a un nombre que ya usa otra categoría (409)', async () => {
    const res = await api.put(`/api/categories/${categoryId}`).set(auth(adminToken)).send({ name: 'Bares' });
    expect(res.status).toBe(409);
  });

  it.each([
    ['sin token', undefined, 401],
    ['usuario común', 'user', 403]
  ])('crear, editar y borrar requieren admin: %s', async (_caso, who, status) => {
    const headers = who === 'user' ? auth(userToken) : {};
    expect((await api.post('/api/categories').set(headers).send({ name: 'X' })).status).toBe(status);
    expect((await api.put(`/api/categories/${categoryId}`).set(headers).send({ name: 'X' })).status).toBe(status);
    expect((await api.delete(`/api/categories/${categoryId}`).set(headers)).status).toBe(status);
  });

  it('no borra una categoría con lugares asociados (409) y sí una vacía (204)', async () => {
    await createPlace(adminToken, categoryId);
    const blocked = await api.delete(`/api/categories/${categoryId}`).set(auth(adminToken));
    expect(blocked.status).toBe(409);
    expect(blocked.body.error).toMatch(/1 lugar/);

    const empty = await api.post('/api/categories').set(auth(adminToken)).send({ name: 'Vacía' });
    expect((await api.delete(`/api/categories/${empty.body.id}`).set(auth(adminToken))).status).toBe(204);
    expect((await api.get(`/api/categories/${empty.body.id}`)).status).toBe(404);
  });
});
