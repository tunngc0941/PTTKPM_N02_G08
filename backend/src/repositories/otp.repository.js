const prisma = require('../prismaClient');

class OtpRepository {
  async createOtp(email, code, expiresAt) {
    // Delete any old OTP tokens for this email to prevent spam/confusion
    await prisma.otpToken.deleteMany({
      where: { email }
    });

    return prisma.otpToken.create({
      data: {
        email,
        code,
        expiresAt
      }
    });
  }

  async findOtp(email, code) {
    return prisma.otpToken.findFirst({
      where: {
        email,
        code,
        expiresAt: {
          gt: new Date()
        }
      }
    });
  }

  async deleteOtp(id) {
    return prisma.otpToken.delete({
      where: { id }
    });
  }
}

module.exports = new OtpRepository();
