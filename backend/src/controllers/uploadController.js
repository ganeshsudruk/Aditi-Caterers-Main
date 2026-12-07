const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const UPLOADS_DIR = path.join(__dirname, '../../uploads');
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const ALLOWED_MIME_EXT = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
};

function hasValidImageMagicBytes(buffer, ext) {
  if (!buffer || buffer.length < 12) return false;
  if (ext === 'png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (ext === 'jpg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === 'webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

exports.uploadImage = asyncHandler(async (req, res) => {
  const { mimeType, data } = req.body || {};

  if (!data || typeof data !== 'string') {
    throw new ApiError(400, 'Image data is required.');
  }

  let resolvedMime = String(mimeType || '').toLowerCase().trim();
  let base64Payload = data.trim();

  const dataUrlMatch = base64Payload.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (dataUrlMatch) {
    resolvedMime = dataUrlMatch[1].toLowerCase();
    base64Payload = dataUrlMatch[2];
  }

  const ext = ALLOWED_MIME_EXT[resolvedMime];
  if (!ext) {
    throw new ApiError(400, 'Unsupported image format. Only PNG, JPG, JPEG, and WebP are allowed.');
  }

  const buffer = Buffer.from(base64Payload, 'base64');
  if (!buffer.length || buffer.length > MAX_FILE_SIZE_BYTES) {
    throw new ApiError(400, 'Image size must be between 1 byte and 5 MB.');
  }

  if (!hasValidImageMagicBytes(buffer, ext)) {
    throw new ApiError(400, 'Invalid or corrupted image file contents.');
  }

  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  const fileName = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.join(UPLOADS_DIR, fileName);
  fs.writeFileSync(targetPath, buffer);

  const url = `/uploads/${fileName}`;

  res.status(201).json(
    new ApiResponse(201, { url, publicId: fileName, size: buffer.length, mimeType: resolvedMime }, 'Image uploaded successfully')
  );
});

exports.deleteImage = asyncHandler(async (req, res) => {
  const publicId = path.basename(String(req.params.publicId || '').trim());
  if (!publicId || !/^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/i.test(publicId)) {
    throw new ApiError(400, 'Invalid image publicId.');
  }

  const targetPath = path.join(UPLOADS_DIR, publicId);
  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
  }

  res.status(200).json(new ApiResponse(200, { deleted: true, publicId }, 'Image deleted successfully'));
});
