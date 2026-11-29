'use strict';
const { fn, col, where } = require('sequelize');
const { Category, Place_Product } = require('../models');
const HttpError = require('../utils/http-error');
const pickDefined = require('../utils/pick-defined');

function list() {
  return Category.findAll({ order: [['name', 'ASC']] });
}

async function getById(id) {
  const category = await Category.findByPk(id);
  if (!category) throw new HttpError(404, 'Categoría no encontrada');
  return category;
}

async function ensureNameIsFree(name, exceptId) {
  // se compara en minúsculas para que 'Bares' y 'bares' cuenten como la misma categoría en cualquier motor
  const existing = await Category.findOne({ where: where(fn('lower', col('name')), name.toLowerCase()) });
  if (existing && existing.id !== exceptId) throw new HttpError(409, 'Ya existe una categoría con ese nombre');
}

async function create({ name, description }) {
  await ensureNameIsFree(name);
  return Category.create({ name, description });
}

async function update(id, data) {
  const category = await getById(id);
  if (data.name !== undefined) await ensureNameIsFree(data.name, category.id);
  return category.update(pickDefined(data, ['name', 'description']));
}

// no se borra una categoría en uso: los lugares quedarían sin clasificar
async function remove(id) {
  const category = await getById(id);
  const places = await Place_Product.count({ where: { categoryId: id } });
  if (places > 0) {
    throw new HttpError(409, `No se puede eliminar: la categoría tiene ${places} lugar(es) asociado(s)`);
  }
  await category.destroy();
}

module.exports = { list, getById, create, update, remove };
