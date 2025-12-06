// backend/server.js
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const session = require('express-session');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 3000;
const DB_URI = process.env.MONGODB_URI;

const resourceRouter = require('./routes/resources'); 
const authRouter = require('./routes/auth');
const chatRouter = require('./routes/chat');
const bookingRouter = require('./routes/bookings');
const uploadRouter = require('./routes/upload');
const reviewRouter = require('./routes/reviews');

app.use(cors()); 
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: 'community-platform-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
})); 

// Serve static files (frontend)
app.use(express.static(path.join(__dirname, '../../frontend/public')));

// API Routes
app.use('/api/resources', resourceRouter); 
app.use('/api/auth', authRouter);
app.use('/api/chat', chatRouter);
app.use('/api/bookings', bookingRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/reviews', reviewRouter);

// Socket.io Real-time Chat
const Chat = require('./models/Chat');

io.on('connection', (socket) => {
    console.log('💬 New user connected:', socket.id);

    // Join chat room for a resource
    socket.on('join-chat', async ({ resourceId, userName, userEmail }) => {
        socket.join(resourceId);
        console.log(`${userName} joined chat for resource ${resourceId}`);
        
        // Load chat history
        try {
            let chat = await Chat.findOne({ resourceId });
            if (!chat) {
                chat = await Chat.create({
                    resourceId,
                    resourceTitle: 'Resource Chat',
                    participants: [{ name: userName, email: userEmail }],
                    messages: []
                });
            } else {
                // Add participant if not exists
                const exists = chat.participants.some(p => p.email === userEmail);
                if (!exists) {
                    chat.participants.push({ name: userName, email: userEmail });
                    await chat.save();
                }
            }
            socket.emit('chat-history', chat.messages);
        } catch (error) {
            console.error('Error loading chat:', error);
        }
    });

    // Send message
    socket.on('send-message', async ({ resourceId, sender, senderEmail, content }) => {
        try {
            const chat = await Chat.findOne({ resourceId });
            if (chat) {
                const message = {
                    sender,
                    senderEmail,
                    content,
                    timestamp: new Date()
                };
                chat.messages.push(message);
                await chat.save();
                
                // Broadcast to all users in the room
                io.to(resourceId).emit('new-message', message);
            }
        } catch (error) {
            console.error('Error sending message:', error);
        }
    });

    // User typing indicator
    socket.on('typing', ({ resourceId, userName }) => {
        socket.to(resourceId).emit('user-typing', userName);
    });

    // User stopped typing
    socket.on('stop-typing', ({ resourceId }) => {
        socket.to(resourceId).emit('user-stopped-typing');
    });

    socket.on('disconnect', () => {
        console.log('❌ User disconnected:', socket.id);
    });
});

// Database Connection
mongoose.connect(DB_URI)
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

app.get('/api', (req, res) => {
  res.json({ 
    message: 'Community Resource Platform API',
    endpoints: {
      resources: '/api/resources',
      auth: '/api/auth',
      chat: '/api/chat',
      bookings: '/api/bookings',
      docs: 'See README.md for full documentation'
    }
  });
});

server.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📱 API available at http://localhost:${PORT}/api`);
  console.log(`💬 Socket.io ready for real-time chat`);
});
