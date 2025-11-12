const Booking = require('../models/Booking');
const Workspace = require('../models/Workspace');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// @desc    Check workspace availability
// @route   GET /api/bookings/availability/:workspaceId
// @access  Public
exports.checkAvailability = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const { startDate, endDate, startTime, endTime } = req.query;

    if (!startDate || !endDate || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Start date, end date, start time, and end time are required'
      });
    }

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found'
      });
    }

    // Check if there are any conflicting bookings
    const conflictingBookings = await Booking.find({
      workspace: workspaceId,
      status: { $in: ['confirmed', 'pending'] },
      $or: [
        {
          'bookingDetails.startDate': { $lte: new Date(endDate) },
          'bookingDetails.endDate': { $gte: new Date(startDate) }
        }
      ]
    });

    // Check workspace availability for the requested day
    const requestedDate = new Date(startDate);
    const dayName = requestedDate.toLocaleLowerCase().slice(0, 3) + 'day';
    const dayAvailability = workspace.availability[dayName];

    if (!dayAvailability || !dayAvailability.isAvailable) {
      return res.json({
        success: true,
        available: false,
        message: `Workspace is not available on ${dayName}`
      });
    }

    // Check if requested time is within workspace operating hours
    if (startTime < dayAvailability.start || endTime > dayAvailability.end) {
      return res.json({
        success: true,
        available: false,
        message: `Workspace is only available from ${dayAvailability.start} to ${dayAvailability.end}`
      });
    }

    const isAvailable = conflictingBookings.length === 0;

    res.json({
      success: true,
      available: isAvailable,
      message: isAvailable ? 'Workspace is available' : 'Workspace is not available for the selected time',
      conflictingBookings: conflictingBookings.length
    });
  } catch (error) {
    console.error('Check availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while checking availability'
    });
  }
};

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res) => {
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
      workspace: workspaceId,
      startDate,
      endDate,
      startTime,
      endTime,
      guests,
      specialRequests,
      payment
    } = req.body;

    // Get workspace details
    const workspace = await Workspace.findById(workspaceId).populate('provider', 'name email');
    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found'
      });
    }

    if (!workspace.isActive || !workspace.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Workspace is not available for booking'
      });
    }

    // Check if user is trying to book their own workspace
    if (workspace.provider._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot book your own workspace'
      });
    }

    // Check capacity
    if (guests > workspace.capacity) {
      return res.status(400).json({
        success: false,
        message: `Maximum capacity is ${workspace.capacity} guests`
      });
    }

    // Check availability
    const conflictingBookings = await Booking.find({
      workspace: workspaceId,
      status: { $in: ['confirmed', 'pending'] },
      $or: [
        {
          'bookingDetails.startDate': { $lte: new Date(endDate) },
          'bookingDetails.endDate': { $gte: new Date(startDate) }
        }
      ]
    });

    if (conflictingBookings.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Workspace is not available for the selected dates'
      });
    }

    // Calculate duration and pricing
    const startDateTime = new Date(`${startDate}T${startTime}`);
    const endDateTime = new Date(`${endDate}T${endTime}`);
    const durationInHours = Math.ceil((endDateTime - startDateTime) / (1000 * 60 * 60));

    let basePrice;
    if (durationInHours <= 8) {
      basePrice = workspace.pricing.hourly * durationInHours;
    } else if (durationInHours <= 24) {
      basePrice = workspace.pricing.daily;
    } else {
      const days = Math.ceil(durationInHours / 24);
      basePrice = workspace.pricing.daily * days;
    }

    // Create booking
    const booking = await Booking.create({
      user: req.user.id,
      workspace: workspaceId,
      provider: workspace.provider._id,
      bookingDetails: {
        startDate,
        endDate,
        startTime,
        endTime,
        duration: durationInHours,
        guests
      },
      pricing: {
        basePrice
      },
      specialRequests,
      payment: {
        method: payment.method,
        status: 'pending'
      }
    });

    // Populate booking details
    await booking.populate([
      { path: 'user', select: 'name email phone' },
      { path: 'workspace', select: 'title address pricing' },
      { path: 'provider', select: 'name email phone' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating booking'
    });
  }
};

// @desc    Get all bookings (Admin)
// @route   GET /api/bookings
// @access  Private (Admin)
exports.getBookings = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.paymentStatus) filter['payment.status'] = req.query.paymentStatus;

    const bookings = await Booking.find(filter)
      .populate('user', 'name email phone')
      .populate('workspace', 'title address')
      .populate('provider', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Booking.countDocuments(filter);

    res.json({
      success: true,
      count: bookings.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      bookings
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching bookings'
    });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('workspace', 'title address pricing images')
      .populate('provider', 'name email phone');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user has access to this booking
    if (booking.user._id.toString() !== req.user.id && 
        booking.provider._id.toString() !== req.user.id && 
        req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this booking'
      });
    }

    res.json({
      success: true,
      booking
    });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching booking'
    });
  }
};

// @desc    Update booking
// @route   PUT /api/bookings/:id
// @access  Private
exports.updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user has access to update this booking
    if (booking.user.toString() !== req.user.id && 
        booking.provider.toString() !== req.user.id && 
        req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this booking'
      });
    }

    // Only allow updates to certain fields
    const allowedUpdates = ['specialRequests', 'checkIn', 'checkOut'];
    const updates = {};
    
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate([
      { path: 'user', select: 'name email phone' },
      { path: 'workspace', select: 'title address' },
      { path: 'provider', select: 'name email phone' }
    ]);

    res.json({
      success: true,
      message: 'Booking updated successfully',
      booking: updatedBooking
    });
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating booking'
    });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user has access to cancel this booking
    if (booking.user.toString() !== req.user.id && 
        booking.provider.toString() !== req.user.id && 
        req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }

    // Check if booking can be cancelled
    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled'
      });
    }

    if (booking.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a completed booking'
      });
    }

    // Determine cancellation fees based on timing
    const now = new Date();
    const bookingStart = new Date(`${booking.bookingDetails.startDate}T${booking.bookingDetails.startTime}`);
    const hoursUntilBooking = (bookingStart - now) / (1000 * 60 * 60);

    let refundAmount = booking.pricing.totalAmount;
    if (hoursUntilBooking < 24) {
      refundAmount = booking.pricing.totalAmount * 0.5; // 50% refund if cancelled within 24 hours
    } else if (hoursUntilBooking < 48) {
      refundAmount = booking.pricing.totalAmount * 0.75; // 75% refund if cancelled within 48 hours
    }

    // Update booking
    booking.status = 'cancelled';
    booking.cancellation = {
      isCancelled: true,
      cancelledAt: now,
      cancelledBy: booking.user.toString() === req.user.id ? 'user' : 'provider',
      cancellationReason: reason,
      refundAmount,
      refundStatus: 'pending'
    };

    await booking.save();

    // TODO: Process refund through payment gateway

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      refundAmount,
      booking
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while cancelling booking'
    });
  }
};

// @desc    Get user's bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
exports.getUserBookings = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let filter = { user: req.user.id };
    if (req.query.status) filter.status = req.query.status;

    const bookings = await Booking.find(filter)
      .populate('workspace', 'title address images pricing')
      .populate('provider', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Booking.countDocuments(filter);

    res.json({
      success: true,
      count: bookings.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      bookings
    });
  } catch (error) {
    console.error('Get user bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching bookings'
    });
  }
};

// @desc    Get provider's bookings
// @route   GET /api/bookings/provider-bookings
// @access  Private (Provider)
exports.getProviderBookings = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let filter = { provider: req.user.id };
    if (req.query.status) filter.status = req.query.status;

    const bookings = await Booking.find(filter)
      .populate('user', 'name email phone')
      .populate('workspace', 'title address')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Booking.countDocuments(filter);

    res.json({
      success: true,
      count: bookings.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      bookings
    });
  } catch (error) {
    console.error('Get provider bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching bookings'
    });
  }
};

// @desc    Confirm booking
// @route   PUT /api/bookings/:id/confirm
// @access  Private (Provider)
exports.confirmBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is the provider or admin
    if (booking.provider.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to confirm this booking'
      });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending bookings can be confirmed'
      });
    }

    booking.status = 'confirmed';
    await booking.save();

    res.json({
      success: true,
      message: 'Booking confirmed successfully',
      booking
    });
  } catch (error) {
    console.error('Confirm booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while confirming booking'
    });
  }
};
