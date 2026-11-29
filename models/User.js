'use strict';
const { Model } = require('sequelize');
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasOne(models.Profile, { foreignKey: 'userId', onDelete: 'CASCADE' });
      User.hasMany(models.Recommendation, { foreignKey: 'idUser', onDelete: 'CASCADE' });
      // favoritos: relación muchos a muchos con Place_Product a través de UserLikes
      User.belongsToMany(models.Place_Product, { through: models.UserLike, foreignKey: 'userId', otherKey: 'placeProductId' });
      // categorías preferidas: relación muchos a muchos con Category a través de UserCategories
      User.belongsToMany(models.Category, { through: models.UserCategory, foreignKey: 'userId', otherKey: 'categoryId' });
    }

    // compara la contraseña en texto plano con el hash guardado
    validPassword(password) {
      return bcrypt.compare(password, this.password);
    }
  }

  User.init({
    nickname: { type: DataTypes.STRING, allowNull: false },
    email:    { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
    password: { type: DataTypes.STRING, allowNull: false },
    isAdmin:  { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
  }, {
    sequelize,
    modelName: 'User',
    // nunca se devuelve el hash de la contraseña salvo que se pida explícitamente
    defaultScope: { attributes: { exclude: ['password'] } },
    scopes: { withPassword: { attributes: { include: ['password'] } } },
    hooks: {
      // la contraseña se hashea siempre antes de guardarse, nunca queda en texto plano
      beforeCreate: async (user) => {
        user.password = await bcrypt.hash(user.password, SALT_ROUNDS);
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) user.password = await bcrypt.hash(user.password, SALT_ROUNDS);
      }
    }
  });

  return User;
};
