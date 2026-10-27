const { api, auth, sequelize, resetDatabase, createAdmin, registerUser, createCategory, createPlace } = require('../helpers');

let adminToken;
let placeA;
let placeB;

beforeAll(async () => {
  await resetDatabase();
  adminToken = await createAdmin();
  const category = await createCategory(adminToken);
  placeA = await createPlace(adminToken, category.id);
  placeB = await createPlace(adminToken, category.id);
});
afterAll(() => sequelize.close());

describe('favoritos', () => {
  let token;
  beforeAll(async () => ({ token } = await registerUser()));

  it('agrega lugares y los lista con su categoría', async () => {
    expect((await api.post(`/api/favorites/${placeA.id}`).set(auth(token))).status).toBe(201);
    expect((await api.post(`/api/favorites/${placeB.id}`).set(auth(token))).status).toBe(201);

    const res = await api.get('/api/favorites').set(auth(token));
    expect(res.body.map((p) => p.id).sort()).toEqual([placeA.id, placeB.id].sort());
    expect(res.body[0].Category).toHaveProperty('name');
  });

  it('no duplica un favorito (409)', async () => {
    expect((await api.post(`/api/favorites/${placeA.id}`).set(auth(token))).status).toBe(409);
  });

  it('no agrega un lugar inexistente (404)', async () => {
    expect((await api.post('/api/favorites/9999').set(auth(token))).status).toBe(404);
  });

  it('quita un favorito y responde 404 si no estaba', async () => {
    expect((await api.delete(`/api/favorites/${placeB.id}`).set(auth(token))).status).toBe(204);
    expect((await api.delete(`/api/favorites/${placeB.id}`).set(auth(token))).status).toBe(404);
  });

  it('los favoritos son de cada usuario', async () => {
    const other = await registerUser();
    expect((await api.get('/api/favorites').set(auth(other.token))).body).toEqual([]);
  });

  it('requieren sesión (401)', async () => {
    expect((await api.get('/api/favorites')).status).toBe(401);
  });

  it('al borrar un lugar desaparece de los favoritos', async () => {
    await api.delete(`/api/places/${placeA.id}`).set(auth(adminToken));
    expect((await api.get('/api/favorites').set(auth(token))).body).toEqual([]);
  });
});

describe('cuenta y perfil (/api/users/me)', () => {
  let user;
  let token;
  beforeAll(async () => ({ user, token } = await registerUser('perfil')));

  it('devuelve el perfil vacío recién creado y las estadísticas en cero', async () => {
    const res = await api.get('/api/users/me').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: user.id, nickname: 'perfil', stats: { recommendations: 0, favorites: 0 } });
    expect(res.body.Profile).toEqual({ bio: null, avatar: null, location: null, birthdate: null });
    expect(res.body).not.toHaveProperty('password');
  });

  it('edita nickname y datos del perfil en un solo request', async () => {
    const res = await api.put('/api/users/me').set(auth(token))
      .send({ nickname: 'perfil2', bio: 'Me gusta el río', location: 'Rosario', birthdate: '2000-05-20' });
    expect(res.status).toBe(200);
    expect(res.body.user.nickname).toBe('perfil2');

    const me = await api.get('/api/users/me').set(auth(token));
    expect(me.body.Profile).toMatchObject({ bio: 'Me gusta el río', location: 'Rosario', birthdate: '2000-05-20' });
  });

  it('permite vaciar un campo mandando null', async () => {
    await api.put('/api/users/me').set(auth(token)).send({ bio: null });
    expect((await api.get('/api/users/me').set(auth(token))).body.Profile.bio).toBeNull();
  });

  it.each([
    ['nickname corto', { nickname: 'a' }],
    ['fecha inválida', { birthdate: '20/05/2000' }],
    ['avatar que no es URL', { avatar: 'foto' }]
  ])('valida los datos: %s (400)', async (_caso, body) => {
    expect((await api.put('/api/users/me').set(auth(token)).send(body)).status).toBe(400);
  });

  it('la baja borra la cuenta, sus recomendaciones y recalcula el rating del lugar', async () => {
    await api.post(`/api/places/${placeB.id}/recommendations`).set(auth(token)).send({ points: 5 });
    const other = await registerUser();
    await api.post(`/api/places/${placeB.id}/recommendations`).set(auth(other.token)).send({ points: 1 });
    expect((await api.get(`/api/places/${placeB.id}`)).body.average_rating).toBe(3);

    expect((await api.delete('/api/users/me').set(auth(token))).status).toBe(204);

    expect((await api.get(`/api/places/${placeB.id}`)).body.average_rating).toBe(1);
    // el token sigue firmado pero el usuario ya no existe
    expect((await api.get('/api/users/me').set(auth(token))).status).toBe(404);
    expect((await api.post('/api/auth/login').send({ email: 'perfil@test.com', password: 'secreta123' })).status).toBe(401);
  });
});

describe('estadísticas del admin', () => {
  it('cuenta usuarios, lugares, categorías y recomendaciones', async () => {
    const res = await api.get('/api/admin/stats').set(auth(adminToken));
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      users: expect.any(Number), places: 1, categories: 1, recommendations: 1
    });
  });
});
