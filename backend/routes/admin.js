const express = require('express');
const {
  getDashboardStats,
  getAllUsers,
  getAllWorkspaces,
  getAllBookings,
  getAllReviews,
  updateUserStatus,
  updateWorkspaceStatus,
  getSystemReports
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require admin access
router.use(protect, authorize('admin'));

// @route   GET /api/admin/dashboard
// @desc    Get dashboard statistics
// @access  Private (Admin)
router.get('/dashboard', getDashboardStats);

// @route   GET /api/admin/users
// @desc    Get all users with filters
// @access  Private (Admin)
router.get('/users', getAllUsers);

// @route   GET /api/admin/workspaces
// @desc    Get all workspaces with filters
// @access  Private (Admin)
router.get('/workspaces', getAllWorkspaces);

// @route   GET /api/admin/bookings
// @desc    Get all bookings with filters
// @access  Private (Admin)
router.get('/bookings', getAllBookings);

// @route   GET /api/admin/reviews
// @desc    Get all reviews with filters
// @access  Private (Admin)
router.get('/reviews', getAllReviews);

// @route   PUT /api/admin/users/:id/status
// @desc    Update user status
// @access  Private (Admin)
router.put('/users/:id/status', updateUserStatus);

// @route   PUT /api/admin/workspaces/:id/status
// @desc    Update workspace status
// @access  Private (Admin)
router.put('/workspaces/:id/status', updateWorkspaceStatus);

// @route   GET /api/admin/reports
// @desc    Get system reports
// @access  Private (Admin)
router.get('/reports', getSystemReports);

module.exports = router;
