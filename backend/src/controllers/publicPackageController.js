const asyncHandler = require('../utils/asyncHandler');
const packageService = require('../services/packageService');

/**
 * GET /api/v1/public/packages
 */
const getPublicPackages = asyncHandler(async (req, res) => {
  const result = await packageService.getPublicPackages(req.query);

  res.status(200).json({
    success: true,
    message: 'Packages fetched successfully',
    data: result.items,
    pagination: result.pagination,
  });
});

/**
 * GET /api/v1/public/packages/featured
 */
const getFeaturedPackages = asyncHandler(async (req, res) => {
  const result = await packageService.getPublicPackages({ ...req.query, featured: true });

  res.status(200).json({
    success: true,
    message: 'Featured packages fetched successfully',
    data: result.items,
    pagination: result.pagination,
  });
});

/**
 * GET /api/v1/public/packages/:slug
 */
const getPublicPackageBySlug = asyncHandler(async (req, res) => {
  const pkg = await packageService.getPublicPackageBySlug(req.params.slug);

  res.status(200).json({
    success: true,
    message: 'Package details fetched successfully',
    data: pkg,
  });
});

module.exports = {
  getPublicPackages,
  getFeaturedPackages,
  getPublicPackageBySlug,
};
