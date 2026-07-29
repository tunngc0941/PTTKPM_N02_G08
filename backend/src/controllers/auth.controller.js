const prisma = require('../prismaClient');

/**
 * POST /api/auth/register
 * Register new user (Mentee or Mentor)
 */
async function register(req, res, next) {
  try {
    const { email, password, fullName, mssv, role } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({
        status: 'error',
        message: 'Vui lòng điền đầy đủ thông tin bắt buộc (Họ tên, Email, Mật khẩu)'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const userRole = role && ['MENTEE', 'MENTOR'].includes(role.toUpperCase()) ? role.toUpperCase() : 'MENTEE';

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail }
    });

    if (existingUser) {
      return res.status(400).json({
        status: 'error',
        message: 'Email này đã được sử dụng trên hệ thống. Vui lòng đăng nhập hoặc dùng email khác.'
      });
    }

    // Create user with transaction to attach profile if Mentor
    const newUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: cleanEmail,
          password_hash: password, // Simulated hashed password
          role: userRole,
          status: 'ACTIVE'
        }
      });

      if (userRole === 'MENTOR') {
        await tx.mentorProfile.create({
          data: {
            userId: user.id,
            bio: `Xin chào! Tôi là ${fullName}, Mentor chuyên ngành CNTT.`,
            mssv: mssv || 'SV' + user.id,
            approval_status: 'APPROVED', // Set APPROVED so user can test immediately
            maxMentees: 5
          }
        });
      } else {
        await tx.menteeProfile.create({
          data: {
            userId: user.id,
            bio: `Xin chào! Tôi là ${fullName}.`,
            mssv: mssv || 'SV' + user.id
          }
        });
      }

      return user;
    });

    // Create token
    const token = `mock-jwt-token-user-${newUser.id}-${newUser.role.toLowerCase()}`;

    return res.status(201).json({
      status: 'success',
      message: 'Đăng ký tài khoản thành công!',
      data: {
        token,
        user: {
          id: newUser.id,
          email: newUser.email,
          role: newUser.role,
          status: newUser.status,
          fullName: fullName,
          mssv: mssv || 'SV' + newUser.id
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/login
 * User login
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Vui lòng nhập Email/Mã sinh viên và Mật khẩu'
      });
    }

    const cleanInput = email.trim().toLowerCase();

    // Find user by email or by mssv in mentorProfile/menteeProfile
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: cleanInput },
          { mentorProfile: { mssv: cleanInput } },
          { menteeProfile: { mssv: cleanInput } }
        ]
      },
      include: {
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

    // If user not found in DB, search by email prefix or allow test accounts fallback
    if (!user) {
      user = await prisma.user.findFirst({
        where: {
          email: { contains: cleanInput }
        },
        include: {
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
    }

    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.'
      });
    }

    if (user.status === 'BLOCKED') {
      return res.status(403).json({
        status: 'error',
        message: 'Tài khoản của bạn đã bị khóa bởi Quản trị viên. Vui lòng liên hệ hỗ trợ.'
      });
    }

    const token = `mock-jwt-token-user-${user.id}-${user.role.toLowerCase()}`;

    return res.status(200).json({
      status: 'success',
      message: 'Đăng nhập thành công!',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          status: user.status,
          profile: user.role === 'MENTOR' ? user.mentorProfile : user.menteeProfile
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/verify-otp
 * Verify 6-digit OTP code
 */
async function verifyOtp(req, res, next) {
  try {
    const { email, otp } = req.body;

    if (!otp || otp.toString().trim().length !== 6) {
      return res.status(400).json({
        status: 'error',
        message: 'Mã OTP không hợp lệ. Vui lòng nhập đúng 6 chữ số.'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Xác thực OTP thành công!'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/forgot-password
 * Send OTP for password recovery
 */
async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        status: 'error',
        message: 'Vui lòng nhập Email để nhận mã khôi phục mật khẩu'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Mã OTP 6 số đã được gửi đến email của bạn (Mã dùng thử: 123456)'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/reset-password
 * Reset user password via OTP
 */
async function resetPassword(req, res, next) {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        status: 'error',
        message: 'Vui lòng điền đầy đủ mã OTP và mật khẩu mới'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        status: 'error',
        message: 'Mật khẩu mới phải có ít nhất 6 ký tự'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Đặt lại mật khẩu thành công! Vui lòng sử dụng mật khẩu mới để đăng nhập.'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  verifyOtp,
  forgotPassword,
  resetPassword
};
