const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const awardService = require('../services/awardService');

const getAdminAwards = asyncHandler(async (req, res) => {
  const result = await awardService.getAdminAwards(req.query);
  res.status(200).json({
    success: true,
    message: 'Awards fetched successfully',
    data: { items: result.items, pagination: result.pagination, counts: result.counts },
  });
});

const getAwardStats = asyncHandler(async (req, res) => {
  const stats = await awardService.getAwardStats();
  res.status(200).json({ success: true, data: stats });
});

const getAwardById = asyncHandler(async (req, res) => {
  const award = await awardService.getAwardById(req.params.id);
  res.status(200).json({ success: true, data: award });
});

const createAward = asyncHandler(async (req, res) => {
  const award = await awardService.createAward(req.body, req.user);
  res.status(201).json({ success: true, message: 'Award created successfully', data: award });
});

const updateAward = asyncHandler(async (req, res) => {
  const award = await awardService.updateAward(req.params.id, req.body, req.user);
  res.status(200).json({ success: true, message: 'Award updated successfully', data: award });
});

const publishAward = asyncHandler(async (req, res) => {
  const award = await awardService.publishAward(req.params.id, req.user);
  res.status(200).json({ success: true, message: 'Award published successfully', data: award });
});

const unpublishAward = asyncHandler(async (req, res) => {
  const award = await awardService.unpublishAward(req.params.id, req.user);
  res.status(200).json({ success: true, message: 'Award unpublished successfully', data: award });
});

const archiveAward = asyncHandler(async (req, res) => {
  const award = await awardService.archiveAward(req.params.id, req.user);
  res.status(200).json({ success: true, message: 'Award archived successfully', data: award });
});

const restoreAward = asyncHandler(async (req, res) => {
  const award = await awardService.restoreAward(req.params.id, req.user);
  res.status(200).json({ success: true, message: 'Award restored as draft', data: award });
});

const updateAwardStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!status) throw ApiError.badRequest('Status is required');
  const award = await awardService.updateAwardStatus(req.params.id, status, req.user);
  res.status(200).json({ success: true, message: `Award status updated to ${award.status}`, data: award });
});

const reorderAwards = asyncHandler(async (req, res) => {
  const result = await awardService.reorderAwards(req.body, req.user);
  res.status(200).json({ success: true, message: result.message });
});

const deleteAward = asyncHandler(async (req, res) => {
  const result = await awardService.deleteAward(req.params.id, req.user);
  res.status(200).json({ success: true, message: result.message });
});

const getPublicAwards = asyncHandler(async (req, res) => {
  const result = await awardService.getPublicAwards(req.query);
  res.status(200).json({
    success: true,
    message: 'Awards fetched successfully',
    data: result.items,
    pagination: result.pagination,
  });
});

const getPublicFeaturedAwards = asyncHandler(async (req, res) => {
  const result = await awardService.getPublicAwards({ ...req.query, featured: 'true' });
  res.status(200).json({
    success: true,
    message: 'Featured awards fetched successfully',
    data: result.items,
  });
});

module.exports = {
  getAdminAwards,
  getAwardStats,
  getAwardById,
  createAward,
  updateAward,
  publishAward,
  unpublishAward,
  archiveAward,
  restoreAward,
  updateAwardStatus,
  reorderAwards,
  deleteAward,
  getPublicAwards,
  getPublicFeaturedAwards,
};
