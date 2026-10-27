'use strict';
const asyncHandler = require('../utils/async-handler');
const adminService = require('../services/admin-service');

const getStats = asyncHandler(async (req, res) => {
  res.json(await adminService.getStats());
});

module.exports = { getStats };
