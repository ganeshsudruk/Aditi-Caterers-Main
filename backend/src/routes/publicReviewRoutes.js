const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const reviewController = require('../controllers/reviewController');

const publicReviewSubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many review submissions from this IP. Please try again later.',
  },
});

router.get('/', reviewController.getPublicReviews);
router.get('/featured', reviewController.getPublicFeaturedReviews);
router.post('/', publicReviewSubmitLimiter, reviewController.submitPublicReview);

module.exports = router;
