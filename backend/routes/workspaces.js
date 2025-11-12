const express = require('express');
const { body } = require('express-validator');
const {
  getWorkspaces,
  getWorkspace,
  createWorkspace,
  updateWorkspace,
  deleteWorkspace,
  getMyWorkspaces,
  searchWorkspaces,
  getFeaturedWorkspaces,
  updateAvailability,
  uploadImages
} = require('../controllers/workspaceController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// @route   GET /api/workspaces
// @desc    Get all workspaces with filters
// @access  Public
router.get('/', getWorkspaces);

// @route   GET /api/workspaces/search
// @desc    Search workspaces
// @access  Public
router.get('/search', searchWorkspaces);

// @route   GET /api/workspaces/featured
// @desc    Get featured workspaces
// @access  Public
router.get('/featured', getFeaturedWorkspaces);

// @route   GET /api/workspaces/my-workspaces
// @desc    Get current provider's workspaces
// @access  Private (Provider)
router.get('/my-workspaces', protect, authorize('provider', 'admin'), getMyWorkspaces);

// @route   GET /api/workspaces/:id
// @desc    Get single workspace
// @access  Public
router.get('/:id', getWorkspace);

// @route   POST /api/workspaces
// @desc    Create new workspace
// @access  Private (Provider)
router.post('/', protect, authorize('provider', 'admin'), [
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 20, max: 1000 })
    .withMessage('Description must be between 20 and 1000 characters'),
  body('address.street')
    .trim()
    .notEmpty()
    .withMessage('Street address is required'),
  body('address.city')
    .trim()
    .notEmpty()
    .withMessage('City is required'),
  body('address.state')
    .trim()
    .notEmpty()
    .withMessage('State is required'),
  body('address.zipCode')
    .trim()
    .notEmpty()
    .withMessage('Zip code is required'),
  body('address.country')
    .trim()
    .notEmpty()
    .withMessage('Country is required'),
  body('pricing.hourly')
    .isNumeric()
    .withMessage('Hourly rate must be a number'),
  body('pricing.daily')
    .isNumeric()
    .withMessage('Daily rate must be a number'),
  body('capacity')
    .isInt({ min: 1 })
    .withMessage('Capacity must be at least 1'),
  body('category')
    .isIn(['co-working', 'meeting-room', 'private-office', 'event-space', 'hot-desk'])
    .withMessage('Invalid category')
], createWorkspace);

// @route   PUT /api/workspaces/:id
// @desc    Update workspace
// @access  Private (Provider/Owner)
router.put('/:id', protect, authorize('provider', 'admin'), updateWorkspace);

// @route   DELETE /api/workspaces/:id
// @desc    Delete workspace
// @access  Private (Provider/Owner)
router.delete('/:id', protect, authorize('provider', 'admin'), deleteWorkspace);

// @route   PUT /api/workspaces/:id/availability
// @desc    Update workspace availability
// @access  Private (Provider/Owner)
router.put('/:id/availability', protect, authorize('provider', 'admin'), updateAvailability);

// @route   POST /api/workspaces/:id/images
// @desc    Upload workspace images
// @access  Private (Provider/Owner)
router.post('/:id/images', protect, authorize('provider', 'admin'), upload.array('images', 10), uploadImages);

module.exports = router;
