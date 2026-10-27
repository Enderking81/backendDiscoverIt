const { api, sequelize, resetDatabase } = require('../helpers');

beforeAll(resetDatabase);
afterAll(() => sequelize.close());

describe('manejo de errores de la API', () => {
  it('una ruta inexistente responde 404 en JSON', async () => {
    const res = await api.get('/api/no-existe');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/no encontrada/);
  });

  it('un JSON mal formado responde 400 y no 500', async () => {
    const res = await api.post('/api/auth/login').set('Content-Type', 'application/json').send('{"email": ');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/JSON/);
  });

  it('la búsqueda no es vulnerable a inyección SQL', async () => {
    const res = await api.get("/api/places?search=' OR 1=1 --");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('la documentación de la API está publicada', async () => {
    const res = await api.get('/api-docs/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('swagger');
  });

  it('CORS solo autoriza al frontend configurado', async () => {
    const res = await api.get('/api/categories').set('Origin', 'http://localhost:4200');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:4200');
  });
});
