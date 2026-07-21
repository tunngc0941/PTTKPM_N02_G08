const express = require('express');
const router = express.Router();

const { createCategory, getCategories, updateCategory, deleteCategory } = require('../controllers/category.controller');
const { getUsers, approveMentor, rejectMentor, updateUserStatus } = require('../controllers/user.controller');
const { mockAuth, authorize } = require('../middleware/auth.middleware');

// Apply auth middleware globally to all admin routes
router.use(mockAuth);
router.use(authorize('ADMIN'));

// Category management routes
router.post('/categories', createCategory);
router.get('/categories', getCategories);
router.patch('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// User management routes
router.get('/users', getUsers);
router.patch('/users/:id/approve', approveMentor);
router.patch('/users/:id/reject', rejectMentor);
router.patch('/users/:id/status', updateUserStatus);

module.exports = router;

