const express = require('express');
const { body } = require('express-validator');
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  uploadAvatar,
  getProviderProfile,
  updateProviderProfile
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// @route   GET /api/users
// @desc    Get all users (Admin)
// @access  Private (Admin)
router.get('/', protect, authorize('admin'), getUsers);

// @route   GET /api/users/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', protect, getUser);

// @route   GET /api/users/provider-profile
// @desc    Get provider profile
// @access  Private (Provider)
router.get('/provider-profile', protect, authorize('provider', 'admin'), getProviderProfile);

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private (Admin)
router.get('/:id', protect, authorize('admin'), getUser);

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('phone')
    .optional()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please provide a valid phone number')
], updateUser);

// @route   PUT /api/users/provider-profile
// @desc    Update provider profile
// @access  Private (Provider)
router.put('/provider-profile', protect, authorize('provider', 'admin'), [
  body('businessName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Business name must be between 2 and 100 characters'),
  body('businessType')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Business type is required'),
  body('licenseNumber')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('License number is required'),
  body('taxId')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Tax ID is required')
], updateProviderProfile);

// @route   PUT /api/users/:id
// @desc    Update user (Admin)
// @access  Private (Admin)
router.put('/:id', protect, authorize('admin'), updateUser);

// @route   DELETE /api/users/:id
// @desc    Delete user (Admin)
// @access  Private (Admin)
router.delete('/:id', protect, authorize('admin'), deleteUser);

// @route   POST /api/users/upload-avatar
// @desc    Upload user avatar
// @access  Private
router.post('/upload-avatar', protect, upload.single('avatar'), uploadAvatar);

module.exports = router;
