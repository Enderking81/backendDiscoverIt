const { api, auth, sequelize, resetDatabase, createAdmin, registerUser, createCategory } = require('../helpers');

let adminToken;
let userToken;
let museums;
let bars;

beforeAll(async () => {
  await resetDatabase();
  adminToken = await createAdmin();
  ({ token: userToken } = await registerUser());
  museums = await createCategory(adminToken, 'Museos');
  bars = await createCategory(adminToken, 'Bares');
});
afterAll(() => sequelize.close());

describe('CRUD de lugares', () => {
  let placeId;

  it('el admin crea un lugar y recibe el lugar completo con su categoría', async () => {
    const res = await api.post('/api/places').set(auth(adminToken)).send({
      name: 'Museo Castagnino', categoryId: museums.id, location: 'Av. Pellegrini 2202',
      latitude: -32.95, longitude: -60.65, image: 'https://example.com/foto.jpg'
    });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: 'Museo Castagnino', average_rating: null, Category: { name: 'Museos' } });
    expect(res.body.Recommendations).toEqual([]);
    placeId = res.body.id;
  });

  it.each([
    ['sin nombre', { categoryId: 1 }, 'name'],
    ['sin categoría', { name: 'Lugar' }, 'categoryId'],
    ['latitud fuera de rango', { name: 'Lugar', categoryId: 1, latitude: 120 }, 'latitude'],
    ['longitud fuera de rango', { name: 'Lugar', categoryId: 1, longitude: -200 }, 'longitude'],
    ['imagen que no es URL', { name: 'Lugar', categoryId: 1, image: 'foto.jpg' }, 'image']
  ])('valida los datos: %s (400)', async (_caso, body, field) => {
    const res = await api.post('/api/places').set(auth(adminToken)).send(body);
    expect(res.status).toBe(400);
    expect(res.body.details.map((d) => d.field)).toContain(field);
  });

  it('rechaza una categoría inexistente (400)', async () => {
    const res = await api.post('/api/places').set(auth(adminToken)).send({ name: 'Lugar', categoryId: 9999 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/categoría/i);
  });

  it('un usuario común no puede crear, editar ni borrar (403)', async () => {
    expect((await api.post('/api/places').set(auth(userToken)).send({ name: 'X', categoryId: museums.id })).status).toBe(403);
    expect((await api.put(`/api/places/${placeId}`).set(auth(userToken)).send({ name: 'X' })).status).toBe(403);
    expect((await api.delete(`/api/places/${placeId}`).set(auth(userToken))).status).toBe(403);
  });

  it('edita solo lo enviado y permite cambiar de categoría', async () => {
    const res = await api.put(`/api/places/${placeId}`).set(auth(adminToken)).send({ categoryId: bars.id });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'Museo Castagnino', location: 'Av. Pellegrini 2202', Category: { name: 'Bares' } });
  });

  it('responde 404 al editar o borrar un lugar inexistente', async () => {
    expect((await api.put('/api/places/9999').set(auth(adminToken)).send({ name: 'Otro nombre' })).status).toBe(404);
    expect((await api.delete('/api/places/9999').set(auth(adminToken))).status).toBe(404);
  });
});

describe('listado con filtros', () => {
  beforeAll(async () => {
    await api.post('/api/places').set(auth(adminToken)).send({ name: 'Museo de la Ciudad', categoryId: museums.id, location: 'Oroño 2300' });
    await api.post('/api/places').set(auth(adminToken)).send({ name: 'Bar El Cairo', categoryId: bars.id, location: 'Santa Fe 1102' });
  });

  it('sin filtros devuelve todos, públicamente', async () => {
    const res = await api.get('/api/places');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });

  it('filtra por categoría', async () => {
    const res = await api.get(`/api/places?categoryId=${museums.id}`);
    expect(res.body.map((p) => p.name)).toEqual(['Museo de la Ciudad']);
  });

  it('busca por nombre o por dirección, sin distinguir mayúsculas', async () => {
    expect((await api.get('/api/places?search=cairo')).body.map((p) => p.name)).toEqual(['Bar El Cairo']);
    expect((await api.get('/api/places?search=oroño')).body.map((p) => p.name)).toEqual(['Museo de la Ciudad']);
  });

  it('combina categoría y búsqueda', async () => {
    const res = await api.get(`/api/places?categoryId=${bars.id}&search=museo`);
    expect(res.body.map((p) => p.name)).toEqual(['Museo Castagnino']);
  });

  it('un filtro inválido responde 400', async () => {
    expect((await api.get('/api/places?categoryId=abc')).status).toBe(400);
  });

  it('el detalle de un lugar inexistente responde 404', async () => {
    expect((await api.get('/api/places/9999')).status).toBe(404);
  });
});

describe('orden y búsqueda del listado', () => {
  let sinRating;
  let conRating;

  beforeAll(async () => {
    sinRating = (await api.post('/api/places').set(auth(adminToken)).send({ name: 'Zeta sin votos', categoryId: bars.id })).body;
    conRating = (await api.post('/api/places').set(auth(adminToken)).send({ name: 'Alfa con votos', categoryId: bars.id })).body;
    await api.post(`/api/places/${conRating.id}/recommendations`).set(auth(userToken)).send({ points: 5 });
  });

  it('los lugares sin recomendaciones quedan después de los que tienen rating', async () => {
    const ids = (await api.get(`/api/places?categoryId=${bars.id}`)).body.map((p) => p.id);
    expect(ids.indexOf(conRating.id)).toBeLessThan(ids.indexOf(sinRating.id));
  });

  it('la búsqueda no distingue mayúsculas de minúsculas', async () => {
    const res = await api.get('/api/places?search=ZETA SIN');
    expect(res.body.map((p) => p.id)).toContain(sinRating.id);
  });
});
