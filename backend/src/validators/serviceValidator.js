const { body, param, query } = require('express-validator');
const mongoose = require('mongoose');

const isValidMongoId = (val) => mongoose.Types.ObjectId.isValid(val);

const createServiceValidator = [
  body().custom((value, { req }) => {
    const englishTitle = req.body?.title?.en || req.body?.name?.en;
    if (!englishTitle || typeof englishTitle !== 'string' || !englishTitle.trim()) {
      throw new Error('English service title is required');
    }
    if (englishTitle.trim().length > 120) {
      throw new Error('English service title must not exceed 120 characters');
    }
    return true;
  }),
  body('serviceType')
    .optional()
    .isIn(['with_material', 'without_material', 'other'])
    .withMessage('serviceType must be with_material, without_material, or other'),
  body('eventTypes')
    .optional()
    .isArray()
    .withMessage('eventTypes must be an array of event type IDs')
    .custom((ids) => {
      if (Array.isArray(ids)) {
        for (const id of ids) {
          if (!isValidMongoId(id)) {
            throw new Error(`Invalid event type ID: ${id}`);
          }
        }
      }
      return true;
    }),
  body('priceDisplay.enabled')
    .optional()
    .isBoolean()
    .withMessage('priceDisplay.enabled must be a boolean'),
  body('priceDisplay.amount')
    .optional({ checkFalsy: true, nullable: true })
    .isFloat({ min: 0 })
    .withMessage('priceDisplay.amount must be a non-negative number'),
  body('displayOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('displayOrder must be a non-negative integer'),
  body('isFeatured')
    .optional()
    .isBoolean()
    .withMessage('isFeatured must be a boolean'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'unpublished', 'archived'])
    .withMessage('Invalid status value'),
];

const updateServiceValidator = [
  param('id')
    .custom(isValidMongoId)
    .withMessage('Invalid service ID format'),
  body('serviceType')
    .optional()
    .isIn(['with_material', 'without_material', 'other'])
    .withMessage('serviceType must be with_material, without_material, or other'),
  body('eventTypes')
    .optional()
    .isArray()
    .withMessage('eventTypes must be an array of event type IDs')
    .custom((ids) => {
      if (Array.isArray(ids)) {
        for (const id of ids) {
          if (!isValidMongoId(id)) {
            throw new Error(`Invalid event type ID: ${id}`);
          }
        }
      }
      return true;
    }),
  body('priceDisplay.enabled')
    .optional()
    .isBoolean()
    .withMessage('priceDisplay.enabled must be a boolean'),
  body('priceDisplay.amount')
    .optional({ checkFalsy: true, nullable: true })
    .isFloat({ min: 0 })
    .withMessage('priceDisplay.amount must be a non-negative number'),
  body('displayOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('displayOrder must be a non-negative integer'),
  body('isFeatured')
    .optional()
    .isBoolean()
    .withMessage('isFeatured must be a boolean'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'unpublished', 'archived'])
    .withMessage('Invalid status value'),
];

const publishServiceValidator = [
  param('id')
    .custom(isValidMongoId)
    .withMessage('Invalid service ID format'),
];

module.exports = {
  createServiceValidator,
  updateServiceValidator,
  publishServiceValidator,
};
