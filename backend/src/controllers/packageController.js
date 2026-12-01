const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const packageService = require('../services/packageService');
const packageImageService = require('../services/packageImageService');

/**
 * GET /api/v1/admin/packages
 */
const getAdminPackages = asyncHandler(async (req, res) => {
  const result = await packageService.getAdminPackages(req.query);

  res.status(200).json({
    success: true,
    message: 'Packages fetched successfully',
    data: {
      items: result.items,
      pagination: result.pagination,
      counts: result.counts,
    },
  });
});

/**
 * GET /api/v1/admin/packages/:id
 */
const getPackageById = asyncHandler(async (req, res) => {
  const pkg = await packageService.getAdminPackageById(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Package retrieved successfully',
    data: pkg,
  });
});

/**
 * POST /api/v1/admin/packages
 */
const createPackage = asyncHandler(async (req, res) => {
  const pkg = await packageService.createPackage(req.body, req.user);

  res.status(201).json({
    success: true,
    message: 'Package created successfully in draft status',
    data: pkg,
  });
});

/**
 * PUT / PATCH /api/v1/admin/packages/:id
 */
const updatePackage = asyncHandler(async (req, res) => {
  const pkg = await packageService.updatePackage(req.params.id, req.body, req.user);

  res.status(200).json({
    success: true,
    message: 'Package updated successfully',
    data: pkg,
  });
});

/**
 * PATCH /api/v1/admin/packages/:id/publish
 */
const publishPackage = asyncHandler(async (req, res) => {
  const pkg = await packageService.publishPackage(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: 'Package published successfully',
    data: pkg,
  });
});

/**
 * PATCH /api/v1/admin/packages/:id/unpublish
 */
const unpublishPackage = asyncHandler(async (req, res) => {
  const pkg = await packageService.unpublishPackage(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: 'Package unpublished successfully',
    data: pkg,
  });
});

/**
 * PATCH /api/v1/admin/packages/:id/status
 */
const updatePackageStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!status) {
    throw ApiError.badRequest('Status is required');
  }

  const pkg = await packageService.updatePackageStatus(req.params.id, status, req.user);

  res.status(200).json({
    success: true,
    message: `Package status updated to ${status}`,
    data: pkg,
  });
});

/**
 * DELETE /api/v1/admin/packages/:id
 */
const archivePackage = asyncHandler(async (req, res) => {
  const permanent = req.query.permanent === 'true';
  const result = await packageService.archivePackage(req.params.id, req.user, { permanent });

  res.status(200).json({
    success: true,
    message: result.message,
    data: result.data,
  });
});

/**
 * DELETE /api/v1/admin/packages/:id/permanent
 */
const deletePackagePermanently = asyncHandler(async (req, res) => {
  const result = await packageService.deletePackagePermanently(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: result.message,
    data: null,
  });
});

/**
 * PATCH /api/v1/admin/packages/reorder
 */
const reorderPackages = asyncHandler(async (req, res) => {
  const result = await packageService.reorderPackages(req.body, req.user);

  res.status(200).json({
    success: true,
    message: result.message,
  });
});

/**
 * POST /api/v1/admin/packages/upload-image
 */
const uploadPackageImage = asyncHandler(async (req, res) => {
  const result = await packageImageService.processPackageImageUpload({
    file: req.file,
    url: req.body?.url || req.body?.image,
    publicId: req.body?.publicId,
  });

  res.status(200).json({
    success: true,
    message: 'Package image uploaded successfully',
    data: result,
  });
});

module.exports = {
  getAdminPackages,
  getPackageById,
  createPackage,
  updatePackage,
  publishPackage,
  unpublishPackage,
  updatePackageStatus,
  archivePackage,
  deletePackagePermanently,
  reorderPackages,
  uploadPackageImage,
};
