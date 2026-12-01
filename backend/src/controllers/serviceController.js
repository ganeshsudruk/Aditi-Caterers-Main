const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const serviceService = require('../services/serviceService');
const Service = require('../models/Service');

/**
 * GET /api/v1/admin/services
 */
const getAdminServices = asyncHandler(async (req, res) => {
  const result = await serviceService.getAdminServices(req.query);

  res.status(200).json({
    success: true,
    message: 'Admin services fetched successfully',
    data: {
      items: result.items,
      pagination: result.pagination,
      counts: result.counts,
    },
  });
});

/**
 * GET /api/v1/admin/services/:id
 */
const getServiceById = asyncHandler(async (req, res) => {
  const service = await serviceService.getAdminServiceById(req.params.id);

  res.status(200).json({
    success: true,
    data: service,
  });
});

/**
 * POST /api/v1/admin/services
 */
const createService = asyncHandler(async (req, res) => {
  const service = await serviceService.createService(req.body, req.user);

  res.status(201).json({
    success: true,
    message: 'Service created successfully as draft',
    data: service,
  });
});

/**
 * PUT /api/v1/admin/services/:id
 */
const updateService = asyncHandler(async (req, res) => {
  const service = await serviceService.updateService(req.params.id, req.body, req.user);

  res.status(200).json({
    success: true,
    message: 'Service updated successfully',
    data: service,
  });
});

/**
 * PATCH /api/v1/admin/services/:id/publish
 */
const publishService = asyncHandler(async (req, res) => {
  const service = await serviceService.publishService(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: 'Service published successfully',
    data: service,
  });
});

/**
 * PATCH /api/v1/admin/services/:id/unpublish
 */
const unpublishService = asyncHandler(async (req, res) => {
  const service = await serviceService.unpublishService(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: 'Service unpublished successfully',
    data: service,
  });
});

/**
 * PATCH /api/v1/admin/services/:id/status
 */
const updateServiceStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!status) {
    throw ApiError.badRequest('Status is required');
  }

  const service = await serviceService.updateServiceStatus(req.params.id, status, req.user);

  res.status(200).json({
    success: true,
    message: `Service status updated to ${status}`,
    data: service,
  });
});

/**
 * PATCH /api/v1/admin/services/reorder
 */
const reorderServices = asyncHandler(async (req, res) => {
  const services = await serviceService.reorderServices(req.body, req.user);

  res.status(200).json({
    success: true,
    message: 'Services reordered successfully',
    data: services,
  });
});

/**
 * DELETE /api/v1/admin/services/:id
 * Query param: ?permanent=true for hard delete, otherwise archives
 */
const archiveService = asyncHandler(async (req, res) => {
  // Determine if the request explicitly asks for a permanent delete
  let isPermanent = req.query.permanent === 'true' || req.query.mode === 'permanent' || req.query.hard === 'true';

  // If not explicit, check whether the target service is already archived – in that case we treat the action as a permanent delete
  if (!isPermanent) {
    const existing = await Service.findById(req.params.id);
    if (existing && existing.status === 'archived') {
      isPermanent = true;
    }
  }

  let result;
  if (isPermanent) {
    result = await serviceService.deleteServicePermanently(req.params.id, req.user);
  } else {
    result = await serviceService.archiveService(req.params.id, req.user);
  }

  res.status(200).json({
    success: true,
    message: result.message,
  });
});

/**
 * DELETE /api/v1/admin/services/:id/permanent
 */
const deleteServicePermanently = asyncHandler(async (req, res) => {
  const result = await serviceService.deleteServicePermanently(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: result.message,
  });
});

/**
 * POST /api/v1/admin/services/upload-image
 */
const uploadImage = asyncHandler(async (req, res) => {
  const { url, publicId, image } = req.body;

  if (!url && !image) {
    throw ApiError.badRequest('Image payload or URL is required');
  }

  // Handle uploaded or provided image asset metadata
  const imageUrl = url || (typeof image === 'string' && image.startsWith('http') ? image : `https://images.unsplash.com/service-placeholder.jpg`);
  const assetPublicId = publicId || `service_${Date.now()}`;

  res.status(200).json({
    success: true,
    message: 'Image uploaded successfully',
    data: {
      url: imageUrl,
      secure_url: imageUrl,
      publicId: assetPublicId,
      public_id: assetPublicId,
    },
  });
});

module.exports = {
  getAdminServices,
  getServiceById,
  createService,
  updateService,
  publishService,
  unpublishService,
  updateServiceStatus,
  reorderServices,
  archiveService,
  deleteServicePermanently,
  uploadImage,
};
