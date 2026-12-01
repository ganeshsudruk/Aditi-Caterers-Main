const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const galleryService = require('../services/galleryService');

const getAdminGallery = asyncHandler(async (req, res) => {
  const result = await galleryService.getAdminGallery(req.query);
  res.status(200).json({
    success: true,
    message: 'Gallery items fetched successfully',
    data: { items: result.items, pagination: result.pagination, counts: result.counts },
  });
});

const getGalleryById = asyncHandler(async (req, res) => {
  const photo = await galleryService.getGalleryById(req.params.id);
  res.status(200).json({ success: true, message: 'Gallery item retrieved successfully', data: photo });
});

const createGalleryPhoto = asyncHandler(async (req, res) => {
  const photo = await galleryService.createGalleryItem(req.body, req.file, req.user);
  res.status(201).json({ success: true, message: 'Gallery item created successfully', data: photo });
});

const updateGalleryPhoto = asyncHandler(async (req, res) => {
  const photo = await galleryService.updateGalleryItem(req.params.id, req.body, req.file, req.user);
  res.status(200).json({ success: true, message: 'Gallery item updated successfully', data: photo });
});

const replaceGalleryImage = asyncHandler(async (req, res) => {
  const photo = await galleryService.replaceGalleryImage(
    req.params.id,
    req.file,
    req.body?.image?.url || req.body?.imageUrl,
    req.user
  );
  res.status(200).json({ success: true, message: 'Gallery image replaced successfully', data: photo });
});

const publishGalleryPhoto = asyncHandler(async (req, res) => {
  const photo = await galleryService.publishGalleryItem(req.params.id, req.user);
  res.status(200).json({ success: true, message: 'Gallery item published successfully', data: photo });
});

const unpublishGalleryPhoto = asyncHandler(async (req, res) => {
  const photo = await galleryService.unpublishGalleryItem(req.params.id, req.user);
  res.status(200).json({ success: true, message: 'Gallery item unpublished successfully', data: photo });
});

const archiveGalleryPhoto = asyncHandler(async (req, res) => {
  const photo = await galleryService.archiveGalleryItem(req.params.id, req.user);
  res.status(200).json({ success: true, message: 'Gallery item archived successfully', data: photo });
});

const restoreGalleryPhoto = asyncHandler(async (req, res) => {
  const photo = await galleryService.restoreGalleryItem(req.params.id, req.user);
  res.status(200).json({ success: true, message: 'Gallery item restored as draft', data: photo });
});

const updateGalleryStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!status) throw ApiError.badRequest('Status is required');
  const photo = await galleryService.updateGalleryStatus(req.params.id, status, req.user);
  res.status(200).json({ success: true, message: `Gallery status updated to ${photo.status}`, data: photo });
});

const reorderGallery = asyncHandler(async (req, res) => {
  const result = await galleryService.reorderGalleryItems(req.body, req.user);
  res.status(200).json({ success: true, message: result.message });
});

const deleteGalleryPhoto = asyncHandler(async (req, res) => {
  const result = await galleryService.deleteGalleryItem(req.params.id, req.user);
  res.status(200).json({ success: true, message: result.message });
});

const getPublicGallery = asyncHandler(async (req, res) => {
  const result = await galleryService.getPublicGallery(req.query);
  res.status(200).json({
    success: true,
    message: 'Gallery items fetched successfully',
    data: result.items,
    pagination: result.pagination,
  });
});

const getPublicGalleryCategories = asyncHandler(async (req, res) => {
  const categories = await galleryService.getPublicGalleryCategories();
  res.status(200).json({ success: true, message: 'Gallery categories fetched successfully', data: categories });
});

const getPublicGalleryById = asyncHandler(async (req, res) => {
  const photo = await galleryService.getPublicGalleryById(req.params.id);
  res.status(200).json({ success: true, message: 'Gallery item fetched successfully', data: photo });
});

module.exports = {
  getAdminGallery,
  getGalleryById,
  createGalleryPhoto,
  updateGalleryPhoto,
  replaceGalleryImage,
  publishGalleryPhoto,
  unpublishGalleryPhoto,
  archiveGalleryPhoto,
  restoreGalleryPhoto,
  updateGalleryStatus,
  reorderGallery,
  deleteGalleryPhoto,
  getPublicGallery,
  getPublicGalleryCategories,
  getPublicGalleryById,
};
