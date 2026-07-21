const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { mockAuth, authorize } = require('../middleware/auth.middleware');

// Mentee chọn khung giờ rảnh để đặt lịch hẹn
router.post('/', mockAuth, authorize(['MENTEE']), bookingController.createBooking);

// Lấy danh sách lịch hẹn của user đang đăng nhập
router.get('/', mockAuth, bookingController.getBookings);

// Cập nhật trạng thái lịch hẹn (COMPLETED, CANCELLED)
router.patch('/:id/status', mockAuth, bookingController.updateBookingStatus);

module.exports = router;
