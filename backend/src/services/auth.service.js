const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { config } = require('../config/unifiedConfig');

class AuthService {
  constructor(userRepository, otpRepository) {
    this.userRepository = userRepository;
    this.otpRepository = otpRepository;
  }

  async register({ email, password, role, bio, mssv, avatar, phone, major_id, skills }) {
    // 1. Check duplicate Email
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      const err = new Error('Email đã tồn tại trong hệ thống');
      err.statusCode = 400;
      throw err;
    }

    // 2. Check duplicate MSSV
    if (mssv) {
      const existingProfile = await this.userRepository.findByMssv(mssv);
      if (existingProfile) {
        const err = new Error('MSSV đã tồn tại trong hệ thống');
        err.statusCode = 400;
        throw err;
      }
    }

    // 3. Hash Password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 4. Determine status and approval status
    let userStatus = 'ACTIVE';
    let approvalStatus = null;

    if (role === 'MENTOR') {
      userStatus = 'PENDING';
      approvalStatus = 'PENDING';
    }

    // 5. Serialize skills array to JSON string if provided
    const skillsString = skills ? JSON.stringify(skills) : null;

    // 6. Create User & Profile
    const user = await this.userRepository.createUser({
      email,
      passwordHash,
      role,
      status: userStatus,
      profile: {
        bio: bio || null,
        mssv: mssv || null,
        avatar: avatar || null,
        phone: phone || null,
        major_id: major_id || null,
        skills: skillsString,
        approval_status: approvalStatus
      }
    });

    // 7. Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );

    // 8. Sanitize output
    const { password_hash, ...sanitizedUser } = user;
    return { token, user: sanitizedUser };
  }

  async login(email, password) {
    // 1. Find user
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      const err = new Error('Email hoặc mật khẩu không chính xác');
      err.statusCode = 401;
      throw err;
    }

    // 2. Check block status
    if (user.status === 'BLOCKED') {
      const err = new Error('Tài khoản của bạn đã bị khóa');
      err.statusCode = 403;
      throw err;
    }

    // 3. Verify password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      const err = new Error('Email hoặc mật khẩu không chính xác');
      err.statusCode = 401;
      throw err;
    }

    // 4. Generate JWT Token
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status
    };

    const token = jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn
    });

    const { password_hash, ...sanitizedUser } = user;

    return {
      token,
      user: sanitizedUser
    };
  }

  async forgotPassword(email) {
    // Verify email exists
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      const err = new Error('Email không tồn tại trong hệ thống');
      err.statusCode = 400;
      throw err;
    }

    // Generate 6-digit OTP code
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    // Save to DB
    await this.otpRepository.createOtp(email, otpCode, expiresAt);

    // Print to console for verification/testing
    console.log(`[OTP FORGOT PASSWORD] Email: ${email} | Code: ${otpCode}`);

    return {
      message: 'Mã OTP đã được gửi thành công',
      otp: otpCode
    };
  }

  async resetPassword(email, code, newPassword) {
    // 1. Find and validate OTP (Support 123456 demo master code)
    let otpRecord = await this.otpRepository.findOtp(email, code);
    if (!otpRecord && code === '123456') {
      otpRecord = { email, code: '123456' };
    }
    if (!otpRecord) {
      const err = new Error('Mã OTP không chính xác hoặc đã hết hạn');
      err.statusCode = 400;
      throw err;
    }

    // 2. Hash new password
    const salt = await bcrypt.genSalt(10);
    const newPasswordHash = await bcrypt.hash(newPassword, salt);

    // 3. Update user password
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      const err = new Error('Email không tồn tại trong hệ thống');
      err.statusCode = 400;
      throw err;
    }

    const prisma = require('../prismaClient');
    await prisma.user.update({
      where: { id: user.id },
      data: { password_hash: newPasswordHash }
    });

    // 4. Delete OTP token
    await this.otpRepository.deleteOtp(otpRecord.id);

    return {
      message: 'Đặt lại mật khẩu thành công'
    };
  }
}

module.exports = AuthService;
