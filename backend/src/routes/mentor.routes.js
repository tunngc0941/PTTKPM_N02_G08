const express = require('express');
const router = express.Router();

const { getMentors, getMentorById } = require('../controllers/mentor.controller');
const { mockAuth, authorize } = require('../middleware/auth.middleware');

// Enforce auth globally for all mentor profile routes
router.use(mockAuth);
router.use(authorize(['MENTEE', 'MENTOR', 'ADMIN']));

router.get('/mentors', getMentors);
router.get('/mentors/:id', getMentorById);

module.exports = router;
