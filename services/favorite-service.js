'use strict';
const { UserLike, Place_Product, Category } = require('../models');
const HttpError = require('../utils/http-error');

// devuelve directamente los lugares favoritos del usuario (con su categoría)
async function list(userId) {
  const likes = await UserLike.findAll({
    where: { userId },
    include: [{ model: Place_Product, include: [{ model: Category, attributes: ['id', 'name'] }] }],
    order: [['createdAt', 'DESC']]
  });
  return likes.map((like) => like.Place_Product).filter(Boolean);
}

async function add(userId, placeId) {
  const place = await Place_Product.findByPk(placeId);
  if (!place) throw new HttpError(404, 'Lugar no encontrado');

  const [, created] = await UserLike.findOrCreate({ where: { userId, placeProductId: placeId } });
  if (!created) throw new HttpError(409, 'El lugar ya está en tus favoritos');
}

async function remove(userId, placeId) {
  const deleted = await UserLike.destroy({ where: { userId, placeProductId: placeId } });
  if (!deleted) throw new HttpError(404, 'El lugar no estaba en tus favoritos');
}

module.exports = { list, add, remove };
