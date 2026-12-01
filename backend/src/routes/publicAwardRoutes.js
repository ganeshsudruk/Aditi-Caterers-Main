const express = require('express');
const router = express.Router();
const awardController = require('../controllers/awardController');

router.get('/featured', awardController.getPublicFeaturedAwards);
router.get('/', awardController.getPublicAwards);

module.exports = router;
