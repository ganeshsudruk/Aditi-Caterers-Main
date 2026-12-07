const express = require('express');
const router = express.Router();
const settingController = require('../controllers/settingController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Public settings endpoint
router.get('/public', settingController.getPublicSettings);

// Protected admin endpoints
router.use(authMiddleware, roleMiddleware('super_admin', 'admin'));

router.get('/', settingController.getAdminSettings);
router.put('/', settingController.updateAdminSettings);
router.put('/general', settingController.updateSettingsSection('general'));
router.put('/business', settingController.updateSettingsSection('business'));
router.put('/contact', settingController.updateSettingsSection('contact'));
router.put('/branding', settingController.updateSettingsSection('branding'));
router.put('/homepage', settingController.updateSettingsSection('homepage'));
router.put('/footer', settingController.updateSettingsSection('footer'));
router.put('/social-links', settingController.updateSettingsSection('socialLinks'));
router.put('/language', settingController.updateLanguageSettings);
router.put('/seo', settingController.updateSettingsSection('seo'));
router.put('/enquiry', settingController.updateSettingsSection('enquiry'));
router.put('/notifications', settingController.updateSettingsSection('notifications'));

router.post('/preview', settingController.previewSettings);
router.post('/publish', settingController.publishSettings);
router.post('/reset', settingController.resetSettingsSection);
router.get('/history', settingController.getSettingsHistory);

module.exports = router;
