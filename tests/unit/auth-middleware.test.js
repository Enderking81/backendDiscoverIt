const jwt = require('jsonwebtoken');
const { requireAuth, requireAdmin } = require('../../middlewares/auth-middleware');

// simula el objeto res de Express para inspeccionar qué respondió el middleware
function mockResponse() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

const sign = (payload, secret = process.env.JWT_SECRET) => jwt.sign(payload, secret);

describe('requireAuth', () => {
  it('responde 401 si no llega el header Authorization', () => {
    const res = mockResponse();
    const next = jest.fn();

    requireAuth({ headers: {} }, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('responde 401 si el token está firmado con otra clave', () => {
    const res = mockResponse();
    const next = jest.fn();
    const req = { headers: { authorization: `Bearer ${sign({ id: 1 }, 'otra-clave')}` } };

    requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('deja pasar un token válido y carga el usuario en req.user', () => {
    const res = mockResponse();
    const next = jest.fn();
    const req = { headers: { authorization: `Bearer ${sign({ id: 7, isAdmin: false })}` } };

    requireAuth(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user).toEqual({ id: 7, isAdmin: false });
  });
});

describe('requireAdmin', () => {
  it('responde 403 a un usuario común', () => {
    const res = mockResponse();
    const next = jest.fn();

    requireAdmin({ user: { id: 7, isAdmin: false } }, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('deja pasar a un administrador', () => {
    const next = jest.fn();

    requireAdmin({ user: { id: 1, isAdmin: true } }, mockResponse(), next);

    expect(next).toHaveBeenCalled();
  });
});
