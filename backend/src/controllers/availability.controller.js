const prisma = require('../prismaClient');

/**
 * POST /api/availabilities
 * Mentor thiết lập khung giờ rảnh của mình.
 */
async function createAvailability(req, res, next) {
  try {
    const mentor_id = req.user.id;
    const { start_time, end_time } = req.body;

    if (!start_time || !end_time) {
      return res.status(400).json({
        status: 'error',
        message: 'Vui lòng cung cấp start_time và end_time'
      });
    }

    const startDate = new Date(start_time);
    const endDate = new Date(end_time);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({
        status: 'error',
        message: 'Định dạng thời gian start_time hoặc end_time không hợp lệ'
      });
    }

    if (startDate >= endDate) {
      return res.status(400).json({
        status: 'error',
        message: 'Thời gian bắt đầu (start_time) phải trước thời gian kết thúc (end_time)'
      });
    }

    if (startDate < new Date()) {
      return res.status(400).json({
        status: 'error',
        message: 'Thời gian rảnh phải ở tương lai'
      });
    }

    const availability = await prisma.availability.create({
      data: {
        mentor_id,
        start_time: startDate,
        end_time: endDate,
        is_booked: false
      }
    });

    return res.status(201).json({
      status: 'success',
      message: 'Tạo khung giờ rảnh thành công',
      data: availability
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/availabilities
 * Xem danh sách khung giờ rảnh (lọc theo mentor_id, is_booked).
 */
async function getAvailabilities(req, res, next) {
  try {
    const { mentor_id, is_booked } = req.query;
    const where = {};

    if (mentor_id) {
      where.mentor_id = parseInt(mentor_id, 10);
    } else if (req.user.role === 'MENTOR') {
      where.mentor_id = req.user.id;
    }

    if (is_booked !== undefined) {
      where.is_booked = is_booked === 'true';
    }

    const availabilities = await prisma.availability.findMany({
      where,
      orderBy: {
        start_time: 'asc'
      },
      include: {
        mentor: {
          select: {
            id: true,
            email: true,
            mentorProfile: {
              select: {
                bio: true,
                average_rating: true
              }
            }
          }
        }
      }
    });

    return res.status(200).json({
      status: 'success',
      data: availabilities
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createAvailability,
  getAvailabilities
};
