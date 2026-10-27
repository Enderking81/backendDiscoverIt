'use strict';
const { Model } = require('sequelize');

// un usuario recomienda un lugar/producto con un puntaje (1 a 5) y una opinión
module.exports = (sequelize, DataTypes) => {
  class Recommendation extends Model {
    static associate(models) {
      // onDelete igual que en las migraciones: si se borra el lugar o el usuario, se borran sus recomendaciones
      Recommendation.belongsTo(models.Place_Product, { foreignKey: 'idPlaceProduct', onDelete: 'CASCADE' });
      Recommendation.belongsTo(models.User, { foreignKey: 'idUser', onDelete: 'CASCADE' });
    }
  }

  Recommendation.init({
    idUser:         { type: DataTypes.INTEGER, allowNull: false },
    idPlaceProduct: { type: DataTypes.INTEGER, allowNull: false },
    points:         { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 5 } },
    description:    DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'Recommendation',
    // un usuario recomienda cada lugar una sola vez
    indexes: [{ unique: true, fields: ['idUser', 'idPlaceProduct'] }]
  });

  return Recommendation;
};
