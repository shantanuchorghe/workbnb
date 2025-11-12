const Razorpay = require('razorpay');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const { validationResult } = require('express-validator');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// @desc    Create payment order
// @route   POST /api/payments/create
// @access  Private
exports.createPayment = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { bookingId } = req.body;

    // Get booking details
    const booking = await Booking.findById(bookingId).populate('user workspace provider');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user owns this booking
    if (booking.user._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to make payment for this booking'
      });
    }

    // Check if payment is already made
    if (booking.payment.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Payment already completed for this booking'
      });
    }

    // Create Razorpay order
    const options = {
      amount: Math.round(booking.pricing.totalAmount * 100), // Convert to paise
      currency: 'INR',
      receipt: `booking_${booking._id}`,
      notes: {
        bookingId: booking._id.toString(),
        workspaceTitle: booking.workspace.title,
        userId: req.user.id
      }
    };

    const order = await razorpay.orders.create(options);

    // Update booking with order ID
    booking.payment.razorpayOrderId = order.id;
    await booking.save();

    res.json({
      success: true,
      message: 'Payment order created successfully',
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        key: process.env.RAZORPAY_KEY_ID
      },
      booking
    });
  } catch (error) {
    console.error('Create payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating payment order'
    });
  }
};

// @desc    Verify payment
// @route   POST /api/payments/verify
// @access  Private
exports.verifyPayment = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingId
    } = req.body;

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      // Payment successful - update booking
      const booking = await Booking.findById(bookingId);

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      // Update payment status
      booking.payment.status = 'paid';
      booking.payment.razorpayPaymentId = razorpay_payment_id;
      booking.payment.paidAt = new Date();
      booking.status = 'confirmed';

      await booking.save();

      // TODO: Send confirmation emails to user and provider

      res.json({
        success: true,
        message: 'Payment verified successfully',
        paymentId: razorpay_payment_id
      });
    } else {
      // Payment failed
      res.status(400).json({
        success: false,
        message: 'Payment verification failed'
      });
    }
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while verifying payment'
    });
  }
};

// @desc    Get payment history
// @route   GET /api/payments/history
// @access  Private
exports.getPaymentHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let filter = {};
    
    // Filter by user role
    if (req.user.role === 'user') {
      filter.user = req.user.id;
    } else if (req.user.role === 'provider') {
      filter.provider = req.user.id;
    }

    // Filter by payment status
    if (req.query.status) {
      filter['payment.status'] = req.query.status;
    }

    const bookings = await Booking.find(filter)
      .populate('user', 'name email')
      .populate('workspace', 'title')
      .populate('provider', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Booking.countDocuments(filter);

    // Format payment history
    const paymentHistory = bookings.map(booking => ({
      id: booking._id,
      bookingId: booking._id,
      workspaceTitle: booking.workspace.title,
      user: booking.user,
      provider: booking.provider,
      amount: booking.pricing.totalAmount,
      status: booking.payment.status,
      paymentMethod: booking.payment.method,
      paymentId: booking.payment.razorpayPaymentId,
      paidAt: booking.payment.paidAt,
      bookingDate: booking.bookingDetails.startDate,
      createdAt: booking.createdAt
    }));

    res.json({
      success: true,
      count: paymentHistory.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      payments: paymentHistory
    });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching payment history'
    });
  }
};

// @desc    Process refund
// @route   POST /api/payments/refund
// @access  Private (Admin/Provider)
exports.processRefund = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { paymentId, amount, reason } = req.body;

    // Find booking by payment ID
    const booking = await Booking.findOne({
      'payment.razorpayPaymentId': paymentId
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Check authorization
    if (req.user.role === 'provider' && booking.provider.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to process refund for this payment'
      });
    }

    // Check if payment is eligible for refund
    if (booking.payment.status !== 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Payment is not eligible for refund'
      });
    }

    // Calculate refund amount
    const refundAmount = amount || booking.pricing.totalAmount;

    // Create refund in Razorpay
    const refundOptions = {
      payment_id: paymentId,
      amount: Math.round(refundAmount * 100), // Convert to paise
      notes: {
        bookingId: booking._id.toString(),
        reason: reason || 'Customer request',
        processedBy: req.user.id
      }
    };

    const refund = await razorpay.payments.refund(refundOptions);

    // Update booking with refund information
    if (booking.cancellation) {
      booking.cancellation.refundAmount = refundAmount;
      booking.cancellation.refundStatus = 'processed';
    }

    await booking.save();

    res.json({
      success: true,
      message: 'Refund processed successfully',
      refund: {
        id: refund.id,
        amount: refund.amount / 100, // Convert back to rupees
        status: refund.status,
        createdAt: refund.created_at
      }
    });
  } catch (error) {
    console.error('Process refund error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while processing refund'
    });
  }
};
