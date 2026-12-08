const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware, roleMiddleware('super_admin', 'admin', 'manager', 'staff'));

router.get('/overview', dashboardController.getDashboardOverview);
router.get('/analytics', dashboardController.getDashboardAnalytics);

module.exports = router;
