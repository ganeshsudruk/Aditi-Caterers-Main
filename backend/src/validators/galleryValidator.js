const { body, param } = require('express-validator');
const mongoose = require('mongoose');
const { GALLERY_CATEGORIES } = require('../models/Gallery');

const isValidMongoId = (val) => mongoose.Types.ObjectId.isValid(val);

const createGalleryValidator = [
  body('title.en')
    .exists({ checkFalsy: true })
    .withMessage('English title is required')
    .isString()
    .trim()
    .isLength({ min: 1, max: 120 }),
  body('title.mr').optional().isString().trim().isLength({ max: 120 }),
  body('caption.en').optional().isString().isLength({ max: 500 }),
  body('caption.mr').optional().isString().isLength({ max: 500 }),
  body('altText.en').optional().isString().isLength({ max: 200 }),
  body('altText.mr').optional().isString().isLength({ max: 200 }),
  body('category')
    .optional()
    .isIn(GALLERY_CATEGORIES)
    .withMessage(`Category must be one of: ${GALLERY_CATEGORIES.join(', ')}`),
  body('eventDate').optional({ nullable: true, checkFalsy: true }).isISO8601(),
  body('displayOrder').optional({ nullable: true, checkFalsy: true }).isInt({ min: 0, max: 10000 }),
  body('isFeatured').optional().isBoolean(),
];

const updateGalleryValidator = [
  param('id').custom(isValidMongoId).withMessage('Invalid gallery item ID format'),
  body('title.en').optional().isString().trim().isLength({ min: 1, max: 120 }),
  body('title.mr').optional().isString().trim().isLength({ max: 120 }),
  body('caption.en').optional().isString().isLength({ max: 500 }),
  body('caption.mr').optional().isString().isLength({ max: 500 }),
  body('altText.en').optional().isString().isLength({ max: 200 }),
  body('altText.mr').optional().isString().isLength({ max: 200 }),
  body('category').optional().isIn(GALLERY_CATEGORIES),
  body('eventDate').optional({ nullable: true, checkFalsy: true }).isISO8601(),
  body('displayOrder').optional({ nullable: true, checkFalsy: true }).isInt({ min: 0, max: 10000 }),
  body('isFeatured').optional().isBoolean(),
  body('isActive').optional().isBoolean(),
  body('status').optional().isIn(['draft', 'published', 'unpublished', 'archived']),
];

const galleryIdParamValidator = [
  param('id').custom(isValidMongoId).withMessage('Invalid gallery item ID format'),
];

const reorderGalleryValidator = [
  body().custom((value, { req }) => {
    const list = req.body.items || req.body.orders;
    if (list !== undefined) {
      if (!Array.isArray(list) || list.length === 0) {
        throw new Error('items or orders must be a non-empty array of { id, displayOrder }');
      }
      const seen = new Set();
      for (const entry of list) {
        if (!entry || !isValidMongoId(entry.id)) {
          throw new Error(`Invalid gallery item ID in reorder payload: ${entry?.id}`);
        }
        if (seen.has(String(entry.id))) {
          throw new Error(`Duplicate gallery item ID in reorder payload: ${entry.id}`);
        }
        seen.add(String(entry.id));
        const ord = Number(entry.displayOrder);
        if (!Number.isInteger(ord) || ord < 0 || ord > 10000) {
          throw new Error('displayOrder must be a non-negative integer');
        }
      }
      return true;
    }

    if (req.body.id && req.body.direction) {
      if (!isValidMongoId(req.body.id)) throw new Error('Invalid gallery item ID');
      if (!['up', 'down'].includes(req.body.direction)) throw new Error('direction must be up or down');
      return true;
    }

    throw new Error('Provide either items: [{ id, displayOrder }] or { id, direction }');
  }),
];

module.exports = {
  createGalleryValidator,
  updateGalleryValidator,
  galleryIdParamValidator,
  reorderGalleryValidator,
};
