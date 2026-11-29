const express = require('express');
const request = require('supertest');
const { createAuthLimiter } = require('../../middlewares/rate-limit');

// app mínima con un límite bajo para poder comprobarlo sin hacer cientos de requests
function buildApp(limit, options = {}) {
  const app = express();
  app.post('/login', createAuthLimiter({ limit, ...options }), (req, res) => res.status(req.query.fail ? 401 : 200).json({ ok: true }));
  return app;
}

describe('límite de intentos en login y registro', () => {
  it('deja pasar hasta el límite y después responde 429 en JSON', async () => {
    const app = buildApp(2);
    expect((await request(app).post('/login')).status).toBe(200);
    expect((await request(app).post('/login')).status).toBe(200);

    const blocked = await request(app).post('/login');
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({ error: 'Demasiados intentos, probá de nuevo en unos minutos' });
  });

  it('con skipSuccessfulRequests los logins exitosos no cuentan, solo los fallidos', async () => {
    const app = buildApp(2, { skipSuccessfulRequests: true });
    for (let i = 0; i < 5; i++) expect((await request(app).post('/login')).status).toBe(200);

    expect((await request(app).post('/login?fail=1')).status).toBe(401);
    expect((await request(app).post('/login?fail=1')).status).toBe(401);
    expect((await request(app).post('/login?fail=1')).status).toBe(429);
  });
});
