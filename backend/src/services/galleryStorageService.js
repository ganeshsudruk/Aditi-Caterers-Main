const ApiError = require('../utils/ApiError');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = parseInt(process.env.GALLERY_MAX_FILE_SIZE, 10) || 5 * 1024 * 1024;

const detectImageTypeFromBuffer = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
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
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return 'image/webp';
  }
  return null;
};

const validateAndPrepareGalleryImage = async ({ file, imageUrl, publicId } = {}) => {
  if (file) {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new ApiError(
        413,
        `Gallery image size exceeds limit of ${Math.round(MAX_FILE_SIZE_BYTES / (1024 * 1024))}MB`
      );
    }
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new ApiError(415, 'Unsupported image type. Allowed formats: JPEG, PNG, WebP');
    }
    const detected = detectImageTypeFromBuffer(file.buffer);
    if (!detected || !ALLOWED_MIME_TYPES.includes(detected)) {
      throw new ApiError(415, 'Invalid image file content. SVG and non-image files are not permitted');
    }
    const format = detected === 'image/png' ? 'png' : detected === 'image/webp' ? 'webp' : 'jpg';
    const generatedPublicId = `aditi_caterers/gallery/gal_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const url =
      imageUrl ||
      `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME || 'demo'}/image/upload/${generatedPublicId}.${format}`;
    return { url, publicId: generatedPublicId, format, bytes: file.size };
  }

  if (imageUrl) {
    const trimmed = String(imageUrl).trim();
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      throw new ApiError(400, 'Image URL must be a valid http/https URL');
    }
    return { url: trimmed, publicId: (publicId && String(publicId).trim()) || '' };
  }

  throw new ApiError(400, 'A valid image file or image URL is required');
};

const deleteStoredImageAsset = async (publicId) => {
  if (!publicId || !String(publicId).trim()) return { skipped: true };
  return { deleted: true, publicId };
};

module.exports = {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
  detectImageTypeFromBuffer,
  validateAndPrepareGalleryImage,
  deleteStoredImageAsset,
};
