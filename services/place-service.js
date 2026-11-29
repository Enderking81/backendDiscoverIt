'use strict';
const { Op } = require('sequelize');
const { Place_Product, Category, Recommendation, User, sequelize } = require('../models');
const HttpError = require('../utils/http-error');
const pickDefined = require('../utils/pick-defined');

const EDITABLE_FIELDS = ['name', 'description', 'location', 'categoryId', 'image', 'latitude', 'longitude'];

async function ensureCategoryExists(categoryId) {
  if (categoryId === undefined || categoryId === null) return;
  const category = await Category.findByPk(categoryId);
  if (!category) throw new HttpError(400, 'La categoría indicada no existe');
}

// en Postgres LIKE distingue mayúsculas y ordenar de forma descendente deja primero a los nulos: se corrige para que se comporte como MySQL
function queryOptionsFor(dialect) {
  const isPostgres = dialect === 'postgres';
  return {
    likeOperator: isPostgres ? Op.iLike : Op.like,
    bestRatedFirst: isPostgres ? 'DESC NULLS LAST' : 'DESC'
  };
}
const { likeOperator, bestRatedFirst } = queryOptionsFor(sequelize.getDialect());

// listado con filtros opcionales: categoría y texto (busca en nombre y dirección)
function list({ categoryId, search } = {}) {
  const where = {};
  if (categoryId) where.categoryId = categoryId;
  if (search) {
    where[Op.or] = [
      { name: { [likeOperator]: `%${search}%` } },
      { location: { [likeOperator]: `%${search}%` } }
    ];
  }

  return Place_Product.findAll({
    where,
    include: [{ model: Category, attributes: ['id', 'name'] }],
    order: [['average_rating', bestRatedFirst], ['name', 'ASC']]
  });
}

// detalle del lugar con su categoría y las recomendaciones (más nuevas primero)
async function getById(id) {
  const place = await Place_Product.findByPk(id, {
    include: [
      { model: Category, attributes: ['id', 'name'] },
      {
        model: Recommendation,
        attributes: ['id', 'idUser', 'points', 'description', 'createdAt'],
        include: [{ model: User, attributes: ['id', 'nickname'] }]
      }
    ],
    order: [[Recommendation, 'createdAt', 'DESC']]
  });
  if (!place) throw new HttpError(404, 'Lugar no encontrado');
  return place;
}

async function create(data) {
  await ensureCategoryExists(data.categoryId);
  const place = await Place_Product.create(pickDefined(data, EDITABLE_FIELDS));
  // se devuelve el lugar completo (con categoría y rating) para que el front no tenga que pedirlo de nuevo
  return getById(place.id);
}

async function update(id, data) {
  const place = await Place_Product.findByPk(id);
  if (!place) throw new HttpError(404, 'Lugar no encontrado');
  await ensureCategoryExists(data.categoryId);
  await place.update(pickDefined(data, EDITABLE_FIELDS));
  return getById(place.id);
}

// las recomendaciones y favoritos del lugar se borran en cascada
async function remove(id) {
  const place = await Place_Product.findByPk(id);
  if (!place) throw new HttpError(404, 'Lugar no encontrado');
  await place.destroy();
}

module.exports = { list, getById, create, update, remove, queryOptionsFor };
