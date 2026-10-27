'use strict';
const { Model } = require('sequelize');

// tabla intermedia de favoritos: qué usuario marcó qué lugar/producto
module.exports = (sequelize, DataTypes) => {
  class UserLike extends Model {
    static associate(models) {
      UserLike.belongsTo(models.User, { foreignKey: 'userId', onDelete: 'CASCADE' });
      UserLike.belongsTo(models.Place_Product, { foreignKey: 'placeProductId', onDelete: 'CASCADE' });
    }
  }

  UserLike.init({
    id:             { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId:         { type: DataTypes.INTEGER, allowNull: false },
    placeProductId: { type: DataTypes.INTEGER, allowNull: false }
  }, {
    sequelize,
    modelName: 'UserLike',
    tableName: 'UserLikes',
    indexes: [{ unique: true, fields: ['userId', 'placeProductId'] }]
  });

  return UserLike;
};
