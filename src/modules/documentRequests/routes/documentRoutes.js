const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');

// Parent Routes
router.post('/documents/request', documentController.requestDocument);
router.get('/documents/my-requests', documentController.getMyRequests);

// Admin Routes
router.get('/admin/document-requests', documentController.getAllRequests);
router.put('/admin/document-request/:id', documentController.updateStatus);

module.exports = router;
