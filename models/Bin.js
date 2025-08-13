const mongoose = require('mongoose');

const binSchema = new mongoose.Schema({
    binId: {
        type: String,
        required: [true, 'Bin ID is required'],
        unique: true,
        trim: true,
        uppercase: true
    },
    location: {
        type: String,
        required: [true, 'Location is required'],
        trim: true,
        maxlength: [200, 'Location description cannot exceed 200 characters']
    },
    type: {
        type: String,
        required: [true, 'Bin type is required'],
        enum: ['wet', 'dry', 'recyclable'],
        lowercase: true
    },
    capacity: {
        type: Number,
        required: [true, 'Capacity is required'],
        min: [1, 'Capacity must be at least 1 liter'],
        max: [1000, 'Capacity cannot exceed 1000 liters'],
        default: 100
    },
    currentFill: {
        type: Number,
        required: true,
        min: [0, 'Fill level cannot be negative'],
        max: [100, 'Fill level cannot exceed 100%'],
        default: 0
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
            min: [-90, 'Invalid latitude'],
            max: [90, 'Invalid latitude']
        },
        longitude: {
            type: Number,
            min: [-180, 'Invalid longitude'],
            max: [180, 'Invalid longitude']
        }
    }
}, {
    timestamps: true
});

// Update lastUpdated when currentFill or status changes
binSchema.pre('save', function(next) {
    if (this.isModified('currentFill') || this.isModified('status')) {
        this.lastUpdated = new Date();
    }
    
    // Auto-update status based on fill level
    if (this.currentFill >= 90 && this.status === 'active') {
        this.status = 'full';
    } else if (this.currentFill < 90 && this.status === 'full') {
        this.status = 'active';
    }
    
    next();
});

// Method to get fill percentage as a readable string
binSchema.methods.getFillStatus = function() {
    if (this.currentFill >= 90) return 'Full';
    if (this.currentFill >= 70) return 'Almost Full';
    if (this.currentFill >= 50) return 'Half Full';
    if (this.currentFill >= 25) return 'Quarter Full';
    return 'Empty';
};

// Method to get available capacity
binSchema.methods.getAvailableCapacity = function() {
    return Math.round((100 - this.currentFill) * this.capacity / 100);
};

module.exports = mongoose.model('Bin', binSchema);