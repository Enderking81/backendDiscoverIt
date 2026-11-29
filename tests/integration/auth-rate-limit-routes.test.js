// el límite se lee de la configuración al cargar la app: se fija en 2 antes de requerirla
process.env.AUTH_RATE_LIMIT = '2';
const request = require('supertest');
const app = require('../../app');
const { sequelize } = require('../../models');

afterAll(() => sequelize.close());

describe('límite de intentos en las rutas reales de auth', () => {
  // body inválido a propósito: responde 400 sin tocar la base, pero cada intento cuenta
  it('el registro se bloquea con 429 pasado el límite', async () => {
    const send = () => request(app).post('/api/auth/register').send({});
    expect((await send()).status).toBe(400);
    expect((await send()).status).toBe(400);
    expect((await send()).status).toBe(429);
  });

  it('el login se bloquea con 429 pasado el límite de intentos fallidos', async () => {
    const send = () => request(app).post('/api/auth/login').send({});
    expect((await send()).status).toBe(400);
    expect((await send()).status).toBe(400);
    expect((await send()).status).toBe(429);
  });

  it('no expone la cabecera que delata el framework', async () => {
    const res = await request(app).get('/api/categories');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
