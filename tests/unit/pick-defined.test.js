const pickDefined = require('../../utils/pick-defined');

describe('pickDefined', () => {
  it('devuelve solo los campos permitidos que llegaron', () => {
    expect(pickDefined({ name: 'Bar', isAdmin: true, extra: 1 }, ['name', 'description'])).toEqual({ name: 'Bar' });
  });

  it('conserva null (para vaciar un campo) pero descarta undefined', () => {
    expect(pickDefined({ bio: null, location: undefined }, ['bio', 'location'])).toEqual({ bio: null });
  });

  it('conserva valores falsy válidos como 0 o cadena vacía', () => {
    expect(pickDefined({ latitude: 0, description: '' }, ['latitude', 'description'])).toEqual({ latitude: 0, description: '' });
  });
});
