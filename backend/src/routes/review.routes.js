const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const { mockAuth, authorize } = require('../middleware/auth.middleware');

// Mentee gửi đánh giá sau khi buổi học kết thúc (COMPLETED)
router.post('/', mockAuth, authorize(['MENTEE']), reviewController.createReview);

module.exports = router;
