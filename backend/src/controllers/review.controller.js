const prisma = require('../prismaClient');

/**
 * POST /api/reviews
 * Mentee gửi đánh giá sau khi buổi học kết thúc (COMPLETED)
 * Tự động cập nhật điểm rating trung bình của Mentor.
 */
async function createReview(req, res, next) {
  try {
    const mentee_id = req.user.id;
    const { booking_id, rating, comment } = req.body;

    if (!booking_id || rating === undefined) {
      return res.status(400).json({
        status: 'error',
        message: 'Vui lòng cung cấp booking_id và rating (1-5 sao)'
      });
    }

    const bookingId = parseInt(booking_id, 10);
    const ratingValue = parseInt(rating, 10);

    if (isNaN(bookingId) || isNaN(ratingValue)) {
      return res.status(400).json({
        status: 'error',
        message: 'booking_id và rating phải là số'
      });
    }

    if (ratingValue < 1 || ratingValue > 5) {
      return res.status(400).json({
        status: 'error',
        message: 'Rating phải từ 1 đến 5 sao'
      });
    }

    // 1. Kiểm tra Booking tồn tại
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId }
    });

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Không tìm thấy lịch hẹn'
      });
    }

    // 2. Ràng buộc: Kiểm tra Mentee gửi đánh giá có phải là người tham gia buổi học
    if (booking.mentee_id !== mentee_id) {
      return res.status(403).json({
        status: 'error',
        message: 'Bạn không có quyền đánh giá buổi học này'
      });
    }

    // 3. Ràng buộc Nghiệp vụ: Chỉ cho phép đánh giá khi buổi học đã ở trạng thái COMPLETED
    if (booking.status !== 'COMPLETED') {
      return res.status(400).json({
        status: 'error',
        message: 'Chỉ cho phép đánh giá khi buổi học đã ở trạng thái COMPLETED'
      });
    }

    // 4. Kiểm tra buổi học đã được đánh giá chưa
    const existingReview = await prisma.review.findUnique({
      where: { booking_id: bookingId }
    });

    if (existingReview) {
      return res.status(400).json({
        status: 'error',
        message: 'Buổi học này đã được đánh giá trước đó'
      });
    }

    // 5. Thực hiện tạo Review & tự động cập nhật điểm rating trung bình của Mentor trong Transaction
    const mentor_id = booking.mentor_id;

    const result = await prisma.$transaction(async (tx) => {
      // Tạo review mới
      const newReview = await tx.review.create({
        data: {
          booking_id: bookingId,
          mentee_id,
          mentor_id,
          rating: ratingValue,
          comment: comment || ''
        }
      });

      // Tính trung bình cộng rating của Mentor
      const aggregate = await tx.review.aggregate({
        where: { mentor_id },
        _avg: {
          rating: true
        }
      });

      const averageRating = aggregate._avg.rating || 0;
      // Tròn điểm đến 1 chữ số thập phân
      const roundedAvg = Math.round(averageRating * 10) / 10;

      // Cập nhật MentorProfile của Mentor
      await tx.mentorProfile.updateMany({
        where: { userId: mentor_id },
        data: { average_rating: roundedAvg }
      });

      return {
        review: newReview,
        mentor_average_rating: roundedAvg
      };
    });

    return res.status(201).json({
      status: 'success',
      message: 'Gửi đánh giá thành công và đã cập nhật điểm trung bình của Mentor',
      data: result
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createReview
};
