const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const {
  createServiceValidator,
  updateServiceValidator,
  publishServiceValidator,
} = require('../validators/serviceValidator');

// Protect all admin service routes
router.use(authMiddleware);

// 1. List services for Admin
router.get(
  '/',
  roleMiddleware('superadmin', 'owner', 'admin', 'manager', 'editor', 'staff'),
  serviceController.getAdminServices
);

// 2. Create service
router.post(
  '/',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  createServiceValidator,
  validateMiddleware,
  serviceController.createService
);

// 3. Upload image
router.post(
  '/upload-image',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  serviceController.uploadImage
);

// 4. Reorder services
router.patch(
  '/reorder',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  serviceController.reorderServices
);

// 5. Get service by ID
router.get(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin', 'manager', 'editor', 'staff'),
  serviceController.getServiceById
);

// 6. Update service
router.put(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  updateServiceValidator,
  validateMiddleware,
  serviceController.updateService
);
router.patch(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  updateServiceValidator,
  validateMiddleware,
  serviceController.updateService
);

// 7. Publish service
router.patch(
  '/:id/publish',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  publishServiceValidator,
  validateMiddleware,
  serviceController.publishService
);

// 8. Unpublish service
router.patch(
  '/:id/unpublish',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  serviceController.unpublishService
);

// 9. Update status
router.patch(
  '/:id/status',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  serviceController.updateServiceStatus
);

// 10. Archive / soft-delete service (or hard delete if ?permanent=true)
router.delete(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin'),
  serviceController.archiveService
);

// 11. Permanently delete service from MongoDB
router.delete(
  '/:id/permanent',
  roleMiddleware('superadmin', 'owner', 'admin'),
  serviceController.deleteServicePermanently
);

module.exports = router;
