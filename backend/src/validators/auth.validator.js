const { z } = require('zod');

const registerSchema = z.object({
  email: z.string({
    required_error: 'Email là bắt buộc'
  }).email('Email không đúng định dạng'),
  password: z.string({
    required_error: 'Mật khẩu là bắt buộc'
  }).min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
  role: z.enum(['ADMIN', 'MENTOR', 'MENTEE'], {
    errorMap: () => ({ message: 'Vai trò phải là ADMIN, MENTOR hoặc MENTEE' })
  }),
  // Optional profile fields that can be supplied during registration
  bio: z.string().optional(),
  mssv: z.string().optional(),
  avatar: z.string().optional(),
  phone: z.string().optional(),
  major_id: z.number().int().positive().optional(),
  skills: z.array(z.number().int().positive()).optional()
});

const loginSchema = z.object({
  email: z.string({
    required_error: 'Email là bắt buộc'
  }).email('Email không đúng định dạng'),
  password: z.string({
    required_error: 'Mật khẩu là bắt buộc'
  }).min(1, 'Mật khẩu không được để trống')
});

const forgotPasswordSchema = z.object({
  email: z.string({
    required_error: 'Email là bắt buộc'
  }).email('Email không đúng định dạng')
});

const resetPasswordSchema = z.object({
  email: z.string({
    required_error: 'Email là bắt buộc'
  }).email('Email không đúng định dạng'),
  code: z.string({
    required_error: 'Mã OTP là bắt buộc'
  }).min(1, 'Mã OTP không được để trống'),
  newPassword: z.string({
    required_error: 'Mật khẩu mới là bắt buộc'
  }).min(6, 'Mật khẩu mới phải có ít nhất 6 ký tự')
});

module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema
};
