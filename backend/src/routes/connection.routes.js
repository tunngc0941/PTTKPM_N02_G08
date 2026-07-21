const express = require('express');
const router = express.Router();

const {
  requestConnection,
  getMyRequests,
  respondConnection
} = require('../controllers/connection.controller');
const { mockAuth, authorize } = require('../middleware/auth.middleware');

// Apply auth middleware globally to all connection routes
router.use(mockAuth);

// Mentees can submit connection requests
router.post('/connections/request', authorize('MENTEE'), requestConnection);

// Mentees and Mentors can view their connections history
router.get('/connections/my-requests', authorize(['MENTEE', 'MENTOR']), getMyRequests);

// Mentors can accept or reject requests
router.patch('/connections/:id/respond', authorize('MENTOR'), respondConnection);

module.exports = router;
