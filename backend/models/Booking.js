const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  workspace: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true
  },
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bookingDetails: {
    startDate: {
      type: Date,
      required: [true, 'Please provide start date']
    },
    endDate: {
      type: Date,
      required: [true, 'Please provide end date']
    },
    startTime: {
      type: String,
      required: [true, 'Please provide start time']
    },
    endTime: {
      type: String,
      required: [true, 'Please provide end time']
    },
    duration: {
      type: Number, // in hours
      required: true
    },
    guests: {
      type: Number,
      required: [true, 'Please provide number of guests'],
      min: [1, 'At least 1 guest required']
    }
  },
  pricing: {
    basePrice: {
      type: Number,
      required: true
    },
    taxes: {
      type: Number,
      default: 0
    },
    serviceFee: {
      type: Number,
      default: 0
    },
    totalAmount: {
      type: Number,
      required: true
    }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no-show'],
    default: 'pending'
  },
  payment: {
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    },
    method: {
      type: String,
      enum: ['card', 'upi', 'netbanking', 'wallet'],
      required: true
    },
    transactionId: String,
    razorpayOrderId: String,
    razorpayPaymentId: String,
    paidAt: Date
  },
  specialRequests: String,
  cancellation: {
    isCancelled: {
      type: Boolean,
      default: false
    },
    cancelledAt: Date,
    cancelledBy: {
      type: String,
      enum: ['user', 'provider', 'admin']
    },
    cancellationReason: String,
    refundAmount: Number,
    refundStatus: {
      type: String,
      enum: ['pending', 'processed', 'failed'],
      default: 'pending'
    }
  },
  checkIn: {
    time: Date,
    location: String,
    notes: String
  },
  checkOut: {
    time: Date,
    location: String,
    notes: String
  }
}, {
  timestamps: true
});

// Index for user bookings
bookingSchema.index({ user: 1, createdAt: -1 });

// Index for provider bookings
bookingSchema.index({ provider: 1, createdAt: -1 });

// Index for workspace bookings
bookingSchema.index({ workspace: 1, 'bookingDetails.startDate': 1 });

// Virtual for booking duration in days
bookingSchema.virtual('durationInDays').get(function() {
  const diffTime = Math.abs(this.bookingDetails.endDate - this.bookingDetails.startDate);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Pre-save middleware to calculate pricing
bookingSchema.pre('save', function(next) {
  if (this.isModified('bookingDetails.duration') || this.isModified('pricing.basePrice')) {
    // Calculate taxes (assuming 18% GST)
    this.pricing.taxes = this.pricing.basePrice * 0.18;
    
    // Calculate service fee (5% of base price)
    this.pricing.serviceFee = this.pricing.basePrice * 0.05;
    
    // Calculate total amount
    this.pricing.totalAmount = this.pricing.basePrice + this.pricing.taxes + this.pricing.serviceFee;
  }
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
