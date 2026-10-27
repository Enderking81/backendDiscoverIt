'use strict';
const { User, Place_Product, Category, Recommendation } = require('../models');

// contadores globales para el panel de administración
async function getStats() {
  const [users, places, categories, recommendations] = await Promise.all([
    User.count(),
    Place_Product.count(),
    Category.count(),
    Recommendation.count()
  ]);
  return { users, places, categories, recommendations };
}

module.exports = { getStats };
