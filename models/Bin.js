const mongoose = require('mongoose');

const binSchema = new mongoose.Schema({
  binId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  location: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  type: {
    type: String,
    required: true,
    enum: ['wet', 'dry', 'recyclable'],
    lowercase: true
  },
  capacity: {
    type: Number,
    required: true,
    min: 10,
    max: 1000,
    default: 100 // in liters
  },
  currentFill: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 0 // percentage (0-100%)
  },
  status: {
    type: String,
    enum: ['active', 'maintenance', 'full', 'damaged'],
    default: 'active'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  coordinates: {
    latitude: {
      type: Number,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      min: -180,
      max: 180
    }
  }
}, {
  timestamps: true
});

// Virtual property for availability percentage
binSchema.virtual('availableCapacity').get(function() {
  return 100 - this.currentFill;
});

// Virtual property for status color
binSchema.virtual('statusColor').get(function() {
  switch (this.status) {
    case 'active': return this.currentFill < 80 ? 'success' : 'warning';
    case 'full': return 'danger';
    case 'maintenance': return 'secondary';
    case 'damaged': return 'dark';
    default: return 'info';
  }
});

// Method to update fill level
binSchema.methods.updateFillLevel = function(newLevel) {
  this.currentFill = Math.min(Math.max(newLevel, 0), 100);
  this.lastUpdated = new Date();
  
  // Auto-update status based on fill level
  if (this.currentFill >= 95) {
    this.status = 'full';
  } else if (this.status === 'full' && this.currentFill < 90) {
    this.status = 'active';
  }
  
  return this.save();
};

// Static method to find bins by type
binSchema.statics.findByType = function(type) {
  return this.find({ type: type.toLowerCase() });
};

// Static method to find available bins
binSchema.statics.findAvailable = function(maxFillLevel = 80) {
  return this.find({ 
    currentFill: { $lt: maxFillLevel },
    status: { $in: ['active'] }
  });
};

module.exports = mongoose.model('Bin', binSchema);