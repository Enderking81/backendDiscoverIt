'use strict';
// alcance acordado con la cátedra: el comentario pasa a ser la descripción de la recomendación,
// y se descartan las recompensas y el rol "seller" (los lugares los crea el administrador)
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.dropTable('Comments');
    await queryInterface.dropTable('Rewards');
    await queryInterface.removeColumn('Users', 'seller');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn('Users', 'seller', { type: Sequelize.BOOLEAN });
    await queryInterface.createTable('Rewards', {
      id:          { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      userId:      { type: Sequelize.INTEGER, references: { model: 'Users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
      points:      { type: Sequelize.INTEGER },
      description: { type: Sequelize.STRING },
      date:        { type: Sequelize.DATE },
      createdAt:   { allowNull: false, type: Sequelize.DATE },
      updatedAt:   { allowNull: false, type: Sequelize.DATE }
    });
    await queryInterface.createTable('Comments', {
      id:              { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      idUser:          { type: Sequelize.INTEGER, references: { model: 'Users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
      idPlaceProduct:  { type: Sequelize.INTEGER, references: { model: 'Place_Products', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
      comment_text:    { type: Sequelize.STRING },
      datetimecomment: { type: Sequelize.DATE },
      createdAt:       { allowNull: false, type: Sequelize.DATE },
      updatedAt:       { allowNull: false, type: Sequelize.DATE }
    });
  }
};
