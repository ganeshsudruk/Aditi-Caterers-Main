const express = require('express');
const router = express.Router();

// Health check route
const healthRoutes = require('./healthRoutes');
router.use('/', healthRoutes);

// Authentication routes
const authRoutes = require('./authRoutes');
router.use('/auth', authRoutes);
router.use('/admin/auth', authRoutes); // Backwards-compatible mount for frontend

// Booking routes
const bookingRoutes = require('./bookingRoutes');
const adminBookingRoutes = require('./adminBookingRoutes');
router.use('/bookings', bookingRoutes);
router.use('/enquiries', bookingRoutes); // Public enquiry alias for frontend compatibility
router.use('/admin/bookings', adminBookingRoutes);

// Menu routes (Public & Admin)
const publicMenuRoutes = require('./publicMenuRoutes');
const menuItemRoutes = require('./menuItemRoutes');
const menuCategoryRoutes = require('./menuCategoryRoutes');
router.use('/public/menu', publicMenuRoutes);
router.use('/public/menu-categories', (req, res, next) => {
  req.url = '/categories';
  publicMenuRoutes(req, res, next);
});
router.use('/menu', publicMenuRoutes); // Direct public menu mount
router.use('/admin/menu/categories', menuCategoryRoutes);
router.use('/admin/menu/items', menuItemRoutes);
router.use('/admin/menu-categories', menuCategoryRoutes);
router.use('/admin/menu', menuItemRoutes);

// Services routes (Public & Admin) & Event Types
const publicServiceRoutes = require('./publicServiceRoutes');
const publicServiceController = require('../controllers/publicServiceController');
const serviceRoutes = require('./serviceRoutes');
const eventTypeRoutes = require('./eventTypeRoutes');

router.use('/public/services', publicServiceRoutes);
router.use('/services', publicServiceRoutes); // Direct public service mount
router.get('/public/service-types', publicServiceController.getPublicServiceTypes);
router.get('/service-types', publicServiceController.getPublicServiceTypes);
router.get('/public/event-types', publicServiceController.getPublicEventTypes);
router.get('/event-types', publicServiceController.getPublicEventTypes);

router.use('/admin/services', serviceRoutes);
router.use('/admin/event-types', eventTypeRoutes);

// Other feature routes
const publicAwardRoutes = require('./publicAwardRoutes');
const awardRoutes = require('./awardRoutes');
const customerRoutes = require('./customerRoutes');
const publicGalleryRoutes = require('./publicGalleryRoutes');
const galleryRoutes = require('./galleryRoutes');
const publicPackageRoutes = require('./publicPackageRoutes');
const packageRoutes = require('./packageRoutes');
const quotationRoutes = require('./quotationRoutes');
const reportRoutes = require('./reportRoutes');
const reviewRoutes = require('./reviewRoutes');
const publicReviewRoutes = require('./publicReviewRoutes');
const settingRoutes = require('./settingRoutes');
const uploadRoutes = require('./uploadRoutes');
const dashboardRoutes = require('./dashboardRoutes');

// Public & Admin gallery routes (mount /gallery/admin before public /gallery/:id)
router.use('/gallery/admin', galleryRoutes);
router.use('/admin/gallery', galleryRoutes);
router.use('/public/gallery', publicGalleryRoutes);
router.use('/gallery', publicGalleryRoutes);

// Public packages routes
router.use('/public/packages', publicPackageRoutes);
router.use('/packages', publicPackageRoutes);

// Public awards routes
router.use('/public/awards', publicAwardRoutes);
router.use('/awards', publicAwardRoutes);

// Public reviews routes
router.use('/public/reviews', publicReviewRoutes);
router.use('/reviews', publicReviewRoutes);

// Feature prefixes
router.use('/admin/awards', awardRoutes);
router.use('/admin/customers', customerRoutes);
router.use('/admin/packages', packageRoutes);
router.use('/admin/quotations', quotationRoutes);
router.use('/admin/reports', reportRoutes);
router.use('/admin/reviews', reviewRoutes);
router.use('/admin/website-settings', settingRoutes);
router.use('/website-settings', settingRoutes);
router.use('/admin/upload', uploadRoutes);
router.use('/admin/dashboard', dashboardRoutes);

module.exports = router;
