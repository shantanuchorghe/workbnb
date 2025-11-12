const express = require('express');
const { body } = require('express-validator');
const {
  createPayment,
  verifyPayment,
  getPaymentHistory,
  processRefund
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/payments/create
// @desc    Create payment order
// @access  Private
router.post('/create', protect, [
  body('bookingId')
    .isMongoId()
    .withMessage('Valid booking ID is required'),
  body('amount')
    .isNumeric()
    .withMessage('Amount must be a number')
], createPayment);

// @route   POST /api/payments/verify
// @desc    Verify payment
// @access  Private
router.post('/verify', protect, [
  body('razorpay_order_id')
    .notEmpty()
    .withMessage('Razorpay order ID is required'),
  body('razorpay_payment_id')
    .notEmpty()
    .withMessage('Razorpay payment ID is required'),
  body('razorpay_signature')
    .notEmpty()
    .withMessage('Razorpay signature is required')
], verifyPayment);

// @route   GET /api/payments/history
// @desc    Get payment history
// @access  Private
router.get('/history', protect, getPaymentHistory);

// @route   POST /api/payments/refund
// @desc    Process refund (Admin/Provider)
// @access  Private (Admin/Provider)
router.post('/refund', protect, authorize('admin', 'provider'), [
  body('paymentId')
    .notEmpty()
    .withMessage('Payment ID is required'),
  body('amount')
    .optional()
    .isNumeric()
    .withMessage('Refund amount must be a number')
], processRefund);

module.exports = router;
