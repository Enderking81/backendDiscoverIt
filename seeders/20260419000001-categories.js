'use strict';
// categorías iniciales; el administrador puede agregar o editar más desde la app
const CATEGORIES = [
  { name: 'Restaurantes',    description: 'Lugares para comer' },
  { name: 'Museos',          description: 'Espacios culturales y arte' },
  { name: 'Bares',           description: 'Bares y vida nocturna' },
  { name: 'Parques',         description: 'Espacios verdes y aire libre' },
  { name: 'Hoteles',         description: 'Alojamiento y hospedaje' },
  { name: 'Cafeterías',      description: 'Cafés y espacios de trabajo' },
  { name: 'Tiendas',         description: 'Comercios y locales de compra' },
  { name: 'Entretenimiento', description: 'Cines, teatros y espectáculos' }
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    // solo inserta las que faltan, así el seeder se puede correr más de una vez sin duplicar
    const [existing] = await queryInterface.sequelize.query(`SELECT name FROM ${queryInterface.quoteIdentifier('Categories')}`);
    const existingNames = new Set(existing.map((c) => c.name));
    const missing = CATEGORIES
      .filter((c) => !existingNames.has(c.name))
      .map((c) => ({ ...c, createdAt: now, updatedAt: now }));
    if (missing.length) await queryInterface.bulkInsert('Categories', missing);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Categories', { name: { [Sequelize.Op.in]: CATEGORIES.map((c) => c.name) } });
  }
};
