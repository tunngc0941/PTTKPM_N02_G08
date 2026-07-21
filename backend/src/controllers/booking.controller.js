const prisma = require('../prismaClient');

/**
 * POST /api/bookings
 * Mentee chọn khung giờ rảnh để đặt lịch hẹn.
 * Ràng buộc:
 * 1. Chỉ áp dụng với Mentor đã kết nối ACCEPTED.
 * 2. Ngăn chặn Race Condition khi 2 Mentee đặt cùng 1 khung giờ trong cùng thời điểm.
 */
async function createBooking(req, res, next) {
  try {
    const mentee_id = req.user.id;
    const { availability_id, note } = req.body;

    if (!availability_id) {
      return res.status(400).json({
        status: 'error',
        message: 'Vui lòng cung cấp availability_id'
      });
    }

    const availId = parseInt(availability_id, 10);
    if (isNaN(availId)) {
      return res.status(400).json({
        status: 'error',
        message: 'availability_id phải là số nguyên'
      });
    }

    // 1. Kiểm tra khung giờ tồn tại
    const availability = await prisma.availability.findUnique({
      where: { id: availId }
    });

    if (!availability) {
      return res.status(404).json({
        status: 'error',
        message: 'Khung giờ rảnh không tồn tại'
      });
    }

    const mentor_id = availability.mentor_id;

    // 2. Ràng buộc: Chỉ áp dụng với Mentor đã kết nối ACCEPTED
    const connection = await prisma.connection.findFirst({
      where: {
        mentee_id,
        mentor_id,
        status: 'ACCEPTED'
      }
    });

    if (!connection) {
      return res.status(403).json({
        status: 'error',
        message: 'Chỉ áp dụng với Mentor đã kết nối thành công (ACCEPTED)'
      });
    }

    // 3. Xử lý Tranh chấp (Race Condition) bằng Prisma Transaction
    // Thực hiện nguyên tử: Kiểm tra is_booked === false -> Update is_booked = true -> Tạo Booking
    try {
      const result = await prisma.$transaction(async (tx) => {
        // Lấy lại thông tin availability mới nhất trong transaction
        const currentAvail = await tx.availability.findUnique({
          where: { id: availId }
        });

        if (!currentAvail || currentAvail.is_booked) {
          const err = new Error('Khung giờ rảnh này đã được đặt bởi người khác');
          err.statusCode = 409;
          throw err;
        }

        // Cập nhật nguyên tử is_booked thành true
        await tx.availability.update({
          where: { id: availId },
          data: { is_booked: true }
        });

        // Tạo Booking record
        const newBooking = await tx.booking.create({
          data: {
            mentee_id,
            mentor_id,
            availability_id: availId,
            status: 'UPCOMING',
            note: note || ''
          },
          include: {
            availability: true,
            mentor: {
              select: { id: true, email: true }
            },
            mentee: {
              select: { id: true, email: true }
            }
          }
        });

        return newBooking;
      });

      return res.status(201).json({
        status: 'success',
        message: 'Đặt lịch hẹn thành công',
        data: result
      });
    } catch (transactionError) {
      if (transactionError.statusCode === 409) {
        return res.status(409).json({
          status: 'error',
          message: transactionError.message
        });
      }
      throw transactionError;
    }
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/bookings
 * Lấy danh sách lịch hẹn của user đang đăng nhập.
 */
async function getBookings(req, res, next) {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const where = {};
    if (userRole === 'MENTEE') {
      where.mentee_id = userId;
    } else if (userRole === 'MENTOR') {
      where.mentor_id = userId;
    } else if (userRole !== 'ADMIN') {
      // Mặc định lọc theo mentee hoặc mentor
      where.OR = [
        { mentee_id: userId },
        { mentor_id: userId }
      ];
    }

    const bookings = await prisma.booking.findMany({
      where,
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        availability: true,
        mentor: {
          select: {
            id: true,
            email: true,
            mentorProfile: {
              select: { bio: true, average_rating: true }
            }
          }
        },
        mentee: {
          select: {
            id: true,
            email: true
          }
        },
        review: true
      }
    });

    return res.status(200).json({
      status: 'success',
      data: bookings
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/bookings/:id/status
 * Cập nhật trạng thái lịch hẹn (UPCOMING, COMPLETED, CANCELLED).
 */
async function updateBookingStatus(req, res, next) {
  try {
    const bookingId = parseInt(req.params.id, 10);
    const { status } = req.body;

    if (!['UPCOMING', 'COMPLETED', 'CANCELLED'].includes(status)) {
      return res.status(400).json({
        status: 'error',
        message: 'Trạng thái phải là UPCOMING, COMPLETED hoặc CANCELLED'
      });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId }
    });

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Không tìm thấy lịch hẹn'
      });
    }

    // Nếu hủy booking, trả trạng thái availability về false
    const updatedBooking = await prisma.$transaction(async (tx) => {
      if (status === 'CANCELLED' && booking.status !== 'CANCELLED') {
        await tx.availability.update({
          where: { id: booking.availability_id },
          data: { is_booked: false }
        });
      }

      return await tx.booking.update({
        where: { id: bookingId },
        data: { status },
        include: {
          availability: true,
          review: true
        }
      });
    });

    return res.status(200).json({
      status: 'success',
      message: `Cập nhật trạng thái lịch hẹn thành ${status}`,
      data: updatedBooking
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createBooking,
  getBookings,
  updateBookingStatus
};
