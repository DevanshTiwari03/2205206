const mongoose = require('mongoose');

const binSchema = new mongoose.Schema({
    binId: {
        type: String,
        required: [true, 'Bin ID is required'],
        unique: true,
        trim: true,
        maxlength: [20, 'Bin ID cannot exceed 20 characters']
    },
    location: {
        type: String,
        required: [true, 'Location is required'],
        trim: true,
        maxlength: [200, 'Location cannot exceed 200 characters']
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
        min: [1, 'Capacity must be at least 1'],
        max: [1000, 'Capacity cannot exceed 1000 liters']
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
    lastEmptied: {
        type: Date,
        default: Date.now
    },
    coordinates: {
        latitude: {
            type: Number,
            default: null
        },
        longitude: {
            type: Number,
            default: null
        }
    }
}, {
    timestamps: true
});

// Virtual to calculate remaining capacity
binSchema.virtual('remainingCapacity').get(function() {
    return 100 - this.currentFill;
});

// Virtual to determine if bin needs attention
binSchema.virtual('needsAttention').get(function() {
    return this.currentFill >= 80 || this.status === 'maintenance' || this.status === 'damaged';
});

// Ensure virtuals are included when converting to JSON
binSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Bin', binSchema);