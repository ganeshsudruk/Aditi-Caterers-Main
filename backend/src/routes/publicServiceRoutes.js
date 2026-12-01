const express = require('express');
const router = express.Router();
const publicServiceController = require('../controllers/publicServiceController');

// All public services with query filters (defined first to prevent slug conflicts)
router.get('/', publicServiceController.getPublicServices);

// Featured services convenience endpoint
router.get('/featured', publicServiceController.getFeaturedServices);

// Related services convenience endpoint
router.get('/:slug/related', publicServiceController.getRelatedServices);

// Single public service details by slug
router.get('/:slug', publicServiceController.getPublicServiceBySlug);

module.exports = router;
