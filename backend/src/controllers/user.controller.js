const prisma = require('../prismaClient');
const { logAuditAction } = require('../services/audit.service');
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
        mentorProfile: true,
        menteeProfile: true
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

    await logAuditAction(req, {
      userId: req.user ? req.user.id : null,
      action: 'APPROVE_MENTOR',
      entity: 'User',
      entityId: mentorId,
      details: `Admin approved mentor ${updatedUser.email}`
    });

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
 * PATCH /api/admin/users/:id/reject
 * Rejects a Mentor profile application.
 */
async function rejectMentor(req, res, next) {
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

    const updatedProfile = await prisma.mentorProfile.update({
      where: { userId: mentorId },
      data: { approval_status: 'REJECTED' }
    });

    await logAuditAction(req, {
      userId: req.user ? req.user.id : null,
      action: 'REJECT_MENTOR',
      entity: 'User',
      entityId: mentorId,
      details: `Admin rejected mentor ${targetUser.email}`
    });

    return res.status(200).json({
      status: 'success',
      message: 'Đã từ chối hồ sơ Mentor',
      data: {
        user: targetUser,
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

    await logAuditAction(req, {
      userId: req.user ? req.user.id : null,
      action: 'UPDATE_USER_STATUS',
      entity: 'User',
      entityId: targetUserId,
      details: `Admin changed status of user ${updatedUser.email} to ${status.toUpperCase()}`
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

/**
 * GET /api/users/profile
 * Retrieves current user profile details
 */
async function getProfile(req, res, next) {
  try {
    const userId = req.user ? req.user.id : 1;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        updatedAt: true,
        mentorProfile: {
          include: {
            major: true,
            skills: true
          }
        },
        menteeProfile: {
          include: {
            major: true,
            skills: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'Không tìm thấy người dùng'
      });
    }

    // Get available majors and skills for dropdown selection
    const categories = await prisma.category.findMany();
    const majors = categories.filter(c => c.type === 'MAJOR');
    const skills = categories.filter(c => c.type === 'SKILL');

    return res.status(200).json({
      status: 'success',
      data: {
        user,
        categories: { majors, skills }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/users/profile
 * Updates user profile details (Major, Skills, Bio, MSSV, MaxMentees)
 */
async function updateProfile(req, res, next) {
  try {
    const userId = req.user ? req.user.id : 1;
    const { bio, mssv, majorId, skillIds, maxMentees } = req.body;

    if (majorId !== undefined && (typeof majorId === 'boolean' || isNaN(Number(majorId)))) {
      return res.status(400).json({ status: 'error', message: 'majorId phải là số nguyên hợp lệ' });
    }
    if (skillIds !== undefined && (!Array.isArray(skillIds) || skillIds.some(id => isNaN(Number(id))))) {
      return res.status(400).json({ status: 'error', message: 'skillIds phải là danh sách ID hợp lệ' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { mentorProfile: true, menteeProfile: true }
    });

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'Không tìm thấy người dùng'
      });
    }

    // Process skillIds array if passed
    const skillsConnect = Array.isArray(skillIds)
      ? skillIds.map(id => ({ id: parseInt(id, 10) }))
      : [];

    let updatedProfile;

    if (user.role === 'MENTOR') {
      if (user.mentorProfile) {
        updatedProfile = await prisma.mentorProfile.update({
          where: { userId },
          data: {
            bio: bio !== undefined ? bio : user.mentorProfile.bio,
            mssv: mssv !== undefined ? mssv : user.mentorProfile.mssv,
            maxMentees: maxMentees ? parseInt(maxMentees, 10) : user.mentorProfile.maxMentees,
            majorId: majorId ? parseInt(majorId, 10) : user.mentorProfile.majorId,
            ...(skillsConnect.length > 0 && {
              skills: {
                set: [], // reset existing relations
                connect: skillsConnect
              }
            })
          },
          include: { major: true, skills: true }
        });
      } else {
        updatedProfile = await prisma.mentorProfile.create({
          data: {
            userId,
            bio: bio || 'Hồ sơ người dùng',
            mssv: mssv || 'SV' + userId,
            maxMentees: maxMentees ? parseInt(maxMentees, 10) : 5,
            approval_status: 'APPROVED',
            majorId: majorId ? parseInt(majorId, 10) : undefined,
            ...(skillsConnect.length > 0 && {
              skills: { connect: skillsConnect }
            })
          },
          include: { major: true, skills: true }
        });
      }
    } else {
      // MENTEE
      if (user.menteeProfile) {
        updatedProfile = await prisma.menteeProfile.update({
          where: { userId },
          data: {
            bio: bio !== undefined ? bio : user.menteeProfile.bio,
            mssv: mssv !== undefined ? mssv : user.menteeProfile.mssv,
            majorId: majorId ? parseInt(majorId, 10) : user.menteeProfile.majorId,
            ...(skillsConnect.length > 0 && {
              skills: {
                set: [], // reset existing relations
                connect: skillsConnect
              }
            })
          },
          include: { major: true, skills: true }
        });
      } else {
        updatedProfile = await prisma.menteeProfile.create({
          data: {
            userId,
            bio: bio || 'Hồ sơ người dùng',
            mssv: mssv || 'SV' + userId,
            majorId: majorId ? parseInt(majorId, 10) : undefined,
            ...(skillsConnect.length > 0 && {
              skills: { connect: skillsConnect }
            })
          },
          include: { major: true, skills: true }
        });
      }
    }

    return res.status(200).json({
      status: 'success',
      message: 'Cập nhật hồ sơ thành công',
      data: {
        profile: updatedProfile
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getUsers,
  approveMentor,
  rejectMentor,
  updateUserStatus,
  getProfile,
  updateProfile
};

