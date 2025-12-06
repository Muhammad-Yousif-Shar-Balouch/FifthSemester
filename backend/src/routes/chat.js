// Chat Routes - Real-time messaging API
const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');

// Get all chats for a user
router.get('/user/:email', async (req, res) => {
    try {
        const chats = await Chat.find({
            'participants.email': req.params.email,
            isActive: true
        }).sort({ lastActivity: -1 });
        res.json(chats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get chat for specific resource
router.get('/resource/:resourceId', async (req, res) => {
    try {
        const chat = await Chat.findOne({ 
            resourceId: req.params.resourceId 
        }).populate('resourceId');
        res.json(chat);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create new chat
router.post('/', async (req, res) => {
    try {
        const chat = await Chat.create(req.body);
        res.status(201).json(chat);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Mark messages as read
router.patch('/:chatId/read', async (req, res) => {
    try {
        const { userEmail } = req.body;
        const chat = await Chat.findById(req.params.chatId);
        
        chat.messages.forEach(msg => {
            if (msg.senderEmail !== userEmail) {
                msg.read = true;
            }
        });
        
        await chat.save();
        res.json({ message: 'Messages marked as read' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Delete chat
router.delete('/:chatId', async (req, res) => {
    try {
        await Chat.findByIdAndUpdate(req.params.chatId, { isActive: false });
        res.json({ message: 'Chat deleted' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
