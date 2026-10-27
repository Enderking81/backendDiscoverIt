'use strict';
const asyncHandler = require('../utils/async-handler');
const recommendationService = require('../services/recommendation-service');

const listByPlace = asyncHandler(async (req, res) => {
  res.json(await recommendationService.listByPlace(req.params.placeId));
});

// el autor sale del token, nunca del body (así nadie recomienda en nombre de otro)
const create = asyncHandler(async (req, res) => {
  const { points, description } = req.body;
  res.status(201).json(await recommendationService.create(req.user.id, req.params.placeId, { points, description }));
});

const update = asyncHandler(async (req, res) => {
  res.json(await recommendationService.update(req.params.id, req.user.id, req.body));
});

const remove = asyncHandler(async (req, res) => {
  await recommendationService.remove(req.params.id, req.user);
  res.status(204).end();
});

module.exports = { listByPlace, create, update, remove };
