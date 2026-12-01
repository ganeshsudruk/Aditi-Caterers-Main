const express = require('express');
const router = express.Router();
const galleryController = require('../controllers/galleryController');

router.get('/categories', galleryController.getPublicGalleryCategories);
router.get('/', galleryController.getPublicGallery);
router.get('/:id', galleryController.getPublicGalleryById);

module.exports = router;
