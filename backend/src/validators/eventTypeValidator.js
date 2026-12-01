const { body, param } = require('express-validator');
const mongoose = require('mongoose');

const isValidMongoId = (val) => mongoose.Types.ObjectId.isValid(val);

const createEventTypeValidator = [
  body('name.en')
    .notEmpty()
    .withMessage('English event type name is required')
    .isString()
    .trim()
    .isLength({ max: 120 })
    .withMessage('English event type name must not exceed 120 characters'),
  body('name.mr')
    .notEmpty()
    .withMessage('Marathi event type name is required')
    .isString()
    .trim()
    .isLength({ max: 120 })
    .withMessage('Marathi event type name must not exceed 120 characters'),
  body('displayOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('displayOrder must be a non-negative integer'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

const updateEventTypeValidator = [
  param('id')
    .custom(isValidMongoId)
    .withMessage('Invalid event type ID format'),
  body('name.en')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 120 })
    .withMessage('English event type name must not exceed 120 characters'),
  body('name.mr')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 120 })
    .withMessage('Marathi event type name must not exceed 120 characters'),
  body('displayOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('displayOrder must be a non-negative integer'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

module.exports = {
  createEventTypeValidator,
  updateEventTypeValidator,
};
