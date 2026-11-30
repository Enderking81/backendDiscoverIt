const { api, auth, sequelize, resetDatabase } = require('../helpers');
const { User, UserCategory, UserLike, Recommendation, Place_Product } = require('../../models');
const categoriesSeeder = require('../../seeders/20260419000001-categories');
const placesSeeder = require('../../seeders/20260420000003-places-rosario');
const demoSeeder = require('../../seeders/20261130000001-demo-data');

const queryInterface = () => sequelize.getQueryInterface();

beforeAll(async () => {
  await resetDatabase();
  await categoriesSeeder.up(queryInterface());
  await placesSeeder.up(queryInterface());
  await demoSeeder.up(queryInterface());
});
afterAll(() => sequelize.close());

describe('seeder de datos de demostración', () => {
  it('crea los usuarios de prueba con su contraseña de demostración', async () => {
    const res = await api.post('/api/auth/login').send({ email: 'lucia@demo.com', password: demoSeeder.DEMO_PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ nickname: 'lucia', isAdmin: false });
  });

  it('cada usuario tiene perfil, categorías preferidas y recomendaciones', async () => {
    const { token } = (await api.post('/api/auth/login').send({ email: 'lucia@demo.com', password: demoSeeder.DEMO_PASSWORD })).body;
    const me = (await api.get('/api/users/me').set(auth(token))).body;
    expect(me.Profile.bio).toEqual(expect.any(String));
    expect(me.Categories.map((c) => c.name).sort()).toEqual(['Cafeterías', 'Museos', 'Parques']);
    expect(me.stats.recommendations).toBeGreaterThan(3);
  });

  it('las recomendaciones tienen puntajes válidos y el rating de los lugares está calculado', async () => {
    const recs = await Recommendation.findAll();
    expect(recs.length).toBeGreaterThan(30);
    expect(recs.every((r) => r.points >= 1 && r.points <= 5)).toBe(true);

    const rated = await Place_Product.findAll({ where: { id: recs.map((r) => r.idPlaceProduct) } });
    expect(rated.every((p) => p.average_rating >= 1 && p.average_rating <= 5)).toBe(true);
  });

  it('correrlo de nuevo no duplica usuarios ni recomendaciones', async () => {
    const before = { users: await User.count(), recs: await Recommendation.count(), likes: await UserLike.count() };
    await demoSeeder.up(queryInterface());
    expect({ users: await User.count(), recs: await Recommendation.count(), likes: await UserLike.count() }).toEqual(before);
  });

  it('el down borra los usuarios de demo con todo lo que tenían', async () => {
    await demoSeeder.down(queryInterface());
    expect(await User.count()).toBe(0);
    expect(await Recommendation.count()).toBe(0);
    expect(await UserCategory.count()).toBe(0);
    expect(await UserLike.count()).toBe(0);
    expect((await Place_Product.findAll()).every((p) => p.average_rating === null)).toBe(true);
  });
});
