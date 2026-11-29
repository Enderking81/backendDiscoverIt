const { UserCategory } = require('../../models');
const { api, auth, sequelize, resetDatabase, createAdmin, registerUser, createCategory } = require('../helpers');

let adminToken;
let museos;
let bares;
let parques;

const getMe = (token) => api.get('/api/users/me').set(auth(token));
const putMe = (token, body) => api.put('/api/users/me').set(auth(token)).send(body);
const names = (res) => res.body.Categories.map((c) => c.name);

beforeAll(async () => {
  await resetDatabase();
  adminToken = await createAdmin();
  museos = await createCategory(adminToken, 'Museos');
  bares = await createCategory(adminToken, 'Bares');
  parques = await createCategory(adminToken, 'Parques');
});
afterAll(() => sequelize.close());

describe('categorías preferidas (/api/users/me)', () => {
  it('un usuario nuevo no tiene preferencias', async () => {
    const { token } = await registerUser();
    expect((await getMe(token)).body.Categories).toEqual([]);
  });

  it('guarda las categorías elegidas y las devuelve ordenadas por nombre', async () => {
    const { token } = await registerUser();
    const res = await putMe(token, { categoryIds: [museos.id, bares.id] });
    expect(res.status).toBe(200);
    expect(names(await getMe(token))).toEqual(['Bares', 'Museos']);
  });

  it('solo expone id y nombre de cada categoría', async () => {
    const { token } = await registerUser();
    await putMe(token, { categoryIds: [museos.id] });
    const [category] = (await getMe(token)).body.Categories;
    expect(Object.keys(category).sort()).toEqual(['id', 'name']);
  });

  it('reemplaza el conjunto completo en cada guardado', async () => {
    const { token } = await registerUser();
    await putMe(token, { categoryIds: [museos.id, bares.id] });
    await putMe(token, { categoryIds: [parques.id] });
    expect(names(await getMe(token))).toEqual(['Parques']);
  });

  it('con una lista vacía borra todas las preferencias', async () => {
    const { token } = await registerUser();
    await putMe(token, { categoryIds: [museos.id] });
    await putMe(token, { categoryIds: [] });
    expect((await getMe(token)).body.Categories).toEqual([]);
  });

  it('si no se manda categoryIds, las preferencias no cambian', async () => {
    const { token } = await registerUser();
    await putMe(token, { categoryIds: [museos.id] });
    await putMe(token, { bio: 'Me gustan los museos' });
    expect(names(await getMe(token))).toEqual(['Museos']);
  });

  it('ignora ids repetidos', async () => {
    const { token } = await registerUser();
    const res = await putMe(token, { categoryIds: [museos.id, museos.id] });
    expect(res.status).toBe(200);
    expect(names(await getMe(token))).toEqual(['Museos']);
  });

  it('una categoría inexistente da 400 y no cambia nada (ni preferencias ni nickname)', async () => {
    const { token } = await registerUser('conservador');
    await putMe(token, { categoryIds: [museos.id] });

    const res = await putMe(token, { nickname: 'cambiado', categoryIds: [bares.id, 9999] });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Alguna categoría indicada no existe');

    const me = await getMe(token);
    expect(names(me)).toEqual(['Museos']);
    expect(me.body.nickname).toBe('conservador');
  });

  it.each([
    ['un texto en vez de una lista', 'museos'],
    ['ids que no son números enteros', [1.5]],
    ['ids menores a 1', [0]],
    ['ids fuera del rango de la base', [1e308]],
    ['ids de texto', ['abc']],
    ['más de 20 categorías', Array.from({ length: 21 }, (_, i) => i + 1)]
  ])('rechaza %s (400)', async (_label, categoryIds) => {
    const { token } = await registerUser();
    expect((await putMe(token, { categoryIds })).status).toBe(400);
  });

  it('cada usuario ve solo sus preferencias', async () => {
    const first = await registerUser();
    const second = await registerUser();
    await putMe(first.token, { categoryIds: [museos.id] });
    expect((await getMe(second.token)).body.Categories).toEqual([]);
  });

  it('se puede borrar una categoría que alguien eligió y desaparece de sus preferencias', async () => {
    const { token } = await registerUser();
    const temporal = await createCategory(adminToken, 'Temporal');
    await putMe(token, { categoryIds: [temporal.id, museos.id] });

    expect((await api.delete(`/api/categories/${temporal.id}`).set(auth(adminToken))).status).toBe(204);
    expect(names(await getMe(token))).toEqual(['Museos']);
  });

  it('al dar de baja al usuario no quedan preferencias huérfanas', async () => {
    const { token, user } = await registerUser();
    await putMe(token, { categoryIds: [museos.id] });
    await api.delete('/api/users/me').set(auth(token));

    expect(await UserCategory.count({ where: { userId: user.id } })).toBe(0);
  });
});
