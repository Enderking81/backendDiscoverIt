'use strict';
const { Model } = require('sequelize');

// tabla intermedia de preferencias: qué categorías eligió cada usuario
module.exports = (sequelize, DataTypes) => {
  class UserCategory extends Model {
    static associate(models) {
      UserCategory.belongsTo(models.User, { foreignKey: 'userId', onDelete: 'CASCADE' });
      UserCategory.belongsTo(models.Category, { foreignKey: 'categoryId', onDelete: 'CASCADE' });
    }
  }

  UserCategory.init({
    userId:     { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    categoryId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true }
  }, {
    sequelize,
    modelName: 'UserCategory',
    tableName: 'UserCategories'
  });

  return UserCategory;
};
