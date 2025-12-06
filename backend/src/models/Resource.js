// backend/models/Resource.js
const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { type: String, required: true, enum: ['Tool', 'Skill', 'Book', 'Service', 'Other'] }, 
  owner: { type: String, required: true },
  ownerEmail: { type: String, trim: true },
  phone: { type: String, trim: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }
  },
  address: { type: String, trim: true },
  images: [{ 
    url: String,
    filename: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  available: { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: true },
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  totalRatings: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

// Geo-spatial querying ke liye index
ResourceSchema.index({ location: '2dsphere' });
ResourceSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Resource', ResourceSchema);