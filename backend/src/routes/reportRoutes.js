const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const exportRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many report export requests. Please try again shortly.',
    error: { code: 'RATE_LIMIT_EXCEEDED' },
  },
});

// Protect all admin report routes
router.use(authMiddleware, roleMiddleware('super_admin', 'admin'));

// Report summary & tabular endpoints
router.get('/overview', reportController.getOverviewReport);
router.get('/quotations', reportController.getQuotationReport);
router.get('/bookings', reportController.getBookingReport);
router.get('/enquiries', reportController.getEnquiryReport);
router.get('/customers', reportController.getCustomerReport);
router.get('/services', reportController.getServicesReport);
router.get('/packages', reportController.getPackagesReport);
router.get('/content', reportController.getContentReport);

// CSV export endpoints
router.get('/enquiries/export', exportRateLimiter, reportController.exportEnquiriesCsv);
router.get('/bookings/export', exportRateLimiter, reportController.exportBookingsCsv);
router.get('/quotations/export', exportRateLimiter, reportController.exportQuotationsCsv);
router.get('/customers/export', exportRateLimiter, reportController.exportCustomersCsv);

module.exports = router;
