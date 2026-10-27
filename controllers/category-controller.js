'use strict';
const asyncHandler = require('../utils/async-handler');
const categoryService = require('../services/category-service');

const list = asyncHandler(async (req, res) => {
  res.json(await categoryService.list());
});

const getById = asyncHandler(async (req, res) => {
  res.json(await categoryService.getById(req.params.id));
});

const create = asyncHandler(async (req, res) => {
  res.status(201).json(await categoryService.create(req.body));
});

const update = asyncHandler(async (req, res) => {
  res.json(await categoryService.update(req.params.id, req.body));
});

const remove = asyncHandler(async (req, res) => {
  await categoryService.remove(req.params.id);
  res.status(204).end();
});

module.exports = { list, getById, create, update, remove };
