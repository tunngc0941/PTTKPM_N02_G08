const express = require('express');
   const router = express.Router();
   const { asyncErrorWrapper } = require('../middleware/async.middleware');
   const userRepository = require('../repositories/user.repository');
   const otpRepository = require('../repositories/otp.repository');
   const AuthService = require('../services/auth.service');
   const AuthController = require('../controllers/auth.controller');

   const authService = new AuthService(userRepository, otpRepository);
   const authController = new AuthController(authService);

   router.post('/register', asyncErrorWrapper((req, res) => authController.register(req, res)));
   router.post('/login', asyncErrorWrapper((req, res) => authController.login(req, res)));
   router.post('/forgot-password', asyncErrorWrapper((req, res) => authController.forgotPassword(req, res)));
   router.post('/reset-password', asyncErrorWrapper((req, res) => authController.resetPassword(req, res)));

   module.exports = router;
