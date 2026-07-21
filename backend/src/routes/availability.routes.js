const express = require('express');
const router = express.Router();
const availabilityController = require('../controllers/availability.controller');
const { mockAuth, authorize } = require('../middleware/auth.middleware');

// Mentor thiết lập khung giờ rảnh của mình
router.post('/', mockAuth, authorize(['MENTOR']), availabilityController.createAvailability);

// Lấy danh sách khung giờ rảnh
router.get('/', mockAuth, availabilityController.getAvailabilities);

module.exports = router;
