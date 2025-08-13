const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  binId: {
    type: String,
    required: true,
    trim: true,
    uppercase: true
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  issueType: {
    type: String,
    required: true,
    enum: ['full', 'damaged', 'overflowing', 'maintenance', 'smell', 'other'],
    lowercase: true
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'resolved', 'rejected'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolvedAt: {
    type: Date
  },
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolutionNotes: {
    type: String,
    trim: true,
    maxlength: 500
  },
  images: [{
    type: String // URLs to uploaded images
  }],
  location: {
    type: String,
    trim: true,
    maxlength: 200
  }
}, {
  timestamps: true
});

// Virtual property for priority color
reportSchema.virtual('priorityColor').get(function() {
  switch (this.priority) {
    case 'low': return 'success';
    case 'medium': return 'warning';
    case 'high': return 'danger';
    case 'urgent': return 'dark';
    default: return 'info';
  }
});

// Virtual property for status color
reportSchema.virtual('statusColor').get(function() {
  switch (this.status) {
    case 'pending': return 'warning';
    case 'in-progress': return 'info';
    case 'resolved': return 'success';
    case 'rejected': return 'danger';
    default: return 'secondary';
  }
});

// Method to resolve report
reportSchema.methods.resolve = function(resolvedBy, resolutionNotes = '') {
  this.status = 'resolved';
  this.resolvedAt = new Date();
  this.resolvedBy = resolvedBy;
  this.resolutionNotes = resolutionNotes;
  return this.save();
};

// Method to assign report
reportSchema.methods.assign = function(assignedTo) {
  this.assignedTo = assignedTo;
  this.status = 'in-progress';
  return this.save();
};

// Static method to find reports by status
reportSchema.statics.findByStatus = function(status) {
  return this.find({ status }).populate('reportedBy', 'name email');
};

// Static method to find reports by bin
reportSchema.statics.findByBin = function(binId) {
  return this.find({ binId }).populate('reportedBy', 'name email');
};

// Static method to find pending reports
reportSchema.statics.findPending = function() {
  return this.find({ status: 'pending' })
    .populate('reportedBy', 'name email')
    .sort({ createdAt: -1 });
};

// Auto-set priority based on issue type
reportSchema.pre('save', function(next) {
  if (this.isNew || this.isModified('issueType')) {
    switch (this.issueType) {
      case 'overflowing':
      case 'damaged':
        this.priority = 'high';
        break;
      case 'full':
        this.priority = 'medium';
        break;
      case 'smell':
      case 'maintenance':
        this.priority = 'medium';
        break;
      default:
        this.priority = 'low';
    }
  }
  next();
});

module.exports = mongoose.model('Report', reportSchema);