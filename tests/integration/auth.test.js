const jwt = require('jsonwebtoken');
const { api, auth, sequelize, resetDatabase, registerUser } = require('../helpers');

beforeAll(resetDatabase);
afterAll(() => sequelize.close());

describe('POST /api/auth/register', () => {
  it('crea el usuario y devuelve la sesión sin exponer la contraseña', async () => {
    const res = await api.post('/api/auth/register')
      .send({ nickname: 'mateo', email: 'Mateo@Test.com', password: 'secreta123' });

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: expect.any(Number), nickname: 'mateo', email: 'mateo@test.com', isAdmin: false });
    expect(JSON.stringify(res.body)).not.toContain('secreta123');
  });

  it('ignora un isAdmin enviado en el body (no se puede autoasignar el rol)', async () => {
    const res = await api.post('/api/auth/register')
      .send({ nickname: 'tramposo', email: 'tramposo@test.com', password: 'secreta123', isAdmin: true });

    expect(res.status).toBe(201);
    expect(res.body.user.isAdmin).toBe(false);
  });

  it('rechaza un email ya registrado sin importar mayúsculas (409)', async () => {
    const res = await api.post('/api/auth/register')
      .send({ nickname: 'otro', email: 'MATEO@test.com', password: 'secreta123' });
    expect(res.status).toBe(409);
  });

  it.each([
    ['nickname corto', { nickname: 'ab', email: 'a@test.com', password: 'secreta123' }, 'nickname'],
    ['email inválido', { nickname: 'valido', email: 'no-es-email', password: 'secreta123' }, 'email'],
    ['contraseña corta', { nickname: 'valido', email: 'b@test.com', password: '123' }, 'password'],
    ['body vacío', {}, 'nickname']
  ])('valida los datos: %s (400)', async (_caso, body, field) => {
    const res = await api.post('/api/auth/register').send(body);
    expect(res.status).toBe(400);
    expect(res.body.details.map((d) => d.field)).toContain(field);
  });
});

describe('POST /api/auth/login', () => {
  it('devuelve un token válido con el id y el rol del usuario', async () => {
    const res = await api.post('/api/auth/login').send({ email: 'mateo@test.com', password: 'secreta123' });

    expect(res.status).toBe(200);
    const payload = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(payload).toMatchObject({ id: res.body.user.id, isAdmin: false });
    expect(payload.exp).toBeGreaterThan(Date.now() / 1000);
  });

  it('responde lo mismo para contraseña incorrecta y email inexistente (no revela qué emails existen)', async () => {
    const wrongPassword = await api.post('/api/auth/login').send({ email: 'mateo@test.com', password: 'otra-clave' });
    const unknownEmail = await api.post('/api/auth/login').send({ email: 'nadie@test.com', password: 'secreta123' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });
});

describe('protección de rutas por token', () => {
  it('sin token responde 401', async () => {
    expect((await api.get('/api/users/me')).status).toBe(401);
  });

  it('con un token vencido responde 401', async () => {
    const expired = jwt.sign({ id: 1, isAdmin: false, exp: Math.floor(Date.now() / 1000) - 60 }, process.env.JWT_SECRET);
    const res = await api.get('/api/users/me').set(auth(expired));
    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/vencido|inválido/i);
  });

  it('un token falsificado con isAdmin=true no da acceso de admin', async () => {
    const forged = jwt.sign({ id: 1, isAdmin: true }, 'clave-adivinada');
    expect((await api.get('/api/admin/stats').set(auth(forged))).status).toBe(401);
  });

  it('un usuario común no accede a rutas de admin (403)', async () => {
    const { token } = await registerUser();
    expect((await api.get('/api/admin/stats').set(auth(token))).status).toBe(403);
  });
});

describe('campos con tipos inesperados (no pueden usarse para sondear usuarios)', () => {
  it('el registro rechaza un email enviado como lista (400)', async () => {
    const res = await api.post('/api/auth/register')
      .send({ nickname: 'sondeo', email: ['a@test.com', 'b@test.com'], password: 'secreta123' });
    expect(res.status).toBe(400);
  });

  it('el login rechaza un email enviado como lista (400)', async () => {
    const res = await api.post('/api/auth/login').send({ email: ['a@test.com'], password: 'secreta123' });
    expect(res.status).toBe(400);
  });

  it('el registro rechaza un nickname que no es texto (400)', async () => {
    const res = await api.post('/api/auth/register')
      .send({ nickname: { toString: 'x' }, email: 'tipo@test.com', password: 'secreta123' });
    expect(res.status).toBe(400);
  });
});

describe('tokens firmados con otro algoritmo', () => {
  it('rechaza un token HS512 aunque tenga el secreto correcto', async () => {
    const forged = jwt.sign({ id: 1, isAdmin: true }, process.env.JWT_SECRET, { algorithm: 'HS512' });
    expect((await api.get('/api/users/me').set(auth(forged))).status).toBe(401);
  });
});
