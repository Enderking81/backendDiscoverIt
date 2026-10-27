const { UniqueConstraintError, ValidationError, ValidationErrorItem, ForeignKeyConstraintError } = require('sequelize');
const errorHandler = require('../../middlewares/error-handler');
const HttpError = require('../../utils/http-error');

function run(err) {
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  errorHandler(err, {}, res, jest.fn());
  return { status: res.status.mock.calls[0][0], body: res.json.mock.calls[0][0] };
}

describe('errorHandler', () => {
  it('respeta el código y el mensaje de un HttpError', () => {
    expect(run(new HttpError(404, 'Lugar no encontrado'))).toEqual({ status: 404, body: { error: 'Lugar no encontrado' } });
  });

  it('traduce un registro duplicado de la base a 409', () => {
    expect(run(new UniqueConstraintError({})).status).toBe(409);
  });

  it('traduce una validación del modelo a 400 con el detalle', () => {
    const err = new ValidationError('inválido', [new ValidationErrorItem('El puntaje debe ser entre 1 y 5')]);
    expect(run(err)).toEqual({ status: 400, body: { error: 'Datos inválidos', details: ['El puntaje debe ser entre 1 y 5'] } });
  });

  it('traduce una violación de clave foránea a 409', () => {
    expect(run(new ForeignKeyConstraintError({})).status).toBe(409);
  });

  it('ante un error inesperado responde 500 sin filtrar detalles internos', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const { status, body } = run(new Error('conexión a MySQL caída en 10.0.0.5'));
    expect(status).toBe(500);
    expect(body).toEqual({ error: 'Error interno del servidor' });
    console.error.mockRestore();
  });
});
