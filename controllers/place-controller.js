'use strict';
const asyncHandler = require('../utils/async-handler');
const placeService = require('../services/place-service');

// GET /places?categoryId=&search=
const list = asyncHandler(async (req, res) => {
  const { categoryId, search } = req.query;
  res.json(await placeService.list({ categoryId, search }));
});

const getById = asyncHandler(async (req, res) => {
  res.json(await placeService.getById(req.params.id));
});

const create = asyncHandler(async (req, res) => {
  res.status(201).json(await placeService.create(req.body));
});

const update = asyncHandler(async (req, res) => {
  res.json(await placeService.update(req.params.id, req.body));
});

const remove = asyncHandler(async (req, res) => {
  await placeService.remove(req.params.id);
  res.status(204).end();
});

module.exports = { list, getById, create, update, remove };
