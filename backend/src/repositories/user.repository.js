const prisma = require('../prismaClient');

class UserRepository {
  async findByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
      include: {
        mentorProfile: true,
        menteeProfile: true,
      }
    });
  }

  async findByMssv(mssv) {
    if (!mssv) return null;
    const mentor = await prisma.mentorProfile.findFirst({ where: { mssv } });
    if (mentor) return mentor;
    return prisma.menteeProfile.findFirst({ where: { mssv } });
  }

  async createUser({ email, passwordHash, role, status, profile }) {
    const userData = {
      email,
      password_hash: passwordHash,
      role,
      status
    };

    if (profile) {
      const profileData = {
        mssv: profile.mssv || ''
      };

      if (profile.major_id) {
        profileData.majorId = parseInt(profile.major_id, 10);
      }

      if (role === 'MENTOR') {
        profileData.bio = profile.bio || 'Chưa có thông tin';
        profileData.approval_status = profile.approval_status || 'PENDING';
        userData.mentorProfile = { create: profileData };
      } else if (role === 'MENTEE') {
        if (profile.bio) profileData.bio = profile.bio;
        userData.menteeProfile = { create: profileData };
      }
    }

    return prisma.user.create({
      data: userData,
      include: {
        mentorProfile: true,
        menteeProfile: true
      }
    });
  }

  async getProfileByUserId(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        mentorProfile: true,
        menteeProfile: true
      }
    });
    return user ? (user.role === 'MENTOR' ? user.mentorProfile : user.menteeProfile) : null;
  }

  async updateProfile(userId, profileData) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return null;

    if (user.role === 'MENTOR') {
      return prisma.mentorProfile.update({
        where: { userId },
        data: profileData,
        include: { user: { select: { id: true, email: true, role: true, status: true } } }
      });
    } else {
      return prisma.menteeProfile.update({
        where: { userId },
        data: profileData,
        include: { user: { select: { id: true, email: true, role: true, status: true } } }
      });
    }
  }
}

module.exports = new UserRepository();
