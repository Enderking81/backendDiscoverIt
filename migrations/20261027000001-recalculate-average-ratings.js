'use strict';
// los lugares se habían cargado con ratings inventados: se recalculan a partir de las recomendaciones reales
// (los que no tienen recomendaciones quedan sin rating)
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      UPDATE Place_Products
      SET average_rating = (
        SELECT ROUND(AVG(r.points), 1) FROM Recommendations r WHERE r.idPlaceProduct = Place_Products.id
      )
    `);
  },

  // los valores anteriores no eran datos reales, así que no hay nada que restaurar
  async down() {}
};
