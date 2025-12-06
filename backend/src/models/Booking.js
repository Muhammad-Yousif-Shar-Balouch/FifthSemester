// Booking Model for Resource Reservations
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    resourceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resource',
        required: true
    },
    resourceTitle: String,
    resourceOwner: String,
    bookedBy: {
        name: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true
        },
        phone: String
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    duration: {
        days: Number,
        hours: Number
    },
    purpose: String,
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled', 'completed'],
        default: 'pending'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'refunded'],
        default: 'pending'
    },
    amount: {
        type: Number,
        default: 0
    },
    notes: String,
    confirmationCode: String,
    qrCode: String, // For verification
    cancelledAt: Date,
    cancelReason: String
}, { timestamps: true });

// Generate confirmation code
bookingSchema.pre('save', function(next) {
    if (!this.confirmationCode) {
        this.confirmationCode = 'BK' + Date.now() + Math.random().toString(36).substr(2, 6).toUpperCase();
    }
    
    // Calculate duration
    if (this.startDate && this.endDate) {
        const diff = this.endDate - this.startDate;
        this.duration = {
            days: Math.floor(diff / (1000 * 60 * 60 * 24)),
            hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
        };
    }
    next();
});

module.exports = mongoose.model('Booking', bookingSchema);
