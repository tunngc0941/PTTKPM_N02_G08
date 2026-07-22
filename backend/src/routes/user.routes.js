const express = require('express');
const router = express.Router();
const { asyncErrorWrapper } = require('../middleware/async.middleware');
const { authenticateJWT } = require('../middleware/auth.middleware');
const userRepository = require('../repositories/user.repository');
const categoryRepository = require('../repositories/category.repository');
const ProfileService = require('../services/profile.service');
const ProfileController = require('../controllers/profile.controller');

const profileService = new ProfileService(userRepository, categoryRepository);
const profileController = new ProfileController(profileService);

// Apply authenticateJWT globally to all user routes
router.use(authenticateJWT);

router.get('/profile', asyncErrorWrapper((req, res) => profileController.getProfile(req, res)));
router.put('/profile', asyncErrorWrapper((req, res) => profileController.updateProfile(req, res)));

module.exports = router;
