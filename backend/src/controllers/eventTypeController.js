const asyncHandler = require('../utils/asyncHandler');
const eventTypeService = require('../services/eventTypeService');

/**
 * GET /api/v1/admin/event-types
 */
const getAdminEventTypes = asyncHandler(async (req, res) => {
  const result = await eventTypeService.getAdminEventTypes(req.query);

  res.status(200).json({
    success: true,
    message: 'Event types fetched successfully',
    data: {
      items: result.items,
      pagination: result.pagination,
    },
  });
});

/**
 * GET /api/v1/admin/event-types/:id
 */
const getAdminEventTypeById = asyncHandler(async (req, res) => {
  const eventType = await eventTypeService.getAdminEventTypeById(req.params.id);

  res.status(200).json({
    success: true,
    data: eventType,
  });
});

/**
 * POST /api/v1/admin/event-types
 */
const createEventType = asyncHandler(async (req, res) => {
  const eventType = await eventTypeService.createEventType(req.body, req.user);

  res.status(201).json({
    success: true,
    message: 'Event type created successfully',
    data: eventType,
  });
});

/**
 * PUT /api/v1/admin/event-types/:id
 */
const updateEventType = asyncHandler(async (req, res) => {
  const eventType = await eventTypeService.updateEventType(req.params.id, req.body, req.user);

  res.status(200).json({
    success: true,
    message: 'Event type updated successfully',
    data: eventType,
  });
});

/**
 * DELETE /api/v1/admin/event-types/:id
 */
const archiveEventType = asyncHandler(async (req, res) => {
  const result = await eventTypeService.archiveEventType(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: result.message,
  });
});

module.exports = {
  getAdminEventTypes,
  getAdminEventTypeById,
  createEventType,
  updateEventType,
  archiveEventType,
};
