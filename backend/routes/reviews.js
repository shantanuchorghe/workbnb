const express = require('express');
const { body } = require('express-validator');
const {
  createReview,
  getReviews,
  getReview,
  updateReview,
  deleteReview,
  getWorkspaceReviews,
  getMyReviews
} = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/reviews/workspace/:workspaceId
// @desc    Get reviews for a workspace
// @access  Public
router.get('/workspace/:workspaceId', getWorkspaceReviews);

// @route   GET /api/reviews/my-reviews
// @desc    Get current user's reviews
// @access  Private
router.get('/my-reviews', protect, getMyReviews);

// @route   GET /api/reviews
// @desc    Get all reviews (Admin)
// @access  Private (Admin)
router.get('/', protect, getReviews);

// @route   GET /api/reviews/:id
// @desc    Get single review
// @access  Public
router.get('/:id', getReview);

// @route   POST /api/reviews
// @desc    Create new review
// @access  Private
router.post('/', protect, [
  body('workspace')
    .isMongoId()
    .withMessage('Valid workspace ID is required'),
  body('booking')
    .isMongoId()
    .withMessage('Valid booking ID is required'),
  body('rating.overall')
    .isInt({ min: 1, max: 5 })
    .withMessage('Overall rating must be between 1 and 5'),
  body('comment')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Comment must be between 10 and 500 characters')
], createReview);

// @route   PUT /api/reviews/:id
// @desc    Update review
// @access  Private
router.put('/:id', protect, [
  body('rating.overall')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Overall rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Comment must be between 10 and 500 characters')
], updateReview);

// @route   DELETE /api/reviews/:id
// @desc    Delete review
// @access  Private
router.delete('/:id', protect, deleteReview);

module.exports = router;
