const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { mockAuth } = require('../middleware/auth.middleware');

router.use(mockAuth);

router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);

module.exports = router;
