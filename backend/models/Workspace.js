const mongoose = require('mongoose');

const workspaceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a workspace title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    trim: true,
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  address: {
    street: {
      type: String,
      required: [true, 'Please provide street address']
    },
    city: {
      type: String,
      required: [true, 'Please provide city']
    },
    state: {
      type: String,
      required: [true, 'Please provide state']
    },
    zipCode: {
      type: String,
      required: [true, 'Please provide zip code']
    },
    country: {
      type: String,
      required: [true, 'Please provide country']
    },
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  pricing: {
    hourly: {
      type: Number,
      required: [true, 'Please provide hourly rate']
    },
    daily: {
      type: Number,
      required: [true, 'Please provide daily rate']
    },
    weekly: Number,
    monthly: Number
  },
  capacity: {
    type: Number,
    required: [true, 'Please provide workspace capacity'],
    min: [1, 'Capacity must be at least 1']
  },
  amenities: [{
    name: {
      type: String,
      required: true
    },
    icon: String,
    description: String
  }],
  images: [{
    public_id: String,
    url: {
      type: String,
      required: true
    },
    alt: String
  }],
  availability: {
    monday: {
      start: String,
      end: String,
      isAvailable: { type: Boolean, default: true }
    },
    tuesday: {
      start: String,
      end: String,
      isAvailable: { type: Boolean, default: true }
    },
    wednesday: {
      start: String,
      end: String,
      isAvailable: { type: Boolean, default: true }
    },
    thursday: {
      start: String,
      end: String,
      isAvailable: { type: Boolean, default: true }
    },
    friday: {
      start: String,
      end: String,
      isAvailable: { type: Boolean, default: true }
    },
    saturday: {
      start: String,
      end: String,
      isAvailable: { type: Boolean, default: false }
    },
    sunday: {
      start: String,
      end: String,
      isAvailable: { type: Boolean, default: false }
    }
  },
  rules: [String],
  category: {
    type: String,
    enum: ['co-working', 'meeting-room', 'private-office', 'event-space', 'hot-desk'],
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  bookings: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  }]
}, {
  timestamps: true
});

// Index for location-based searches
workspaceSchema.index({ 
  'address.city': 1, 
  'address.state': 1,
  'address.country': 1 
});

// Index for category and pricing searches
workspaceSchema.index({ 
  category: 1, 
  'pricing.hourly': 1 
});

// Virtual for full address
workspaceSchema.virtual('fullAddress').get(function() {
  return `${this.address.street}, ${this.address.city}, ${this.address.state} ${this.address.zipCode}, ${this.address.country}`;
});

module.exports = mongoose.model('Workspace', workspaceSchema);
