'use strict';
const { Recommendation, Place_Product, User } = require('../models');
const HttpError = require('../utils/http-error');
const pickDefined = require('../utils/pick-defined');

// promedio redondeado a un decimal; null si todavía no hay puntajes
function calculateAverage(points) {
  if (!points.length) return null;
  const sum = points.reduce((acc, p) => acc + p, 0);
  return Math.round((sum / points.length) * 10) / 10;
}

// recalcula el rating del lugar cada vez que cambian sus recomendaciones
async function refreshAverageRating(placeId) {
  const recommendations = await Recommendation.findAll({ where: { idPlaceProduct: placeId }, attributes: ['points'] });
  const average = calculateAverage(recommendations.map((r) => r.points));
  await Place_Product.update({ average_rating: average }, { where: { id: placeId } });
}

async function listByPlace(placeId) {
  const place = await Place_Product.findByPk(placeId);
  if (!place) throw new HttpError(404, 'Lugar no encontrado');

  return Recommendation.findAll({
    where: { idPlaceProduct: placeId },
    attributes: ['id', 'idUser', 'points', 'description', 'createdAt'],
    include: [{ model: User, attributes: ['id', 'nickname'] }],
    order: [['createdAt', 'DESC']]
  });
}

async function create(userId, placeId, { points, description }) {
  const place = await Place_Product.findByPk(placeId);
  if (!place) throw new HttpError(404, 'Lugar no encontrado');

  const existing = await Recommendation.findOne({ where: { idUser: userId, idPlaceProduct: placeId } });
  if (existing) throw new HttpError(409, 'Ya recomendaste este lugar, podés editar tu recomendación');

  const recommendation = await Recommendation.create({ idUser: userId, idPlaceProduct: placeId, points, description });
  await refreshAverageRating(placeId);
  return recommendation;
}

// solo el autor puede editar su recomendación
async function update(id, userId, data) {
  const recommendation = await Recommendation.findByPk(id);
  if (!recommendation) throw new HttpError(404, 'Recomendación no encontrada');
  if (recommendation.idUser !== userId) throw new HttpError(403, 'No podés editar una recomendación ajena');

  await recommendation.update(pickDefined(data, ['points', 'description']));
  await refreshAverageRating(recommendation.idPlaceProduct);
  return recommendation;
}

// el autor puede borrar la suya; el administrador puede borrar cualquiera (moderación)
async function remove(id, user) {
  const recommendation = await Recommendation.findByPk(id);
  if (!recommendation) throw new HttpError(404, 'Recomendación no encontrada');
  if (recommendation.idUser !== user.id && !user.isAdmin) {
    throw new HttpError(403, 'No podés borrar una recomendación ajena');
  }

  await recommendation.destroy();
  await refreshAverageRating(recommendation.idPlaceProduct);
}

module.exports = { calculateAverage, refreshAverageRating, listByPlace, create, update, remove };
