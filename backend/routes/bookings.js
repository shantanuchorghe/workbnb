const express = require('express');
const { body } = require('express-validator');
const {
  createBooking,
  getBookings,
  getBooking,
  updateBooking,
  cancelBooking,
  getUserBookings,
  getProviderBookings,
  checkAvailability,
  confirmBooking
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/bookings/availability/:workspaceId
// @desc    Check workspace availability
// @access  Public
router.get('/availability/:workspaceId', checkAvailability);

// @route   GET /api/bookings/my-bookings
// @desc    Get current user's bookings
// @access  Private
router.get('/my-bookings', protect, getUserBookings);

// @route   GET /api/bookings/provider-bookings
// @desc    Get provider's bookings
// @access  Private (Provider)
router.get('/provider-bookings', protect, authorize('provider', 'admin'), getProviderBookings);

// @route   GET /api/bookings
// @desc    Get all bookings (Admin)
// @access  Private (Admin)
router.get('/', protect, authorize('admin'), getBookings);

// @route   GET /api/bookings/:id
// @desc    Get single booking
// @access  Private
router.get('/:id', protect, getBooking);

// @route   POST /api/bookings
// @desc    Create new booking
// @access  Private
router.post('/', protect, [
  body('workspace')
    .isMongoId()
    .withMessage('Valid workspace ID is required'),
  body('startDate')
    .isISO8601()
    .withMessage('Valid start date is required'),
  body('endDate')
    .isISO8601()
    .withMessage('Valid end date is required'),
  body('startTime')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Valid start time is required (HH:MM format)'),
  body('endTime')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Valid end time is required (HH:MM format)'),
  body('guests')
    .isInt({ min: 1 })
    .withMessage('Number of guests must be at least 1'),
  body('payment.method')
    .isIn(['card', 'upi', 'netbanking', 'wallet'])
    .withMessage('Valid payment method is required')
], createBooking);

// @route   PUT /api/bookings/:id/confirm
// @desc    Confirm booking
// @access  Private (Provider)
router.put('/:id/confirm', protect, authorize('provider', 'admin'), confirmBooking);

// @route   PUT /api/bookings/:id
// @desc    Update booking
// @access  Private
router.put('/:id', protect, updateBooking);

// @route   PUT /api/bookings/:id/cancel
// @desc    Cancel booking
// @access  Private
router.put('/:id/cancel', protect, cancelBooking);

module.exports = router;
