const BaseController = require('./base.controller');
const prisma = require('../prismaClient');
const { logAuditAction } = require('../services/audit.service');
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema
} = require('../validators/auth.validator');

class AuthController extends BaseController {
  constructor(authService) {
    super();
    this.authService = authService;
  }

  async register(req, res) {
    try {
      const validatedInput = registerSchema.parse(req.body);
      const user = await this.authService.register(validatedInput);

      await logAuditAction(req, {
        userId: user.id,
        action: 'REGISTER',
        entity: 'User',
        entityId: user.id,
        details: `User registered with role ${user.role}`
      });

      return this.handleSuccess(res, user, 'Đăng ký tài khoản thành công', 201);
    } catch (error) {
      return this.handleError(error, res, 'register');
    }
  }

  async login(req, res) {
    try {
      const validatedInput = loginSchema.parse(req.body);
      const { token, user } = await this.authService.login(validatedInput.email, validatedInput.password);

      await logAuditAction(req, {
        userId: user.id,
        action: 'LOGIN',
        entity: 'User',
        entityId: user.id,
        details: 'User logged in successfully'
      });

      return this.handleSuccess(res, { token, user }, 'Đăng nhập thành công', 200);
    } catch (error) {
      return this.handleError(error, res, 'login');
    }
  }

  async forgotPassword(req, res) {
    try {
      const validatedInput = forgotPasswordSchema.parse(req.body);
      const result = await this.authService.forgotPassword(validatedInput.email);
      return this.handleSuccess(res, result, 'Mã OTP đã được gửi đến email của bạn', 200);
    } catch (error) {
      return this.handleError(error, res, 'forgotPassword');
    }
  }

  async resetPassword(req, res) {
    try {
      const validatedInput = resetPasswordSchema.parse(req.body);
      const result = await this.authService.resetPassword(
        validatedInput.email,
        validatedInput.code,
        validatedInput.newPassword
      );

      const user = await prisma.user.findUnique({ where: { email: validatedInput.email } });
      if (user) {
        await logAuditAction(req, {
          userId: user.id,
          action: 'RESET_PASSWORD',
          entity: 'User',
          entityId: user.id,
          details: 'User reset password via OTP'
        });
      }

      return this.handleSuccess(res, result, 'Đặt lại mật khẩu thành công', 200);
    } catch (error) {
      return this.handleError(error, res, 'resetPassword');
    }
  }
}

module.exports = AuthController;
