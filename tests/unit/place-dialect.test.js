const { Op } = require('sequelize');
const { queryOptionsFor } = require('../../services/place-service');

// en SQLite (tests) no se nota la diferencia, así que se comprueba qué opciones elige cada motor
describe('opciones de consulta según el motor', () => {
  it('Postgres: búsqueda sin distinguir mayúsculas y nulos al final', () => {
    expect(queryOptionsFor('postgres')).toEqual({ likeOperator: Op.iLike, bestRatedFirst: 'DESC NULLS LAST' });
  });

  it.each(['mysql', 'sqlite'])('%s: LIKE común y orden descendente simple', (dialect) => {
    expect(queryOptionsFor(dialect)).toEqual({ likeOperator: Op.like, bestRatedFirst: 'DESC' });
  });
});
