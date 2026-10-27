'use strict';
const asyncHandler = require('../utils/async-handler');
const userService = require('../services/user-service');

// todas las operaciones son sobre el usuario del token: nadie puede tocar la cuenta de otro
const getMe = asyncHandler(async (req, res) => {
  res.json(await userService.getMe(req.user.id));
});

const updateMe = asyncHandler(async (req, res) => {
  res.json(await userService.updateMe(req.user.id, req.body));
});

const deleteMe = asyncHandler(async (req, res) => {
  await userService.deleteMe(req.user.id);
  res.status(204).end();
});

module.exports = { getMe, updateMe, deleteMe };
