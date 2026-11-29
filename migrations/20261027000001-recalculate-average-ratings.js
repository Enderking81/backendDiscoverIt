'use strict';
// los lugares se habían cargado con ratings inventados: se recalculan a partir de las recomendaciones reales
// (los que no tienen recomendaciones quedan sin rating)
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    // los nombres de tabla y columna van entre comillas para que funcione igual en MySQL y en Postgres
    const q = (name) => queryInterface.quoteIdentifier(name);
    await queryInterface.sequelize.query(`
      UPDATE ${q('Place_Products')}
      SET average_rating = (
        SELECT ROUND(AVG(r.points), 1) FROM ${q('Recommendations')} r
        WHERE r.${q('idPlaceProduct')} = ${q('Place_Products')}.id
      )
    `);
  },

  // los valores anteriores no eran datos reales, así que no hay nada que restaurar
  async down() {}
};
