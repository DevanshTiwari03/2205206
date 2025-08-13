const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
    binId: {
        type: String,
        required: [true, 'Bin ID is required'],
        trim: true,
        uppercase: true
    },
    reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Reporter ID is required']
    },
    issueType: {
        type: String,
        required: [true, 'Issue type is required'],
        enum: ['full', 'damaged', 'overflow', 'maintenance', 'odor', 'other'],
        lowercase: true
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters']
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },
    status: {
        type: String,
        enum: ['pending', 'in_progress', 'resolved', 'closed'],
        default: 'pending'
    },
    resolvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    resolutionNote: {
        type: String,
        trim: true,
        maxlength: [300, 'Resolution note cannot exceed 300 characters']
    },
    resolvedAt: {
        type: Date
    },
    images: [{
        type: String // URLs to uploaded images
    }]
}, {
    timestamps: true
});

// Auto-set priority based on issue type
reportSchema.pre('save', function(next) {
    if (this.isNew) {
        switch(this.issueType) {
            case 'overflow':
            case 'damaged':
                this.priority = 'urgent';
                break;
            case 'full':
                this.priority = 'high';
                break;
            case 'odor':
                this.priority = 'medium';
                break;
            default:
                this.priority = 'low';
        }
    }
    
    // Set resolved timestamp when status changes to resolved
    if (this.isModified('status') && this.status === 'resolved' && !this.resolvedAt) {
        this.resolvedAt = new Date();
    }
    
    next();
});

// Method to get time since report was created
reportSchema.methods.getTimeAgo = function() {
    const now = new Date();
    const diffTime = Math.abs(now - this.createdAt);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
};

// Static method to get reports summary
reportSchema.statics.getSummary = async function() {
    const summary = await this.aggregate([
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 }
            }
        }
    ]);
    
    return summary.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
    }, {});
};

module.exports = mongoose.model('Report', reportSchema);