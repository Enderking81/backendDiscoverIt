const { calculateAverage } = require('../../services/recommendation-service');

describe('calculateAverage', () => {
  it('devuelve null cuando el lugar no tiene recomendaciones', () => {
    expect(calculateAverage([])).toBeNull();
  });

  it('redondea el promedio a un decimal', () => {
    expect(calculateAverage([5, 4, 4])).toBe(4.3);
  });

  it('con un solo puntaje devuelve ese puntaje', () => {
    expect(calculateAverage([3])).toBe(3);
  });
});
