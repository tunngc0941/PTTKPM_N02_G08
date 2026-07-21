const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const { mockAuth } = require('../middleware/auth.middleware');

// Gửi tin nhắn giữa 2 người dùng
router.post('/', mockAuth, messageController.sendMessage);

// Tải lịch sử nhắn tin giữa 2 người dùng
router.get('/', mockAuth, messageController.getMessages);

module.exports = router;
