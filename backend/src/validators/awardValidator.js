const { body, param } = require('express-validator');
const mongoose = require('mongoose');

const AWARD_CATEGORIES = [
  'catering_excellence',
  'customer_appreciation',
  'event_services',
  'other_recognition',
];

const isValidMongoId = (val) => mongoose.Types.ObjectId.isValid(val);

const createAwardValidator = [
  body('title.en')
    .exists({ checkFalsy: true })
    .withMessage('English award title is required')
    .isString()
    .trim()
    .isLength({ min: 1, max: 150 }),
  body('title.mr').optional().isString().trim().isLength({ max: 150 }),
  body('description.en').optional().isString().isLength({ max: 2000 }),
  body('description.mr').optional().isString().isLength({ max: 2000 }),
  body('issuingOrganization').optional().isString().trim().isLength({ max: 200 }),
  body('recipient').optional().isString().trim().isLength({ max: 150 }),
  body('category')
    .optional()
    .isIn(AWARD_CATEGORIES)
    .withMessage(`Category must be one of: ${AWARD_CATEGORIES.join(', ')}`),
  body('awardDate').optional({ nullable: true, checkFalsy: true }).isISO8601(),
  body('awardYear').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1900, max: 2100 }),
  body('displayOrder').optional({ nullable: true, checkFalsy: true }).isInt({ min: 0, max: 10000 }),
  body('isFeatured').optional().isBoolean(),
];

const updateAwardValidator = [
  param('id').custom(isValidMongoId).withMessage('Invalid award ID format'),
  body('title.en').optional().isString().trim().isLength({ min: 1, max: 150 }),
  body('title.mr').optional().isString().trim().isLength({ max: 150 }),
  body('description.en').optional().isString().isLength({ max: 2000 }),
  body('description.mr').optional().isString().isLength({ max: 2000 }),
  body('issuingOrganization').optional().isString().trim().isLength({ max: 200 }),
  body('recipient').optional().isString().trim().isLength({ max: 150 }),
  body('category').optional().isIn(AWARD_CATEGORIES),
  body('awardDate').optional({ nullable: true, checkFalsy: true }).isISO8601(),
  body('awardYear').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1900, max: 2100 }),
  body('displayOrder').optional({ nullable: true, checkFalsy: true }).isInt({ min: 0, max: 10000 }),
  body('isFeatured').optional().isBoolean(),
  body('status').optional().isIn(['draft', 'published', 'unpublished', 'archived']),
];

const awardIdParamValidator = [
  param('id').custom(isValidMongoId).withMessage('Invalid award ID format'),
];

const reorderAwardsValidator = [
  body().custom((value, { req }) => {
    const list = req.body.items || req.body.orders;
    if (list !== undefined) {
      if (!Array.isArray(list) || list.length === 0) {
        throw new Error('items or orders must be a non-empty array of { id, displayOrder }');
      }
      const seen = new Set();
      for (const entry of list) {
        if (!entry || !isValidMongoId(entry.id)) {
          throw new Error(`Invalid award ID in reorder payload: ${entry?.id}`);
        }
        if (seen.has(String(entry.id))) {
          throw new Error(`Duplicate award ID in reorder payload: ${entry.id}`);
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
      if (!isValidMongoId(req.body.id)) throw new Error('Invalid award ID');
      if (!['up', 'down'].includes(req.body.direction)) throw new Error('direction must be up or down');
      return true;
    }

    throw new Error('Provide either items: [{ id, displayOrder }] or { id, direction }');
  }),
];

module.exports = {
  createAwardValidator,
  updateAwardValidator,
  awardIdParamValidator,
  reorderAwardsValidator,
};
