const express = require('express');
const router = express.Router();
const publicPackageController = require('../controllers/publicPackageController');

// Featured packages (defined before /:slug to avoid route collision)
router.get('/featured', publicPackageController.getFeaturedPackages);

// List all published & active packages
router.get('/', publicPackageController.getPublicPackages);

// Single published & active package by slug
router.get('/:slug', publicPackageController.getPublicPackageBySlug);

module.exports = router;
