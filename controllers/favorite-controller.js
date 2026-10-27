'use strict';
const asyncHandler = require('../utils/async-handler');
const favoriteService = require('../services/favorite-service');

const list = asyncHandler(async (req, res) => {
  res.json(await favoriteService.list(req.user.id));
});

const add = asyncHandler(async (req, res) => {
  await favoriteService.add(req.user.id, req.params.placeId);
  res.status(201).json({ message: 'Agregado a favoritos' });
});

const remove = asyncHandler(async (req, res) => {
  await favoriteService.remove(req.user.id, req.params.placeId);
  res.status(204).end();
});

module.exports = { list, add, remove };
