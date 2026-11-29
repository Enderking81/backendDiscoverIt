'use strict';
const { User, Profile, Category, Recommendation, UserLike, Place_Product, sequelize } = require('../models');
const HttpError = require('../utils/http-error');
const pickDefined = require('../utils/pick-defined');
const { toPublicUser } = require('./auth-service');
const { refreshAverageRating } = require('./recommendation-service');

const PROFILE_FIELDS = ['bio', 'avatar', 'location', 'birthdate'];

async function findUserOrFail(userId) {
  const user = await User.findByPk(userId);
  if (!user) throw new HttpError(404, 'Usuario no encontrado');
  return user;
}

// reemplaza el conjunto de categorías preferidas; si alguna no existe, falla y la transacción se revierte
async function replacePreferredCategories(user, categoryIds, transaction) {
  const uniqueIds = [...new Set(categoryIds)];
  const found = await Category.count({ where: { id: uniqueIds }, transaction });
  if (found !== uniqueIds.length) throw new HttpError(400, 'Alguna categoría indicada no existe');
  await user.setCategories(uniqueIds, { transaction });
}

// perfil del usuario logueado con sus últimas recomendaciones y estadísticas
async function getMe(userId) {
  const user = await User.findByPk(userId, {
    attributes: ['id', 'nickname', 'email', 'isAdmin', 'createdAt'],
    include: [
      { model: Profile, attributes: PROFILE_FIELDS },
      // categorías preferidas (sin los datos de la tabla intermedia)
      { model: Category, attributes: ['id', 'name'], through: { attributes: [] } },
      {
        model: Recommendation,
        attributes: ['id', 'points', 'description', 'createdAt'],
        include: [{ model: Place_Product, attributes: ['id', 'name'] }],
        order: [['createdAt', 'DESC']],
        limit: 10,
        separate: true // query aparte para que order y limit apliquen solo a las recomendaciones
      }
    ],
    order: [[Category, 'name', 'ASC']]
  });
  if (!user) throw new HttpError(404, 'Usuario no encontrado');

  const [recommendations, favorites] = await Promise.all([
    Recommendation.count({ where: { idUser: userId } }),
    UserLike.count({ where: { userId } })
  ]);

  return { ...user.toJSON(), stats: { recommendations, favorites } };
}

// actualiza los datos del usuario y de su perfil; solo cambia los campos que llegan
async function updateMe(userId, data) {
  const user = await findUserOrFail(userId);

  await sequelize.transaction(async (transaction) => {
    if (data.nickname !== undefined) await user.update({ nickname: data.nickname }, { transaction });

    const profileData = pickDefined(data, PROFILE_FIELDS);
    const [profile] = await Profile.findOrCreate({ where: { userId }, transaction });
    await profile.update(profileData, { transaction });

    // si llegan categorías preferidas, reemplazan a las anteriores; si no, se dejan como estaban
    if (data.categoryIds !== undefined) await replacePreferredCategories(user, data.categoryIds, transaction);
  });

  return { user: toPublicUser(user) };
}

// baja de la cuenta: perfil, recomendaciones y favoritos se borran en cascada
async function deleteMe(userId) {
  const user = await findUserOrFail(userId);
  const recommendations = await Recommendation.findAll({ where: { idUser: userId }, attributes: ['idPlaceProduct'] });

  await user.destroy();

  // los lugares que había recomendado tienen que recalcular su promedio
  await Promise.all(recommendations.map((r) => refreshAverageRating(r.idPlaceProduct)));
}

module.exports = { getMe, updateMe, deleteMe };
