'use strict';
const express = require('express');
const validate = require('../middlewares/validate');
const { requireAuth } = require('../middlewares/auth-middleware');
const { idParam } = require('../validators/common-validator');
const { createRecommendationRules, updateRecommendationRules } = require('../validators/recommendation-validator');
const recommendationController = require('../controllers/recommendation-controller');

const router = express.Router();

// las recomendaciones dependen de un lugar: se listan y crean anidadas bajo /places/:placeId
router.get('/places/:placeId/recommendations', validate([idParam('placeId')]), recommendationController.listByPlace);
router.post('/places/:placeId/recommendations', requireAuth,
  validate([idParam('placeId'), ...createRecommendationRules]), recommendationController.create);

// edición y baja por id (el service controla que sea el autor o un admin)
router.put('/recommendations/:id', requireAuth,
  validate([idParam(), ...updateRecommendationRules]), recommendationController.update);
router.delete('/recommendations/:id', requireAuth, validate([idParam()]), recommendationController.remove);

module.exports = router;
