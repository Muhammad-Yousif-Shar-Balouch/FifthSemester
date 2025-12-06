// backend/routes/resources.js
const express = require('express');
const router = express.Router();
const Resource = require('../models/Resource');
const Comment = require('../models/Comment');

// GET all resources with filters and search
router.get('/', async (req, res) => {
  try {
    const { lat, lon, distance = 5000, category, search } = req.query;

    let query = { isAvailable: true };
    
    // Category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    let resources;
    if (lat && lon && !search) {
      // Geo-Spatial Query: nearby resources
      resources = await Resource.find({
        ...query,
        location: {
          $near: {
            $geometry: {
              type: "Point",
              coordinates: [parseFloat(lon), parseFloat(lat)]
            },
            $maxDistance: parseInt(distance)
          }
        }
      }).limit(100).sort({ createdAt: -1 });
    } else {
      // All resources or search results
      resources = await Resource.find(query).limit(100).sort({ createdAt: -1 });
    }
    
    res.json(resources);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single resource by ID
router.get('/:id', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }
    
    // Increment view count
    resource.views += 1;
    await resource.save();
    
    res.json(resource);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST: Create a new resource
router.post('/', async (req, res) => {
  try {
    if (!req.body.title || !req.body.description || !req.body.location) {
      return res.status(400).json({ message: "Title, description, and location are required." });
    }

    const resource = new Resource({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category || 'Other',
      owner: req.body.owner || 'Anonymous',
      ownerEmail: req.body.ownerEmail,
      phone: req.body.phone,
      address: req.body.address,
      location: req.body.location
    });

    const newResource = await resource.save();
    res.status(201).json(newResource);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT: Update resource
router.put('/:id', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        resource[key] = req.body[key];
        // Sync available fields
        if (key === 'available') resource.isAvailable = req.body[key];
        if (key === 'isAvailable') resource.available = req.body[key];
      }
    });

    const updatedResource = await resource.save();
    res.json(updatedResource);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH: Partial update resource (for toggle, quick edits)
router.patch('/:id', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        resource[key] = req.body[key];
        // Sync available fields
        if (key === 'available') resource.isAvailable = req.body[key];
        if (key === 'isAvailable') resource.available = req.body[key];
      }
    });

    const updatedResource = await resource.save();
    res.json(updatedResource);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE: Delete resource
router.delete('/:id', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    await Resource.findByIdAndDelete(req.params.id);
    await Comment.deleteMany({ resourceId: req.params.id });
    
    res.json({ message: 'Resource deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET comments for a resource
router.get('/:id/comments', async (req, res) => {
  try {
    const comments = await Comment.find({ resourceId: req.params.id })
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST: Add comment to a resource
router.post('/:id/comments', async (req, res) => {
  try {
    const { username, text, rating } = req.body;

    if (!username || !text) {
      return res.status(400).json({ message: 'Username and text are required' });
    }

    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    const comment = new Comment({
      resourceId: req.params.id,
      username,
      text,
      rating: rating || 5
    });

    await comment.save();

    // Update resource average rating
    const allComments = await Comment.find({ resourceId: req.params.id });
    const totalRating = allComments.reduce((sum, c) => sum + c.rating, 0);
    resource.averageRating = totalRating / allComments.length;
    resource.totalRatings = allComments.length;
    await resource.save();

    res.status(201).json(comment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
