const express = require('express');
const router = express.Router();
const eventTypeController = require('../controllers/eventTypeController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const {
  createEventTypeValidator,
  updateEventTypeValidator,
} = require('../validators/eventTypeValidator');

// Protect all admin event-type routes
router.use(authMiddleware);

// List event types
router.get(
  '/',
  roleMiddleware('superadmin', 'owner', 'admin', 'manager', 'editor'),
  eventTypeController.getAdminEventTypes
);

// Create event type
router.post(
  '/',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  createEventTypeValidator,
  validateMiddleware,
  eventTypeController.createEventType
);

// Get single event type by ID
router.get(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin', 'manager', 'editor'),
  eventTypeController.getAdminEventTypeById
);

// Update event type
router.put(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin', 'editor'),
  updateEventTypeValidator,
  validateMiddleware,
  eventTypeController.updateEventType
);

// Archive event type
router.delete(
  '/:id',
  roleMiddleware('superadmin', 'owner', 'admin'),
  eventTypeController.archiveEventType
);

module.exports = router;
