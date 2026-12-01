const express = require('express');
const router = express.Router();
const awardController = require('../controllers/awardController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const {
  createAwardValidator,
  updateAwardValidator,
  awardIdParamValidator,
  reorderAwardsValidator,
} = require('../validators/awardValidator');

router.use(authMiddleware);

router.get(
  '/stats',
  roleMiddleware('superadmin', 'owner', 'admin', 'manager', 'editor', 'staff'),
  awardController.getAwardStats
);

router.get(
  '/',
  roleMiddleware('superadmin', 'owner', 'admin', 'manager', 'editor', 'staff'),
  awardController.getAdminAwards
);

router.post(
  '/',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  createAwardValidator,
  validateMiddleware,
  awardController.createAward
);

router.patch(
  '/reorder',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  reorderAwardsValidator,
  validateMiddleware,
  awardController.reorderAwards
);

router.get(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin', 'manager', 'editor', 'staff'),
  awardIdParamValidator,
  validateMiddleware,
  awardController.getAwardById
);

router.put(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  updateAwardValidator,
  validateMiddleware,
  awardController.updateAward
);

router.patch(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  updateAwardValidator,
  validateMiddleware,
  awardController.updateAward
);

router.patch(
  '/:id/publish',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  awardIdParamValidator,
  validateMiddleware,
  awardController.publishAward
);

router.patch(
  '/:id/unpublish',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  awardIdParamValidator,
  validateMiddleware,
  awardController.unpublishAward
);

router.patch(
  '/:id/archive',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  awardIdParamValidator,
  validateMiddleware,
  awardController.archiveAward
);

router.patch(
  '/:id/restore',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  awardIdParamValidator,
  validateMiddleware,
  awardController.restoreAward
);

router.post(
  '/:id/restore',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  awardIdParamValidator,
  validateMiddleware,
  awardController.restoreAward
);

router.patch(
  '/:id/status',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  awardIdParamValidator,
  validateMiddleware,
  awardController.updateAwardStatus
);

router.delete(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin'),
  awardIdParamValidator,
  validateMiddleware,
  awardController.deleteAward
);

router.delete(
  '/:id/permanent',
  roleMiddleware('superadmin', 'owner', 'admin'),
  awardIdParamValidator,
  validateMiddleware,
  awardController.deleteAward
);

module.exports = router;
