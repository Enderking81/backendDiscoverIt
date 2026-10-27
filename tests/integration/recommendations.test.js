const { api, auth, sequelize, resetDatabase, createAdmin, registerUser, createCategory, createPlace } = require('../helpers');

let adminToken;
let ana;
let beto;
let placeId;

const rating = async () => (await api.get(`/api/places/${placeId}`)).body.average_rating;

beforeAll(async () => {
  await resetDatabase();
  adminToken = await createAdmin();
  ana = await registerUser('ana');
  beto = await registerUser('beto');
  const category = await createCategory(adminToken);
  placeId = (await createPlace(adminToken, category.id)).id;
});
afterAll(() => sequelize.close());

describe('recomendaciones y rating promedio', () => {
  let anaRecommendationId;

  it('un invitado no puede recomendar (401)', async () => {
    expect((await api.post(`/api/places/${placeId}/recommendations`).send({ points: 5 })).status).toBe(401);
  });

  it('recomendar un lugar inexistente responde 404', async () => {
    const res = await api.post('/api/places/9999/recommendations').set(auth(ana.token)).send({ points: 5 });
    expect(res.status).toBe(404);
  });

  it.each([0, 6, 3.5, 'cinco'])('rechaza el puntaje %p (400)', async (points) => {
    const res = await api.post(`/api/places/${placeId}/recommendations`).set(auth(ana.token)).send({ points });
    expect(res.status).toBe(400);
  });

  it('el autor sale del token, no del body', async () => {
    const res = await api.post(`/api/places/${placeId}/recommendations`).set(auth(ana.token))
      .send({ points: 5, description: 'Excelente', idUser: beto.user.id });
    expect(res.status).toBe(201);
    expect(res.body.idUser).toBe(ana.user.id);
    anaRecommendationId = res.body.id;
  });

  it('recalcula el promedio con cada recomendación nueva', async () => {
    expect(await rating()).toBe(5);
    await api.post(`/api/places/${placeId}/recommendations`).set(auth(beto.token)).send({ points: 2 });
    expect(await rating()).toBe(3.5);
  });

  it('no permite recomendar dos veces el mismo lugar (409)', async () => {
    const res = await api.post(`/api/places/${placeId}/recommendations`).set(auth(ana.token)).send({ points: 1 });
    expect(res.status).toBe(409);
  });

  it('lista las recomendaciones del lugar con el nickname del autor', async () => {
    const res = await api.get(`/api/places/${placeId}/recommendations`);
    expect(res.status).toBe(200);
    expect(res.body.map((r) => r.User.nickname).sort()).toEqual(['ana', 'beto']);
  });

  it('el autor edita su recomendación y el promedio se actualiza', async () => {
    const res = await api.put(`/api/recommendations/${anaRecommendationId}`).set(auth(ana.token)).send({ points: 4 });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ points: 4, description: 'Excelente' }); // la descripción no se pierde
    expect(await rating()).toBe(3);
  });

  it('otro usuario no puede editar ni borrar una recomendación ajena (403)', async () => {
    expect((await api.put(`/api/recommendations/${anaRecommendationId}`).set(auth(beto.token)).send({ points: 1 })).status).toBe(403);
    expect((await api.delete(`/api/recommendations/${anaRecommendationId}`).set(auth(beto.token))).status).toBe(403);
  });

  it('el admin puede borrar cualquier recomendación (moderación)', async () => {
    const res = await api.delete(`/api/recommendations/${anaRecommendationId}`).set(auth(adminToken));
    expect(res.status).toBe(204);
    expect(await rating()).toBe(2);
  });

  it('al borrar la última recomendación el lugar vuelve a no tener rating', async () => {
    const [last] = (await api.get(`/api/places/${placeId}/recommendations`)).body;
    await api.delete(`/api/recommendations/${last.id}`).set(auth(beto.token));
    expect(await rating()).toBeNull();
  });

  it('editar o borrar una recomendación inexistente responde 404', async () => {
    expect((await api.put('/api/recommendations/9999').set(auth(ana.token)).send({ points: 3 })).status).toBe(404);
    expect((await api.delete('/api/recommendations/9999').set(auth(ana.token))).status).toBe(404);
  });
});
