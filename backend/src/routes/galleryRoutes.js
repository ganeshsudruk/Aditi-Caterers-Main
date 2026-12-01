const express = require('express');
const router = express.Router();
const galleryController = require('../controllers/galleryController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const {
  createGalleryValidator,
  updateGalleryValidator,
  galleryIdParamValidator,
  reorderGalleryValidator,
} = require('../validators/galleryValidator');

router.use(authMiddleware);

router.get(
  '/',
  roleMiddleware('superadmin', 'owner', 'admin', 'manager', 'editor', 'staff'),
  galleryController.getAdminGallery
);

router.post(
  '/',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  createGalleryValidator,
  validateMiddleware,
  galleryController.createGalleryPhoto
);

router.patch(
  '/reorder',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  reorderGalleryValidator,
  validateMiddleware,
  galleryController.reorderGallery
);

router.get(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin', 'manager', 'editor', 'staff'),
  galleryIdParamValidator,
  validateMiddleware,
  galleryController.getGalleryById
);

router.put(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  updateGalleryValidator,
  validateMiddleware,
  galleryController.updateGalleryPhoto
);

router.patch(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  updateGalleryValidator,
  validateMiddleware,
  galleryController.updateGalleryPhoto
);

router.patch(
  '/:id/image',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  galleryIdParamValidator,
  validateMiddleware,
  galleryController.replaceGalleryImage
);

router.patch(
  '/:id/publish',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  galleryIdParamValidator,
  validateMiddleware,
  galleryController.publishGalleryPhoto
);

router.patch(
  '/:id/unpublish',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  galleryIdParamValidator,
  validateMiddleware,
  galleryController.unpublishGalleryPhoto
);

router.patch(
  '/:id/archive',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  galleryIdParamValidator,
  validateMiddleware,
  galleryController.archiveGalleryPhoto
);

router.patch(
  '/:id/restore',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  galleryIdParamValidator,
  validateMiddleware,
  galleryController.restoreGalleryPhoto
);

router.patch(
  '/:id/status',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  galleryIdParamValidator,
  validateMiddleware,
  galleryController.updateGalleryStatus
);

router.delete(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin'),
  galleryIdParamValidator,
  validateMiddleware,
  galleryController.deleteGalleryPhoto
);

router.delete(
  '/:id/permanent',
  roleMiddleware('superadmin', 'owner', 'admin'),
  galleryIdParamValidator,
  validateMiddleware,
  galleryController.deleteGalleryPhoto
);

module.exports = router;
