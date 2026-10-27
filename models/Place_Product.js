'use strict';
const { Model } = require('sequelize');

// modelo unificado para lugares y productos (ej: restaurante, museo, artesanía)
// se usa un solo modelo porque comparten los mismos atributos y lógica
module.exports = (sequelize, DataTypes) => {
  class Place_Product extends Model {
    static associate(models) {
      Place_Product.belongsTo(models.Category, { foreignKey: 'categoryId', onDelete: 'SET NULL' });
      Place_Product.hasMany(models.Recommendation, { foreignKey: 'idPlaceProduct', onDelete: 'CASCADE' });
      Place_Product.belongsToMany(models.User, { through: models.UserLike, foreignKey: 'placeProductId', otherKey: 'userId' });
    }
  }

  Place_Product.init({
    name:           { type: DataTypes.STRING, allowNull: false },
    description:    DataTypes.STRING,
    location:       DataTypes.STRING,  // dirección legible
    categoryId:     DataTypes.INTEGER,
    image:          DataTypes.STRING,  // URL de la imagen
    average_rating: DataTypes.FLOAT,   // promedio de las recomendaciones, lo recalcula el service
    latitude:       DataTypes.FLOAT,   // coordenadas para el mapa
    longitude:      DataTypes.FLOAT
  }, {
    sequelize,
    modelName: 'Place_Product'
  });

  return Place_Product;
};
