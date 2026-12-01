const ApiError = require('../utils/ApiError');
const Package = require('../models/Package');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = parseInt(process.env.PACKAGE_IMAGE_MAX_BYTES, 10) || 5 * 1024 * 1024; // 5MB default

/**
 * Verify actual file magic bytes rather than trusting browser-supplied MIME or extension.
 */
const detectImageTypeFromBuffer = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
};

/**
 * Validate uploaded file or image URL metadata for package image upload endpoint.
 */
const processPackageImageUpload = async ({ file, url, publicId } = {}) => {
  if (file) {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new ApiError(413, `Image file size exceeds maximum limit of ${Math.round(MAX_FILE_SIZE_BYTES / (1024 * 1024))}MB`);
    }

    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new ApiError(415, 'Unsupported image type. Allowed formats: JPEG, PNG, WebP');
    }

    const detectedMime = detectImageTypeFromBuffer(file.buffer);
    if (!detectedMime || !ALLOWED_MIME_TYPES.includes(detectedMime)) {
      throw new ApiError(415, 'File content does not match a supported image format (JPEG, PNG, WebP)');
    }

    const safeName = `package_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const ext = detectedMime === 'image/png' ? 'png' : detectedMime === 'image/webp' ? 'webp' : 'jpg';
    const generatedPublicId = `aditi_caterers/packages/${safeName}`;
    const generatedUrl = url || `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME || 'demo'}/image/upload/${generatedPublicId}.${ext}`;

    return {
      url: generatedUrl,
      secure_url: generatedUrl,
      publicId: generatedPublicId,
      public_id: generatedPublicId,
      mimeType: detectedMime,
      size: file.size,
    };
  }

  if (url) {
    if (typeof url !== 'string' || !/^https?:\/\/.+/i.test(url.trim())) {
      throw new ApiError(400, 'Image URL must be a valid http/https URL');
    }
    const cleanUrl = url.trim();
    const assetPublicId = (publicId && String(publicId).trim()) || `package_${Date.now()}`;
    return {
      url: cleanUrl,
      secure_url: cleanUrl,
      publicId: assetPublicId,
      public_id: assetPublicId,
    };
  }

  throw new ApiError(400, 'An image file or valid image URL is required');
};

/**
 * Check whether an image publicId is still referenced by any other non-deleted package before cleanup.
 */
const isImageReferencedElsewhere = async (publicId, excludePackageId = null) => {
  if (!publicId) return false;
  const query = {
    'image.publicId': publicId,
    deletedAt: null,
  };
  if (excludePackageId) {
    query._id = { $ne: excludePackageId };
  }
  const existing = await Package.findOne(query).select('_id').lean();
  return !!existing;
};

module.exports = {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
  detectImageTypeFromBuffer,
  processPackageImageUpload,
  isImageReferencedElsewhere,
};
