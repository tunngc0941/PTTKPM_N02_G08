const prisma = require('../prismaClient');

/**
 * GET /api/admin/users
 * Returns list of users and pending mentors.
 */
async function getUsers(req, res, next) {
  try {
    // Retrieve all users (excluding sensitive password hashes)
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        mentorProfile: true
      },
      orderBy: { createdAt: 'desc' }
    });

    // Retrieve only mentors who are pending approval
    const pendingMentors = await prisma.user.findMany({
      where: {
        role: 'MENTOR',
        mentorProfile: {
          approval_status: 'PENDING'
        }
      },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        mentorProfile: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({
      status: 'success',
      data: {
        users,
        pendingMentors
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/admin/users/:id/approve
 * Approves a Mentor profile.
 */
async function approveMentor(req, res, next) {
  try {
    const mentorId = parseInt(req.params.id, 10);
    if (isNaN(mentorId)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID người dùng không hợp lệ'
      });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: mentorId },
      include: { mentorProfile: true }
    });

    if (!targetUser) {
      return res.status(404).json({
        status: 'error',
        message: 'Không tìm thấy người dùng'
      });
    }

    if (targetUser.role !== 'MENTOR') {
      return res.status(400).json({
        status: 'error',
        message: 'Người dùng này không phải là Mentor'
      });
    }

    if (!targetUser.mentorProfile) {
      return res.status(400).json({
        status: 'error',
        message: 'Mentor này chưa thiết lập hồ sơ cá nhân'
      });
    }

    // Update approval status and activate user account in a transaction
    const [updatedProfile, updatedUser] = await prisma.$transaction([
      prisma.mentorProfile.update({
        where: { userId: mentorId },
        data: { approval_status: 'APPROVED' }
      }),
      prisma.user.update({
        where: { id: mentorId },
        data: { status: 'ACTIVE' }
      })
    ]);

    return res.status(200).json({
      status: 'success',
      message: 'Duyệt hồ sơ Mentor thành công',
      data: {
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          role: updatedUser.role,
          status: updatedUser.status
        },
        profile: updatedProfile
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/admin/users/:id/status
 * Updates user status (PENDING, ACTIVE, BLOCKED).
 * Prevents self-locking or locking other Admin accounts.
 */
async function updateUserStatus(req, res, next) {
  try {
    const targetUserId = parseInt(req.params.id, 10);
    const { status } = req.body;

    if (isNaN(targetUserId)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID người dùng không hợp lệ'
      });
    }

    if (!status || !['PENDING', 'ACTIVE', 'BLOCKED'].includes(status.toUpperCase())) {
      return res.status(400).json({
        status: 'error',
        message: 'Trạng thái không hợp lệ. Phải là PENDING, ACTIVE hoặc BLOCKED'
      });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId }
    });

    if (!targetUser) {
      return res.status(404).json({
        status: 'error',
        message: 'Không tìm thấy người dùng'
      });
    }

    const currentUserId = req.user ? req.user.id : null;

    if (status.toUpperCase() === 'BLOCKED') {
      // 1. Cannot block oneself
      if (targetUserId === currentUserId) {
        return res.status(400).json({
          status: 'error',
          message: 'Bạn không có quyền tự khóa tài khoản của chính mình'
        });
      }

      // 2. Cannot block another admin (or any admin)
      if (targetUser.role === 'ADMIN') {
        return res.status(400).json({
          status: 'error',
          message: 'Bạn không có quyền khóa tài khoản Quản trị viên hệ thống'
        });
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: targetUserId },
      data: { status: status.toUpperCase() },
      select: {
        id: true,
        email: true,
        role: true,
        status: true
      }
    });

    return res.status(200).json({
      status: 'success',
      message: 'Cập nhật trạng thái người dùng thành công',
      data: updatedUser
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getUsers,
  approveMentor,
  updateUserStatus
};
