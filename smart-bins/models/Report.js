const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
    binId: {
        type: String,
        required: [true, 'Bin ID is required'],
        ref: 'Bin'
    },
    reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        required: [true, 'Reporter is required'],
        ref: 'User'
    },
    issueType: {
        type: String,
        required: [true, 'Issue type is required'],
        enum: ['full', 'damaged', 'missing', 'odor', 'overflowing', 'other'],
        lowercase: true
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters']
    },
    status: {
        type: String,
        enum: ['pending', 'in-progress', 'resolved', 'dismissed'],
        default: 'pending'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },
    resolvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    resolvedAt: {
        type: Date,
        default: null
    },
    adminNotes: {
        type: String,
        trim: true,
        maxlength: [300, 'Admin notes cannot exceed 300 characters']
    }
}, {
    timestamps: true
});

// Index for efficient querying
reportSchema.index({ binId: 1, status: 1 });
reportSchema.index({ reportedBy: 1 });
reportSchema.index({ createdAt: -1 });

// Virtual to calculate how long the report has been open
reportSchema.virtual('daysOpen').get(function() {
    if (this.status === 'resolved') {
        return Math.ceil((this.resolvedAt - this.createdAt) / (1000 * 60 * 60 * 24));
    }
    return Math.ceil((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Set priority based on issue type
reportSchema.pre('save', function(next) {
    if (this.isNew) {
        switch (this.issueType) {
            case 'overflowing':
            case 'damaged':
                this.priority = 'urgent';
                break;
            case 'full':
            case 'odor':
                this.priority = 'high';
                break;
            case 'missing':
                this.priority = 'medium';
                break;
            default:
                this.priority = 'low';
        }
    }
    next();
});

// Ensure virtuals are included when converting to JSON
reportSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Report', reportSchema);