const Workspace = require('../models/Workspace');
const User = require('../models/User');
const { validationResult } = require('express-validator');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// @desc    Get all workspaces with filters
// @route   GET /api/workspaces
// @access  Public
exports.getWorkspaces = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = { isActive: true, isVerified: true };

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.city) {
      filter['address.city'] = new RegExp(req.query.city, 'i');
    }

    if (req.query.state) {
      filter['address.state'] = new RegExp(req.query.state, 'i');
    }

    if (req.query.minPrice || req.query.maxPrice) {
      filter['pricing.hourly'] = {};
      if (req.query.minPrice) filter['pricing.hourly'].$gte = parseInt(req.query.minPrice);
      if (req.query.maxPrice) filter['pricing.hourly'].$lte = parseInt(req.query.maxPrice);
    }

    if (req.query.capacity) {
      filter.capacity = { $gte: parseInt(req.query.capacity) };
    }

    if (req.query.amenities) {
      const amenities = req.query.amenities.split(',');
      filter['amenities.name'] = { $in: amenities };
    }

    // Build sort object
    let sort = { createdAt: -1 };
    if (req.query.sort) {
      switch (req.query.sort) {
        case 'price-low':
          sort = { 'pricing.hourly': 1 };
          break;
        case 'price-high':
          sort = { 'pricing.hourly': -1 };
          break;
        case 'rating':
          sort = { 'rating.average': -1 };
          break;
        case 'newest':
          sort = { createdAt: -1 };
          break;
      }
    }

    const workspaces = await Workspace.find(filter)
      .populate('provider', 'name email avatar')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Workspace.countDocuments(filter);

    res.json({
      success: true,
      count: workspaces.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      workspaces
    });
  } catch (error) {
    console.error('Get workspaces error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching workspaces'
    });
  }
};

// @desc    Search workspaces
// @route   GET /api/workspaces/search
// @access  Public
exports.searchWorkspaces = async (req, res) => {
  try {
    const { q, location, category, minPrice, maxPrice, capacity } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let filter = { isActive: true, isVerified: true };

    // Text search
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { 'address.city': { $regex: q, $options: 'i' } },
        { 'address.state': { $regex: q, $options: 'i' } }
      ];
    }

    // Location filter
    if (location) {
      filter.$or = [
        { 'address.city': { $regex: location, $options: 'i' } },
        { 'address.state': { $regex: location, $options: 'i' } }
      ];
    }

    // Category filter
    if (category) {
      filter.category = category;
    }

    // Price range filter
    if (minPrice || maxPrice) {
      filter['pricing.hourly'] = {};
      if (minPrice) filter['pricing.hourly'].$gte = parseInt(minPrice);
      if (maxPrice) filter['pricing.hourly'].$lte = parseInt(maxPrice);
    }

    // Capacity filter
    if (capacity) {
      filter.capacity = { $gte: parseInt(capacity) };
    }

    const workspaces = await Workspace.find(filter)
      .populate('provider', 'name email avatar')
      .sort({ 'rating.average': -1 })
      .skip(skip)
      .limit(limit);

    const total = await Workspace.countDocuments(filter);

    res.json({
      success: true,
      count: workspaces.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      workspaces
    });
  } catch (error) {
    console.error('Search workspaces error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while searching workspaces'
    });
  }
};

// @desc    Get featured workspaces
// @route   GET /api/workspaces/featured
// @access  Public
exports.getFeaturedWorkspaces = async (req, res) => {
  try {
    const workspaces = await Workspace.find({
      isActive: true,
      isVerified: true,
      'rating.average': { $gte: 4 }
    })
      .populate('provider', 'name email avatar')
      .sort({ 'rating.average': -1, createdAt: -1 })
      .limit(8);

    res.json({
      success: true,
      count: workspaces.length,
      workspaces
    });
  } catch (error) {
    console.error('Get featured workspaces error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching featured workspaces'
    });
  }
};

// @desc    Get single workspace
// @route   GET /api/workspaces/:id
// @access  Public
exports.getWorkspace = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.id)
      .populate('provider', 'name email avatar phone')
      .populate({
        path: 'reviews',
        populate: {
          path: 'user',
          select: 'name avatar'
        }
      });

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found'
      });
    }

    if (!workspace.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Workspace is not available'
      });
    }

    res.json({
      success: true,
      workspace
    });
  } catch (error) {
    console.error('Get workspace error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching workspace'
    });
  }
};

// @desc    Create new workspace
// @route   POST /api/workspaces
// @access  Private (Provider)
exports.createWorkspace = async (req, res) => {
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

    const workspaceData = {
      ...req.body,
      provider: req.user.id
    };

    const workspace = await Workspace.create(workspaceData);

    // Populate provider info
    await workspace.populate('provider', 'name email avatar');

    res.status(201).json({
      success: true,
      message: 'Workspace created successfully',
      workspace
    });
  } catch (error) {
    console.error('Create workspace error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating workspace'
    });
  }
};

// @desc    Update workspace
// @route   PUT /api/workspaces/:id
// @access  Private (Provider/Owner)
exports.updateWorkspace = async (req, res) => {
  try {
    let workspace = await Workspace.findById(req.params.id);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found'
      });
    }

    // Check if user is the provider or admin
    if (workspace.provider.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this workspace'
      });
    }

    workspace = await Workspace.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('provider', 'name email avatar');

    res.json({
      success: true,
      message: 'Workspace updated successfully',
      workspace
    });
  } catch (error) {
    console.error('Update workspace error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating workspace'
    });
  }
};

// @desc    Delete workspace
// @route   DELETE /api/workspaces/:id
// @access  Private (Provider/Owner)
exports.deleteWorkspace = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.id);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found'
      });
    }

    // Check if user is the provider or admin
    if (workspace.provider.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this workspace'
      });
    }

    // Soft delete - just mark as inactive
    workspace.isActive = false;
    await workspace.save();

    res.json({
      success: true,
      message: 'Workspace deleted successfully'
    });
  } catch (error) {
    console.error('Delete workspace error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting workspace'
    });
  }
};

// @desc    Get current provider's workspaces
// @route   GET /api/workspaces/my-workspaces
// @access  Private (Provider)
exports.getMyWorkspaces = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = { provider: req.user.id };
    if (req.query.status === 'active') filter.isActive = true;
    if (req.query.status === 'inactive') filter.isActive = false;

    const workspaces = await Workspace.find(filter)
      .populate('provider', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Workspace.countDocuments(filter);

    res.json({
      success: true,
      count: workspaces.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      workspaces
    });
  } catch (error) {
    console.error('Get my workspaces error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching workspaces'
    });
  }
};

// @desc    Update workspace availability
// @route   PUT /api/workspaces/:id/availability
// @access  Private (Provider/Owner)
exports.updateAvailability = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.id);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found'
      });
    }

    // Check if user is the provider or admin
    if (workspace.provider.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this workspace'
      });
    }

    workspace.availability = { ...workspace.availability, ...req.body };
    await workspace.save();

    res.json({
      success: true,
      message: 'Availability updated successfully',
      availability: workspace.availability
    });
  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating availability'
    });
  }
};

// @desc    Upload workspace images
// @route   POST /api/workspaces/:id/images
// @access  Private (Provider/Owner)
exports.uploadImages = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.id);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found'
      });
    }

    // Check if user is the provider or admin
    if (workspace.provider.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to upload images for this workspace'
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No images provided'
      });
    }

    const uploadPromises = req.files.map(file => {
      return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            folder: 'workbnb/workspaces',
            transformation: [
              { width: 800, height: 600, crop: 'fill' },
              { quality: 'auto' }
            ]
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        ).end(file.buffer);
      });
    });

    const uploadResults = await Promise.all(uploadPromises);

    const images = uploadResults.map(result => ({
      public_id: result.public_id,
      url: result.secure_url,
      alt: req.body.alt || 'Workspace image'
    }));

    workspace.images = [...workspace.images, ...images];
    await workspace.save();

    res.json({
      success: true,
      message: 'Images uploaded successfully',
      images: workspace.images
    });
  } catch (error) {
    console.error('Upload images error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while uploading images'
    });
  }
};
