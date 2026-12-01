const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const serviceService = require('../services/serviceService');
const eventTypeService = require('../services/eventTypeService');

/**
 * GET /api/v1/public/services
 */
const getPublicServices = asyncHandler(async (req, res) => {
  const result = await serviceService.getPublicServices(req.query);

  res.status(200).json({
    success: true,
    message: 'Services fetched successfully',
    data: result.items,
    pagination: result.pagination,
  });
});

/**
 * GET /api/v1/public/services/featured
 * Convenience endpoint for featured services
 */
const getFeaturedServices = asyncHandler(async (req, res) => {
  const result = await serviceService.getPublicServices({ ...req.query, featured: true });

  res.status(200).json({
    success: true,
    message: 'Featured services fetched successfully',
    data: result.items,
  });
});

/**
 * GET /api/v1/public/services/:slug
 */
const getPublicServiceBySlug = asyncHandler(async (req, res) => {
  const service = await serviceService.getPublicServiceBySlug(req.params.slug);

  if (!service) {
    throw ApiError.notFound('Service not found or is not currently available');
  }

  res.status(200).json({
    success: true,
    message: 'Service details fetched successfully',
    data: service,
  });
});

/**
 * GET /api/v1/public/services/:slug/related
 * Convenience endpoint for related services
 */
const getRelatedServices = asyncHandler(async (req, res) => {
  const currentService = await serviceService.getPublicServiceBySlug(req.params.slug);
  const limit = Math.min(10, parseInt(req.query.limit, 10) || 3);

  const queryParams = { limit: limit + 1 };
  if (currentService?.serviceType) {
    queryParams.serviceType = currentService.serviceType;
  }

  const result = await serviceService.getPublicServices(queryParams);
  const filtered = result.items
    .filter((s) => s.slug !== req.params.slug)
    .slice(0, limit);

  res.status(200).json({
    success: true,
    message: 'Related services fetched successfully',
    data: filtered,
  });
});

/**
 * GET /api/v1/public/service-types
 */
const getPublicServiceTypes = asyncHandler(async (req, res) => {
  const serviceTypes = serviceService.getPublicServiceTypes();

  res.status(200).json({
    success: true,
    data: serviceTypes,
  });
});

/**
 * GET /api/v1/public/event-types
 */
const getPublicEventTypes = asyncHandler(async (req, res) => {
  const eventTypes = await eventTypeService.getPublicEventTypes();

  res.status(200).json({
    success: true,
    message: 'Event types fetched successfully',
    data: eventTypes,
  });
});

module.exports = {
  getPublicServices,
  getFeaturedServices,
  getPublicServiceBySlug,
  getRelatedServices,
  getPublicServiceTypes,
  getPublicEventTypes,
};
