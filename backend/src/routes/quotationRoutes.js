const express = require('express');
const router = express.Router();
const quotationController = require('../controllers/quotationController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Protect all admin quotation routes
router.use(authMiddleware, roleMiddleware('super_admin', 'admin'));

// Admin quotation routes
router.get('/stats', quotationController.getQuotationStats);
router.get('/', quotationController.getAdminQuotations);
router.post('/', quotationController.createQuotation);
router.post('/from-enquiry', quotationController.createFromEnquiry);
router.post('/from-enquiry/:enquiryId', quotationController.createFromEnquiry);
router.get('/:id', quotationController.getQuotationById);
router.put('/:id', quotationController.updateQuotation);
router.patch('/:id/issue', quotationController.issueQuotation);
router.post('/:id/revision', quotationController.createRevision);
router.post('/:id/revisions', quotationController.createRevision);
router.patch('/:id/status', quotationController.updateQuotationStatus);
router.post('/:id/response', quotationController.recordCustomerResponse);
router.delete('/:id', quotationController.deleteQuotation);

module.exports = router;
