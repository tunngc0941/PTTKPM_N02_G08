const prisma = require('../prismaClient');

class UserRepository {
  async findByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
      include: { profile: true }
    });
  }

  async findByMssv(mssv) {
    if (!mssv) return null;
    return prisma.profile.findUnique({
      where: { mssv }
    });
  }

  async createUser({ email, passwordHash, role, status, profile }) {
    return prisma.user.create({
      data: {
        email,
        password_hash: passwordHash,
        role,
        status,
        profile: profile ? {
          create: profile
        } : undefined
      },
      include: { profile: true }
    });
  }

  async getProfileByUserId(userId) {
    return prisma.profile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            status: true,
            createdAt: true,
            updatedAt: true
          }
        }
      }
    });
  }

  async updateProfile(userId, profileData) {
    return prisma.profile.update({
      where: { userId },
      data: profileData,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            status: true
          }
        }
      }
    });
  }
}

module.exports = new UserRepository();
