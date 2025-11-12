const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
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
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  rating: {
    overall: {
      type: Number,
      required: [true, 'Please provide an overall rating'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5']
    },
    cleanliness: {
      type: Number,
      min: 1,
      max: 5,
      default: 5
    },
    amenities: {
      type: Number,
      min: 1,
      max: 5,
      default: 5
    },
    location: {
      type: Number,
      min: 1,
      max: 5,
      default: 5
    },
    value: {
      type: Number,
      min: 1,
      max: 5,
      default: 5
    }
  },
  comment: {
    type: String,
    required: [true, 'Please provide a comment'],
    trim: true,
    maxlength: [500, 'Comment cannot be more than 500 characters']
  },
  images: [{
    public_id: String,
    url: String
  }],
  isVerified: {
    type: Boolean,
    default: false
  },
  helpful: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    helpful: Boolean
  }],
  response: {
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    comment: String,
    respondedAt: Date
  }
}, {
  timestamps: true
});

// Ensure one review per booking
reviewSchema.index({ booking: 1 }, { unique: true });

// Index for workspace reviews
reviewSchema.index({ workspace: 1, createdAt: -1 });

// Index for user reviews
reviewSchema.index({ user: 1, createdAt: -1 });

// Pre-save middleware to update workspace rating
reviewSchema.post('save', async function() {
  const Review = this.constructor;
  const workspace = await mongoose.model('Workspace').findById(this.workspace);
  
  if (workspace) {
    const reviews = await Review.find({ workspace: this.workspace });
    const averageRating = reviews.reduce((sum, review) => sum + review.rating.overall, 0) / reviews.length;
    
    await mongoose.model('Workspace').findByIdAndUpdate(this.workspace, {
      'rating.average': Math.round(averageRating * 10) / 10,
      'rating.count': reviews.length
    });
  }
});

// Pre-remove middleware to update workspace rating
reviewSchema.post('remove', async function() {
  const Review = this.constructor;
  const workspace = await mongoose.model('Workspace').findById(this.workspace);
  
  if (workspace) {
    const reviews = await Review.find({ workspace: this.workspace });
    
    if (reviews.length > 0) {
      const averageRating = reviews.reduce((sum, review) => sum + review.rating.overall, 0) / reviews.length;
      await mongoose.model('Workspace').findByIdAndUpdate(this.workspace, {
        'rating.average': Math.round(averageRating * 10) / 10,
        'rating.count': reviews.length
      });
    } else {
      await mongoose.model('Workspace').findByIdAndUpdate(this.workspace, {
        'rating.average': 0,
        'rating.count': 0
      });
    }
  }
});

module.exports = mongoose.model('Review', reviewSchema);
