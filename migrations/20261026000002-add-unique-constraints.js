'use strict';
// restricciones de unicidad que antes solo se controlaban en el código
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    // el seeder de categorías se había corrido dos veces: se borran las copias que ningún lugar usa
    // los nombres de tabla y columna van entre comillas para que funcione igual en MySQL y en Postgres
    const q = (name) => queryInterface.quoteIdentifier(name);
    const [duplicates] = await queryInterface.sequelize.query(`
      SELECT c.id FROM ${q('Categories')} c
      WHERE EXISTS (SELECT 1 FROM ${q('Categories')} o WHERE o.name = c.name AND o.id < c.id)
        AND NOT EXISTS (SELECT 1 FROM ${q('Place_Products')} p WHERE p.${q('categoryId')} = c.id)
    `);
    if (duplicates.length) {
      await queryInterface.bulkDelete('Categories', { id: duplicates.map((d) => d.id) });
    }

    await queryInterface.addIndex('Categories', ['name'], { unique: true, name: 'categories_name_unique' });
    await queryInterface.addIndex('UserLikes', ['userId', 'placeProductId'], { unique: true, name: 'user_likes_user_place_unique' });
    await queryInterface.addIndex('Recommendations', ['idUser', 'idPlaceProduct'], { unique: true, name: 'recommendations_user_place_unique' });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('Recommendations', 'recommendations_user_place_unique');
    await queryInterface.removeIndex('UserLikes', 'user_likes_user_place_unique');
    await queryInterface.removeIndex('Categories', 'categories_name_unique');
  }
};
