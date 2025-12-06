// Booking Routes - Resource reservation system
const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Resource = require('../models/Resource');
const QRCode = require('qrcode');
const nodemailer = require('nodemailer');

// Email configuration - REAL EMAIL SYSTEM (No test service!)
const EMAIL_ENABLED = process.env.EMAIL_ENABLED === 'true';
let transporter = null;
let emailConfigured = false;

// Setup REAL email service - NO MORE ETHEREAL TEST
if (EMAIL_ENABLED) {
    // Check if we have real Gmail credentials
    const hasGmailCreds = process.env.EMAIL_USER && 
                         process.env.EMAIL_PASS && 
                         process.env.EMAIL_USER !== 'auto-generated' &&
                         process.env.EMAIL_USER.includes('@');
    
    if (hasGmailCreds) {
        // USE REAL GMAIL
        transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
        emailConfigured = true;
        console.log('📧 ✅ REAL EMAIL READY with Gmail:', process.env.EMAIL_USER);
        console.log('📧 Emails will be sent to ACTUAL user inboxes!');
        console.log('📧 Make sure EMAIL_PASS is your Gmail App Password');
    } else {
        // Fallback: Use Mailtrap or any SMTP (NOT user's real Gmail!)
        console.log('⚠️ Gmail credentials not configured properly');
        console.log('📧 Using development email service (emails won\'t reach users)');
        console.log('📧 To enable REAL emails:');
        console.log('   1. Get Gmail App Password from: https://myaccount.google.com/apppasswords');
        console.log('   2. Set EMAIL_USER=your-email@gmail.com in backend/.env');
        console.log('   3. Set EMAIL_PASS=your-16-char-app-password in backend/.env');
        console.log('   4. Restart server');
        
        // Use Ethereal for development only
        nodemailer.createTestAccount().then(testAccount => {
            transporter = nodemailer.createTransport({
                host: 'smtp.ethereal.email',
                port: 587,
                secure: false,
                auth: {
                    user: testAccount.user,
                    pass: testAccount.pass
                }
            });
            emailConfigured = true;
            console.log('📧 Test mode: Preview emails at https://ethereal.email');
            console.log('📧 Login:', testAccount.user, '/', testAccount.pass);
        }).catch(err => {
            console.log('❌ Email setup failed:', err.message);
        });
    }
} else {
    console.log('📧 Email notifications DISABLED (set EMAIL_ENABLED=true in .env)');
}

// Get all bookings
router.get('/', async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('resourceId')
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get bookings by email
router.get('/user/:email', async (req, res) => {
    try {
        const bookings = await Booking.find({ 
            'bookedBy.email': req.params.email 
        }).populate('resourceId').sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get bookings for a resource
router.get('/resource/:resourceId', async (req, res) => {
    try {
        const bookings = await Booking.find({ 
            resourceId: req.params.resourceId,
            status: { $ne: 'cancelled' }
        }).sort({ startDate: 1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create new booking
router.post('/', async (req, res) => {
    try {
        const resource = await Resource.findById(req.body.resourceId);
        if (!resource) {
            return res.status(404).json({ error: 'Resource not found' });
        }

        // Check availability
        const existingBookings = await Booking.find({
            resourceId: req.body.resourceId,
            status: { $in: ['pending', 'confirmed'] },
            $or: [
                {
                    startDate: { $lte: req.body.endDate },
                    endDate: { $gte: req.body.startDate }
                }
            ]
        });

        if (existingBookings.length > 0) {
            return res.status(400).json({ 
                error: 'Resource is already booked for these dates' 
            });
        }

        const booking = await Booking.create({
            ...req.body,
            resourceTitle: resource.title,
            resourceOwner: resource.owner
        });

        // Generate QR Code
        const qrData = {
            bookingId: booking._id,
            confirmationCode: booking.confirmationCode,
            resource: resource.title,
            date: booking.startDate
        };
        const qrCode = await QRCode.toDataURL(JSON.stringify(qrData));
        booking.qrCode = qrCode;
        await booking.save();

        // Send confirmation email to user's email address
        const mailOptions = {
            from: process.env.EMAIL_USER !== 'auto-generated' ? process.env.EMAIL_USER : 'Community Platform <noreply@community.com>',
            to: booking.bookedBy.email, // This is the USER's email they provided!
            subject: `✅ Booking Confirmed - ${resource.title}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #2563eb;">🎉 Booking Confirmed!</h2>
                    <p>Dear <strong>${booking.bookedBy.name}</strong>,</p>
                    <p>Your booking has been successfully confirmed for:</p>
                    
                    <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0;">${resource.title}</h3>
                        <p><strong>📋 Confirmation Code:</strong> <span style="font-size: 20px; color: #2563eb;">${booking.confirmationCode}</span></p>
                        <p><strong>📅 Start Date:</strong> ${new Date(booking.startDate).toLocaleDateString()}</p>
                        <p><strong>📅 End Date:</strong> ${new Date(booking.endDate).toLocaleDateString()}</p>
                        <p><strong>⏱️ Duration:</strong> ${booking.duration.days} days, ${booking.duration.hours} hours</p>
                        <p><strong>📞 Your Phone:</strong> ${booking.bookedBy.phone}</p>
                    </div>

                    <div style="text-align: center; margin: 30px 0;">
                        <h3>🎫 Your QR Code</h3>
                        <img src="${qrCode}" alt="Booking QR Code" style="max-width: 250px;" />
                        <p style="font-size: 12px; color: #666;">Show this QR code for verification</p>
                    </div>

                    <div style="border-top: 2px solid #e5e7eb; padding-top: 20px; margin-top: 30px;">
                        <p style="font-size: 12px; color: #666;">
                            This is an automated confirmation email from Community Resource Platform.
                            <br>Thank you for using our service!
                        </p>
                    </div>
                </div>
            `
        };

        // Send email to ANY user email (no restrictions!)
        if (EMAIL_ENABLED && transporter && emailConfigured) {
            transporter.sendMail(mailOptions)
                .then(info => {
                    console.log('✅ Email sent to:', booking.bookedBy.email);
                    console.log('📧 Preview URL:', nodemailer.getTestMessageUrl(info));
                    console.log('🎉 User will receive email with QR code!');
                })
                .catch(err => {
                    console.log('⚠️ Email send failed:', err.message);
                });
        } else {
            console.log('📧 Email system not ready yet - check logs above for setup status');
        }

        res.status(201).json(booking);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Update booking status
router.patch('/:id/status', async (req, res) => {
    try {
        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { 
                status: req.body.status,
                ...(req.body.status === 'cancelled' && {
                    cancelledAt: new Date(),
                    cancelReason: req.body.reason
                })
            },
            { new: true }
        );
        res.json(booking);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Cancel booking
router.delete('/:id', async (req, res) => {
    try {
        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { 
                status: 'cancelled',
                cancelledAt: new Date(),
                cancelReason: req.body.reason || 'Cancelled by user'
            },
            { new: true }
        );
        res.json({ message: 'Booking cancelled', booking });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
