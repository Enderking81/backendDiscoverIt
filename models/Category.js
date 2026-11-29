'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Category extends Model {
    static associate(models) {
      Category.hasMany(models.Place_Product, { foreignKey: 'categoryId' });
      Category.belongsToMany(models.User, { through: models.UserCategory, foreignKey: 'categoryId', otherKey: 'userId' });
    }
  }

  Category.init({
    name:        { type: DataTypes.STRING, allowNull: false, unique: true },
    description: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Category'
  });

  return Category;
};
