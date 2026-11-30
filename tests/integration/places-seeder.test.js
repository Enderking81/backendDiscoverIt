const { sequelize, resetDatabase } = require('../helpers');
const { Place_Product, Category } = require('../../models');
const categoriesSeeder = require('../../seeders/20260419000001-categories');
const placesSeeder = require('../../seeders/20260420000003-places-rosario');

const queryInterface = () => sequelize.getQueryInterface();
const { PLACES } = placesSeeder;

beforeAll(async () => {
  await resetDatabase();
  await categoriesSeeder.up(queryInterface());
});
afterAll(() => sequelize.close());

describe('datos del catálogo de lugares', () => {
  it('todas las coordenadas caen dentro de Rosario', () => {
    const outside = PLACES.filter((p) => p.latitude < -33.05 || p.latitude > -32.85 || p.longitude < -60.78 || p.longitude > -60.58);
    expect(outside.map((p) => p.name)).toEqual([]);
  });

  it('no hay nombres repetidos ni dos lugares en el mismo punto exacto', () => {
    const names = PLACES.map((p) => p.name);
    expect(new Set(names).size).toBe(names.length);
    const points = PLACES.map((p) => `${p.latitude},${p.longitude}`);
    expect(new Set(points).size).toBe(points.length);
  });

  it('cada categoría tiene al menos 5 lugares y las imágenes son https', () => {
    const count = PLACES.reduce((acc, p) => ({ ...acc, [p.category]: (acc[p.category] || 0) + 1 }), {});
    expect(Object.keys(count)).toHaveLength(8);
    expect(Object.values(count).every((n) => n >= 5)).toBe(true);
    expect(PLACES.filter((p) => p.image).every((p) => p.image.startsWith('https://'))).toBe(true);
  });
});

describe('seeder de lugares', () => {
  it('carga el catálogo completo con su categoría', async () => {
    await placesSeeder.up(queryInterface());
    expect(await Place_Product.count()).toBe(PLACES.length);
    const castagnino = await Place_Product.findOne({ where: { name: 'Museo Castagnino' }, include: [Category] });
    expect(castagnino.Category.name).toBe('Museos');
    expect(castagnino.average_rating).toBeNull();
  });

  it('correrlo de nuevo no duplica nada', async () => {
    await placesSeeder.up(queryInterface());
    expect(await Place_Product.count()).toBe(PLACES.length);
  });

  it('corrige la ubicación de un lugar existente sin pisar la descripción que cambió el admin', async () => {
    await Place_Product.update({ latitude: 0, longitude: 0, description: 'Texto del administrador' }, { where: { name: 'Museo Castagnino' } });
    await placesSeeder.up(queryInterface());

    const place = await Place_Product.findOne({ where: { name: 'Museo Castagnino' } });
    expect(place.latitude).not.toBe(0);
    expect(place.description).toBe('Texto del administrador');
  });

  it('borra los lugares retirados si existen', async () => {
    const category = await Category.findOne({ where: { name: 'Cafeterías' } });
    await Place_Product.create({ name: 'Café de la Ópera', categoryId: category.id, latitude: -32.95, longitude: -60.63 });
    await placesSeeder.up(queryInterface());
    expect(await Place_Product.count({ where: { name: 'Café de la Ópera' } })).toBe(0);
  });
});
