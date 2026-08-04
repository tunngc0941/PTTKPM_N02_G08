const prisma = require('../prismaClient');

/**
 * POST /api/connections/request
 * Mentee sends a connection request with a message to a Mentor.
 */
async function requestConnection(req, res, next) {
  try {
    const { mentor_id, message } = req.body;
    const menteeId = req.user.id;

    // Enforce role check
    if (req.user.role !== 'MENTEE') {
      return res.status(403).json({
        status: 'error',
        message: 'Chỉ Mentee mới có quyền gửi yêu cầu kết nối'
      });
    }

    if (!mentor_id) {
      return res.status(400).json({
        status: 'error',
        message: 'ID Mentor là bắt buộc'
      });
    }

    const mentorIdParsed = parseInt(mentor_id, 10);
    if (isNaN(mentorIdParsed)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID Mentor không hợp lệ'
      });
    }

    // Check if target is an active, approved mentor
    const mentor = await prisma.user.findFirst({
      where: {
        id: mentorIdParsed,
        role: 'MENTOR',
        status: 'ACTIVE',
        mentorProfile: {
          approval_status: 'APPROVED'
        }
      },
      include: {
        mentorProfile: true
      }
    });

    if (!mentor) {
      return res.status(404).json({
        status: 'error',
        message: 'Mentor không tồn tại hoặc chưa được kích hoạt'
      });
    }

    // Check for existing pending or accepted connections between this mentee and mentor
    const existingConnection = await prisma.connection.findFirst({
      where: {
        mentee_id: menteeId,
        mentor_id: mentorIdParsed,
        status: {
          in: ['PENDING', 'ACCEPTED']
        }
      }
    });

    if (existingConnection) {
      return res.status(400).json({
        status: 'error',
        message: 'Bạn đã gửi yêu cầu kết nối hoặc đã kết nối với Mentor này rồi'
      });
    }

    // Business Rule 1: Mentee can only send at most 3 requests with status PENDING at the same time
    const pendingCount = await prisma.connection.count({
      where: {
        mentee_id: menteeId,
        status: 'PENDING'
      }
    });

    if (pendingCount >= 3) {
      return res.status(400).json({
        status: 'error',
        message: 'Bạn chỉ được gửi tối đa 3 yêu cầu kết nối ở trạng thái chờ duyệt'
      });
    }

    // Business Rule 2: Cannot send request if the Mentor has already reached their maximum number of Mentees
    const acceptedCount = await prisma.connection.count({
      where: {
        mentor_id: mentorIdParsed,
        status: 'ACCEPTED'
      }
    });

    const maxMentees = mentor.mentorProfile ? mentor.mentorProfile.maxMentees : 3;
    if (acceptedCount >= maxMentees) {
      return res.status(400).json({
        status: 'error',
        message: 'Mentor đã nhận đủ số lượng Mentee tối đa'
      });
    }

    // Create Connection
    const newConnection = await prisma.connection.create({
      data: {
        mentee_id: menteeId,
        mentor_id: mentorIdParsed,
        message: message ? message.trim() : null,
        status: 'PENDING'
      }
    });

    return res.status(201).json({
      status: 'success',
      message: 'Gửi yêu cầu kết nối thành công',
      data: newConnection
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/connections/my-requests
 * Retrieves connection requests list for current Mentor or Mentee.
 */
async function getMyRequests(req, res, next) {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    if (role === 'MENTEE') {
      const requests = await prisma.connection.findMany({
        where: {
          mentee_id: userId
        },
        include: {
          mentor: {
            select: {
              id: true,
              email: true,
              mentorProfile: {
                select: {
                  mssv: true,
                  bio: true,
                  major: {
                    select: {
                      id: true,
                      name: true
                    }
                  }
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return res.status(200).json({
        status: 'success',
        data: requests
      });
    } else if (role === 'MENTOR') {
      const requests = await prisma.connection.findMany({
        where: {
          mentor_id: userId
        },
        include: {
          mentee: {
            select: {
              id: true,
              email: true,
              menteeProfile: {
                select: {
                  mssv: true,
                  bio: true,
                  major: { select: { id: true, name: true } }
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return res.status(200).json({
        status: 'success',
        data: requests
      });
    } else {
      return res.status(403).json({
        status: 'error',
        message: 'Bạn không có quyền xem yêu cầu kết nối'
      });
    }
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/connections/:id/respond
 * Mentor accepts or rejects connection request.
 */
async function respondConnection(req, res, next) {
  try {
    const connectionId = parseInt(req.params.id, 10);
    const { status, reject_reason } = req.body;
    const mentorId = req.user.id;

    if (req.user.role !== 'MENTOR') {
      return res.status(403).json({
        status: 'error',
        message: 'Chỉ Mentor mới có quyền phản hồi yêu cầu kết nối'
      });
    }

    if (isNaN(connectionId)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID yêu cầu kết nối không hợp lệ'
      });
    }

    if (!status || !['ACCEPTED', 'REJECTED'].includes(status.toUpperCase())) {
      return res.status(400).json({
        status: 'error',
        message: 'Trạng thái phản hồi không hợp lệ. Phải là ACCEPTED hoặc REJECTED'
      });
    }

    const targetStatus = status.toUpperCase();

    // Find the connection request
    const connection = await prisma.connection.findUnique({
      where: { id: connectionId },
      include: {
        mentor: {
          include: {
            mentorProfile: true
          }
        }
      }
    });

    if (!connection) {
      return res.status(404).json({
        status: 'error',
        message: 'Không tìm thấy yêu cầu kết nối'
      });
    }

    // Check if current user is the mentor of this connection
    if (connection.mentor_id !== mentorId) {
      return res.status(403).json({
        status: 'error',
        message: 'Bạn không có quyền phản hồi yêu cầu kết nối của người khác'
      });
    }

    // Verify current status is PENDING
    if (connection.status !== 'PENDING') {
      return res.status(400).json({
        status: 'error',
        message: 'Yêu cầu kết nối này đã được xử lý trước đó'
      });
    }

    let updatedConnection;

    if (targetStatus === 'ACCEPTED') {
      // Re-verify capacity constraint
      const acceptedCount = await prisma.connection.count({
        where: {
          mentor_id: mentorId,
          status: 'ACCEPTED'
        }
      });

      const maxMentees = connection.mentor.mentorProfile ? connection.mentor.mentorProfile.maxMentees : 3;

      if (acceptedCount >= maxMentees) {
        return res.status(400).json({
          status: 'error',
          message: 'Bạn đã đạt số lượng Mentee tối đa có thể hướng dẫn'
        });
      }

      updatedConnection = await prisma.connection.update({
        where: { id: connectionId },
        data: {
          status: 'ACCEPTED',
          reject_reason: null
        }
      });
    } else {
      // REJECTED status
      updatedConnection = await prisma.connection.update({
        where: { id: connectionId },
        data: {
          status: 'REJECTED',
          reject_reason: reject_reason ? reject_reason.trim() : null
        }
      });
    }

    return res.status(200).json({
      status: 'success',
      message: `Đã ${targetStatus === 'ACCEPTED' ? 'chấp nhận' : 'từ chối'} yêu cầu kết nối`,
      data: updatedConnection
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  requestConnection,
  getMyRequests,
  respondConnection
};
