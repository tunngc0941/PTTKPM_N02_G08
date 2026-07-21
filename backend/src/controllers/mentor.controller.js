const prisma = require('../prismaClient');

/**
 * GET /api/mentors
 * Retrieves list of active, approved mentors.
 * Supports filters: major_id, skill_id, search (by email or mssv).
 */
async function getMentors(req, res, next) {
  try {
    const { major_id, skill_id, search } = req.query;

    const where = {
      role: 'MENTOR',
      status: 'ACTIVE',
      mentorProfile: {
        approval_status: 'APPROVED'
      }
    };

    // Apply major filter
    if (major_id) {
      const parsedMajorId = parseInt(major_id, 10);
      if (!isNaN(parsedMajorId)) {
        where.mentorProfile.majorId = parsedMajorId;
      }
    }

    // Apply skill filter
    if (skill_id) {
      const parsedSkillId = parseInt(skill_id, 10);
      if (!isNaN(parsedSkillId)) {
        where.mentorProfile.skills = {
          some: {
            id: parsedSkillId
          }
        };
      }
    }

    // Apply search filter (by email or mssv)
    if (search && search.trim()) {
      const cleanSearch = search.trim();
      where.AND = [
        {
          OR: [
            {
              email: {
                contains: cleanSearch
              }
            },
            {
              mentorProfile: {
                mssv: {
                  contains: cleanSearch
                }
              }
            }
          ]
        }
      ];
    }

    const mentors = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        mentorProfile: {
          select: {
            id: true,
            bio: true,
            mssv: true,
            maxMentees: true,
            majorId: true,
            major: {
              select: {
                id: true,
                name: true
              }
            },
            skills: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({
      status: 'success',
      data: mentors
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/mentors/:id
 * Retrieves detailed profile of a specific mentor by User ID.
 */
async function getMentorById(req, res, next) {
  try {
    const mentorUserId = parseInt(req.params.id, 10);
    if (isNaN(mentorUserId)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID Mentor không hợp lệ'
      });
    }

    const mentor = await prisma.user.findFirst({
      where: {
        id: mentorUserId,
        role: 'MENTOR',
        status: 'ACTIVE',
        mentorProfile: {
          approval_status: 'APPROVED'
        }
      },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        mentorProfile: {
          select: {
            id: true,
            bio: true,
            mssv: true,
            maxMentees: true,
            majorId: true,
            major: {
              select: {
                id: true,
                name: true
              }
            },
            skills: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    if (!mentor) {
      return res.status(404).json({
        status: 'error',
        message: 'Không tìm thấy hồ sơ Mentor'
      });
    }

    return res.status(200).json({
      status: 'success',
      data: mentor
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMentors,
  getMentorById
};
