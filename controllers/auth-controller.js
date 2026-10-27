'use strict';
const asyncHandler = require('../utils/async-handler');
const authService = require('../services/auth-service');

const register = asyncHandler(async (req, res) => {
  const { nickname, email, password } = req.body;
  res.status(201).json(await authService.register({ nickname, email, password }));
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  res.json(await authService.login({ email, password }));
});

module.exports = { register, login };
