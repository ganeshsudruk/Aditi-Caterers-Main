const express = require('express');
const router = express.Router();
const packageController = require('../controllers/packageController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const {
  createPackageValidator,
  updatePackageValidator,
  publishPackageValidator,
  reorderPackagesValidator,
} = require('../validators/packageValidator');

// Protect all admin package routes with JWT authentication
router.use(authMiddleware);

// 1. List admin packages
router.get(
  '/',
  roleMiddleware('superadmin', 'owner', 'admin', 'manager', 'editor', 'staff'),
  packageController.getAdminPackages
);

// 2. Create package (draft by default)
router.post(
  '/',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  createPackageValidator,
  validateMiddleware,
  packageController.createPackage
);

// 3. Upload package image metadata / file
router.post(
  '/upload-image',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  packageController.uploadPackageImage
);

// 4. Reorder packages
router.patch(
  '/reorder',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  reorderPackagesValidator,
  validateMiddleware,
  packageController.reorderPackages
);

// 5. Get single package by ID
router.get(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin', 'manager', 'editor', 'staff'),
  packageController.getPackageById
);

// 6. Update package
router.put(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  updatePackageValidator,
  validateMiddleware,
  packageController.updatePackage
);
router.patch(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  updatePackageValidator,
  validateMiddleware,
  packageController.updatePackage
);

// 7. Publish / Unpublish / Status
router.patch(
  '/:id/publish',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  publishPackageValidator,
  validateMiddleware,
  packageController.publishPackage
);
router.patch(
  '/:id/unpublish',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  packageController.unpublishPackage
);
router.patch(
  '/:id/status',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  packageController.updatePackageStatus
);

// 8. Permanently delete package from MongoDB (or archive if ?archive=true)
router.delete(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin'),
  (req, res, next) => {
    if (req.query.archive === 'true') {
      return packageController.archivePackage(req, res, next);
    }
    return packageController.deletePackagePermanently(req, res, next);
  }
);
router.delete(
  '/:id/permanent',
  roleMiddleware('superadmin', 'owner', 'admin'),
  packageController.deletePackagePermanently
);

module.exports = router;
