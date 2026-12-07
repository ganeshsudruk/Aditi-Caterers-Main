const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const uploadRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many upload requests. Please try again later.',
  },
});

router.use(authMiddleware, roleMiddleware('super_admin', 'admin', 'editor'));

router.post('/image', uploadRateLimiter, uploadController.uploadImage);
router.delete('/image/:publicId', uploadController.deleteImage);

module.exports = router;
