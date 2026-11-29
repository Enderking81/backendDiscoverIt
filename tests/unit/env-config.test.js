// el secreto del JWT se valida al arrancar: en producción tiene que ser largo
function loadEnv({ nodeEnv, secret }) {
  jest.resetModules();
  process.env.NODE_ENV = nodeEnv;
  process.env.JWT_SECRET = secret;
  return () => require('../../config/env');
}

afterAll(() => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'secreto-solo-para-tests';
});

describe('config/env', () => {
  it('en producción rechaza un secreto de menos de 32 caracteres', () => {
    expect(loadEnv({ nodeEnv: 'production', secret: 'corto' })).toThrow(/JWT_SECRET/);
  });

  it('en producción acepta un secreto largo', () => {
    expect(loadEnv({ nodeEnv: 'production', secret: 'x'.repeat(48) })).not.toThrow();
  });

  it('fuera de producción acepta cualquier secreto no vacío', () => {
    expect(loadEnv({ nodeEnv: 'development', secret: 'corto' })).not.toThrow();
  });
});
