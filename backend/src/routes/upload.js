// Image Upload Routes with Multer
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'resource-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter - only images
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'));
    }
};

// Configure multer
const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: fileFilter
});

// Upload single image
router.post('/single', upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        
        const imageUrl = '/uploads/' + req.file.filename;
        res.json({
            success: true,
            imageUrl: imageUrl,
            filename: req.file.filename,
            size: req.file.size
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Upload multiple images (up to 5)
router.post('/multiple', upload.array('images', 5), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: 'No files uploaded' });
        }
        
        const imageUrls = req.files.map(file => ({
            url: '/uploads/' + file.filename,
            filename: file.filename,
            size: file.size
        }));
        
        res.json({
            success: true,
            images: imageUrls,
            count: req.files.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete image
router.delete('/:filename', (req, res) => {
    try {
        const filePath = path.join(uploadsDir, req.params.filename);
        
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            res.json({ success: true, message: 'Image deleted' });
        } else {
            res.status(404).json({ error: 'Image not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all images
router.get('/list', (req, res) => {
    try {
        const files = fs.readdirSync(uploadsDir);
        const images = files.map(file => ({
            filename: file,
            url: '/uploads/' + file,
            size: fs.statSync(path.join(uploadsDir, file)).size
        }));
        res.json(images);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
