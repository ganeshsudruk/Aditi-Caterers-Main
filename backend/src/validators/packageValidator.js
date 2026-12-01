const { body, param } = require('express-validator');
const mongoose = require('mongoose');

const isValidMongoId = (val) => mongoose.Types.ObjectId.isValid(val);

const validateGuestCountRules = (guestCount) => {
  if (!guestCount || typeof guestCount !== 'object') return true;
  const { min, max, fixed } = guestCount;
  if (min !== undefined && min !== null && min !== '') {
    const n = Number(min);
    if (!Number.isInteger(n) || n < 1) {
      throw new Error('guestCount.min must be a positive integer');
    }
  }
  if (max !== undefined && max !== null && max !== '') {
    const n = Number(max);
    if (!Number.isInteger(n) || n < 1) {
      throw new Error('guestCount.max must be a positive integer');
    }
  }
  if (fixed !== undefined && fixed !== null && fixed !== '') {
    const n = Number(fixed);
    if (!Number.isInteger(n) || n < 1) {
      throw new Error('guestCount.fixed must be a positive integer');
    }
  }
  if (min !== undefined && max !== undefined && min !== null && max !== null && min !== '' && max !== '') {
    if (Number(min) > Number(max)) {
      throw new Error('Minimum guest count cannot be greater than maximum guest count');
    }
  }
  return true;
};

const validatePricingRules = (pricingObj, label = 'pricing') => {
  if (!pricingObj || typeof pricingObj !== 'object') return true;
  if (pricingObj.amount !== undefined && pricingObj.amount !== null && pricingObj.amount !== '') {
    const num = Number(pricingObj.amount);
    if (!Number.isFinite(num) || num < 0) {
      throw new Error(`${label}.amount must be a finite non-negative number`);
    }
  }
  if (pricingObj.currency !== undefined && pricingObj.currency !== null && pricingObj.currency !== '') {
    if (typeof pricingObj.currency !== 'string' || !/^[A-Z]{3}$/.test(pricingObj.currency.trim())) {
      throw new Error(`${label}.currency must be an approved 3-letter currency code (e.g. INR)`);
    }
  }
  if (pricingObj.priceType !== undefined && pricingObj.priceType !== null && pricingObj.priceType !== '') {
    if (!['fixed', 'starting_from', 'indicative'].includes(pricingObj.priceType)) {
      throw new Error(`${label}.priceType must be fixed, starting_from, or indicative`);
    }
  }
  return true;
};

const validateMenuItemsArray = (menuItems) => {
  if (menuItems === undefined) return true;
  if (!Array.isArray(menuItems)) {
    throw new Error('menuItems must be an array');
  }
  if (menuItems.length > 100) {
    throw new Error('menuItems cannot exceed 100 entries');
  }
  for (const entry of menuItems) {
    if (entry && entry.menuItem && !isValidMongoId(entry.menuItem)) {
      throw new Error(`Invalid menuItem reference ID: ${entry.menuItem}`);
    }
    if (entry?.quantity?.value !== undefined && entry.quantity.value !== null) {
      const q = Number(entry.quantity.value);
      if (!Number.isFinite(q) || q < 0) {
        throw new Error('Menu item quantity value must be a finite non-negative number');
      }
    }
  }
  return true;
};

const validateChoiceGroupsArray = (choiceGroups) => {
  if (choiceGroups === undefined) return true;
  if (!Array.isArray(choiceGroups)) {
    throw new Error('choiceGroups must be an array');
  }
  if (choiceGroups.length > 20) {
    throw new Error('choiceGroups cannot exceed 20 groups');
  }
  for (const group of choiceGroups) {
    if (group?.selectionType && !['one', 'multiple', 'all_included'].includes(group.selectionType)) {
      throw new Error('choiceGroups.selectionType must be one, multiple, or all_included');
    }
    if (group?.options && Array.isArray(group.options)) {
      for (const opt of group.options) {
        if (opt?.menuItem && !isValidMongoId(opt.menuItem)) {
          throw new Error(`Invalid menuItem reference ID in choiceGroup: ${opt.menuItem}`);
        }
      }
    }
  }
  return true;
};

const createPackageValidator = [
  body('name.en')
    .exists({ checkFalsy: true })
    .withMessage('English package name is required')
    .isString()
    .trim()
    .isLength({ min: 1, max: 120 })
    .withMessage('English package name must be between 1 and 120 characters'),
  body('name.mr')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 120 })
    .withMessage('Marathi package name must not exceed 120 characters'),
  body('shortDescription.en').optional().isString().isLength({ max: 300 }),
  body('shortDescription.mr').optional().isString().isLength({ max: 300 }),
  body('description.en').optional().isString().isLength({ max: 2000 }),
  body('description.mr').optional().isString().isLength({ max: 2000 }),
  body('terms.en').optional().isString().isLength({ max: 2000 }),
  body('terms.mr').optional().isString().isLength({ max: 2000 }),
  body('guestCount').optional().custom(validateGuestCountRules),
  body('pricing').optional().custom((val) => validatePricingRules(val, 'pricing')),
  body('price').optional().custom((val) => validatePricingRules(val, 'price')),
  body('menuItems').optional().custom(validateMenuItemsArray),
  body('choiceGroups').optional().custom(validateChoiceGroupsArray),
  body('serviceTypes')
    .optional()
    .isArray({ max: 10 })
    .withMessage('serviceTypes must be an array')
    .custom((types) => {
      for (const t of types) {
        if (!['with_material', 'without_material', 'other'].includes(t)) {
          throw new Error(`Invalid serviceType: ${t}`);
        }
      }
      return true;
    }),
  body('eventTypes')
    .optional()
    .isArray({ max: 30 })
    .withMessage('eventTypes must be an array'),
  body('displayOrder')
    .optional()
    .isInt({ min: 0, max: 10000 })
    .withMessage('displayOrder must be an integer between 0 and 10000'),
  body('isFeatured').optional().isBoolean().withMessage('isFeatured must be a boolean'),
  body('featured').optional().isBoolean().withMessage('featured must be a boolean'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

const updatePackageValidator = [
  param('id').custom(isValidMongoId).withMessage('Invalid package ID format'),
  body('name.en')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 120 })
    .withMessage('English package name must be between 1 and 120 characters'),
  body('name.mr')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 120 })
    .withMessage('Marathi package name must not exceed 120 characters'),
  body('shortDescription.en').optional().isString().isLength({ max: 300 }),
  body('shortDescription.mr').optional().isString().isLength({ max: 300 }),
  body('description.en').optional().isString().isLength({ max: 2000 }),
  body('description.mr').optional().isString().isLength({ max: 2000 }),
  body('terms.en').optional().isString().isLength({ max: 2000 }),
  body('terms.mr').optional().isString().isLength({ max: 2000 }),
  body('guestCount').optional().custom(validateGuestCountRules),
  body('pricing').optional().custom((val) => validatePricingRules(val, 'pricing')),
  body('price').optional().custom((val) => validatePricingRules(val, 'price')),
  body('menuItems').optional().custom(validateMenuItemsArray),
  body('choiceGroups').optional().custom(validateChoiceGroupsArray),
  body('serviceTypes')
    .optional()
    .isArray({ max: 10 })
    .custom((types) => {
      for (const t of types) {
        if (!['with_material', 'without_material', 'other'].includes(t)) {
          throw new Error(`Invalid serviceType: ${t}`);
        }
      }
      return true;
    }),
  body('eventTypes').optional().isArray({ max: 30 }),
  body('displayOrder')
    .optional()
    .isInt({ min: 0, max: 10000 })
    .withMessage('displayOrder must be an integer between 0 and 10000'),
  body('isFeatured').optional().isBoolean(),
  body('featured').optional().isBoolean(),
  body('isActive').optional().isBoolean(),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'unpublished', 'archived'])
    .withMessage('Invalid package status'),
];

const publishPackageValidator = [
  param('id').custom(isValidMongoId).withMessage('Invalid package ID format'),
];

const reorderPackagesValidator = [
  body().custom((value, { req }) => {
    const list = req.body.items || req.body.orders;
    if (list !== undefined) {
      if (!Array.isArray(list) || list.length === 0) {
        throw new Error('items must be a non-empty array of { id, displayOrder }');
      }
      const seenIds = new Set();
      for (const entry of list) {
        if (!entry || !isValidMongoId(entry.id)) {
          throw new Error(`Invalid package ID in reorder payload: ${entry?.id}`);
        }
        if (seenIds.has(String(entry.id))) {
          throw new Error(`Duplicate package ID in reorder payload: ${entry.id}`);
        }
        seenIds.add(String(entry.id));
        const order = Number(entry.displayOrder);
        if (!Number.isInteger(order) || order < 0 || order > 10000) {
          throw new Error('displayOrder must be a valid non-negative integer');
        }
      }
      return true;
    }

    if (req.body.id && req.body.direction) {
      if (!isValidMongoId(req.body.id)) {
        throw new Error('Invalid package ID');
      }
      if (!['up', 'down'].includes(req.body.direction)) {
        throw new Error('direction must be up or down');
      }
      return true;
    }

    throw new Error('Provide either items: [{ id, displayOrder }] or { id, direction }');
  }),
];

module.exports = {
  createPackageValidator,
  updatePackageValidator,
  publishPackageValidator,
  reorderPackagesValidator,
};
