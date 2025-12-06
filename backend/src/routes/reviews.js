// Rating & Review System
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Review Schema
const reviewSchema = new mongoose.Schema({
    resourceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resource',
        required: true
    },
    bookingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking'
    },
    reviewer: {
        name: { type: String, required: true },
        email: { type: String, required: true }
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    title: String,
    comment: { type: String, required: true },
    photos: [String],
    verified: { type: Boolean, default: false }, // Verified if they booked
    helpful: { type: Number, default: 0 },
    notHelpful: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

const Review = mongoose.model('Review', reviewSchema);

// Get all reviews for a resource
router.get('/resource/:resourceId', async (req, res) => {
    try {
        const reviews = await Review.find({ 
            resourceId: req.params.resourceId 
        }).sort({ createdAt: -1 });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add a review
router.post('/', async (req, res) => {
    try {
        const { resourceId, bookingId, reviewer, rating, title, comment, photos } = req.body;

        // Check if user already reviewed this resource
        const existingReview = await Review.findOne({
            resourceId,
            'reviewer.email': reviewer.email
        });

        if (existingReview) {
            return res.status(400).json({ error: 'You have already reviewed this resource' });
        }

        // Check if user actually booked this resource (for verified badge)
        let verified = false;
        if (bookingId) {
            const Booking = mongoose.model('Booking');
            const booking = await Booking.findOne({
                _id: bookingId,
                resourceId,
                'bookedBy.email': reviewer.email,
                status: { $in: ['confirmed', 'completed'] }
            });
            verified = !!booking;
        }

        const review = await Review.create({
            resourceId,
            bookingId,
            reviewer,
            rating,
            title,
            comment,
            photos: photos || [],
            verified
        });

        // Update resource average rating
        await updateResourceRating(resourceId);

        res.status(201).json(review);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Mark review as helpful/not helpful
router.patch('/:id/vote', async (req, res) => {
    try {
        const { vote } = req.body; // 'helpful' or 'notHelpful'
        const update = vote === 'helpful' 
            ? { $inc: { helpful: 1 } }
            : { $inc: { notHelpful: 1 } };
        
        const review = await Review.findByIdAndUpdate(
            req.params.id,
            update,
            { new: true }
        );
        res.json(review);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Delete review (admin or owner only)
router.delete('/:id', async (req, res) => {
    try {
        const review = await Review.findByIdAndDelete(req.params.id);
        if (review) {
            await updateResourceRating(review.resourceId);
        }
        res.json({ message: 'Review deleted' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Update resource average rating
async function updateResourceRating(resourceId) {
    const reviews = await Review.find({ resourceId });
    
    if (reviews.length === 0) {
        const Resource = mongoose.model('Resource');
        await Resource.findByIdAndUpdate(resourceId, {
            averageRating: 0,
            totalRatings: 0
        });
        return;
    }

    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    
    const Resource = mongoose.model('Resource');
    await Resource.findByIdAndUpdate(resourceId, {
        averageRating: avgRating,
        totalRatings: reviews.length
    });
}

module.exports = router;
