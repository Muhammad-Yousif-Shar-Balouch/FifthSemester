# 🌍 Community Resource Sharing Platform

<!-- shar-study-guide -->
> **[Project guide](docs/project-guide.md)** · Architecture diagram, setup notes, verification checklist and [repository screenshot](docs/repository-view.png).


A full-stack web application that enables community members to share, discover, and book resources through an interactive map-based interface.

![Project Status](https://img.shields.io/badge/status-active-success.svg)
![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

The Community Resource Sharing Platform is designed to promote sustainable consumption and reduce waste by facilitating peer-to-peer resource exchange. It addresses the problem of underutilized resources in communities by providing a centralized platform for sharing tools, books, equipment, skills, and services.

### Why This Project?

- **Environmental Impact**: Reduces consumption and carbon footprint
- **Economic Benefits**: Saves money by borrowing instead of buying
- **Social Connection**: Builds community trust and collaboration
- **Accessibility**: Makes expensive resources available to everyone

---

## ✨ Features

### 🔐 User Management
- User registration and authentication (JWT-based)
- Role-based access control (User/Admin)
- Profile management
- Password encryption (Bcrypt)

### 📦 Resource Management
- Create, Read, Update, Delete (CRUD) resources
- Multiple image uploads
- Category-based organization (Tools, Books, Skills, Vehicles, Equipment, Space)
- Availability status management
- View counter and analytics

### 🗺️ Interactive Map
- Real-time geolocation-based resource discovery
- Custom category-colored markers
- Animated fly-to navigation
- Location search with radius filtering
- Popup information cards

### 📅 Booking System
- Date-based booking requests
- Conflict detection (prevents double-booking)
- Booking status workflow (Pending → Confirmed → Completed/Cancelled)
- QR code generation for verification
- Email notifications with booking details

### ⭐ Review & Rating System
- 5-star rating system
- Comment and feedback
- Average rating calculation
- Review moderation

### 💬 Real-time Chat
- Socket.io powered messaging
- One-on-one conversations
- Online status indicators
- Message persistence
- Typing indicators

### 👨‍💼 Admin Dashboard
- User management (activate/deactivate)
- Resource moderation
- Booking approvals
- Analytics and statistics (Charts & Graphs)
- System overview

### 🎨 UI/UX Features
- Responsive design (Mobile + Desktop)
- Dark mode support
- Smooth animations
- Toast notifications
- Loading states
- Error handling

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose | Version |
|------------|---------|---------|
| HTML5 | Structure | - |
| CSS3 | Styling | - |
| JavaScript (ES6+) | Logic | - |
| Leaflet.js | Interactive maps | 1.9.4 |
| Chart.js | Analytics charts | 4.4.0 |
| Socket.io-client | Real-time communication | 4.5.4 |
| Font Awesome | Icons | 6.4.0 |

### Backend
| Technology | Purpose | Version |
|------------|---------|---------|
| Node.js | Runtime environment | 20+ |
| Express.js | Web framework | 4.18+ |
| MongoDB | Database | 7+ |
| Mongoose | ODM | 8+ |
| Socket.io | WebSocket server | 4.5+ |
| JWT | Authentication | 9+ |
| Bcrypt | Password hashing | 5+ |
| Multer | File uploads | 1.4+ |
| QRCode | QR generation | 1.5+ |
| Nodemailer | Email service | 6+ |

---

## 📁 Project Structure

```
Community-platform-restructured/
│
├── frontend/                   # Frontend application
│   └── public/
│       ├── index.html         # Main HTML file
│       ├── css/               # Stylesheets
│       │   ├── style.css
│       │   ├── dashboard-enhanced.css
│       │   └── professional-map.css
│       ├── js/                # JavaScript files
│       │   ├── config.js      # API configuration
│       │   ├── auth.js        # Authentication
│       │   ├── app.js         # Main application
│       │   ├── map-complete-fix.js
│       │   ├── booking-management.js
│       │   └── ...
│       └── images/            # Static images
│
├── backend/                   # Backend application
│   └── src/
│       ├── server.js          # Entry point
│       ├── models/            # Database models
│       │   ├── User.js
│       │   ├── Resource.js
│       │   ├── Booking.js
│       │   └── Review.js
│       ├── routes/            # API routes
│       │   ├── auth.js
│       │   ├── resources.js
│       │   ├── bookings.js
│       │   └── reviews.js
│       ├── middleware/        # Express middleware
│       │   └── auth.js
│       ├── uploads/           # Uploaded files
│       └── .env              # Environment variables
│
├── docs/                      # Documentation
│   ├── API.md                # API documentation
│   ├── SETUP.md              # Setup guide
│   ├── FEATURES.md           # Features documentation
│   └── ARCHITECTURE.md       # System architecture
│
├── package.json              # Dependencies
├── package-lock.json         # Dependency lock
├── .gitignore               # Git ignore rules
└── README.md                # This file
```

---

## 🚀 Installation

### Prerequisites

- Node.js (v20 or higher)
- MongoDB (v7 or higher)
- npm or yarn package manager
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/community-platform.git
cd community-platform-restructured
```

### Step 2: Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend/src
npm install

# Install frontend dependencies (if any)
cd ../../frontend/public
npm install
```

### Step 3: Setup MongoDB

1. Install MongoDB from https://www.mongodb.com/try/download/community
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # Mac/Linux
   sudo systemctl start mongod
   ```

### Step 4: Configure Environment Variables

Create a `.env` file in `backend/src/`:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/community-platform

# JWT Secret (change in production!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Email Configuration (Optional)
EMAIL_ENABLED=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

### Step 5: Run the Application

```bash
# Start backend server (from backend/src/)
npm run dev

# Server will start on http://localhost:3000
```

Open your browser and navigate to `http://localhost:3000`

---

## ⚙️ Configuration

### MongoDB Setup

The application uses MongoDB with geospatial indexing. Make sure to create indexes:

```javascript
// Run in MongoDB shell or Compass
db.resources.createIndex({ location: "2dsphere" })
db.users.createIndex({ email: 1 }, { unique: true })
db.bookings.createIndex({ confirmationCode: 1 }, { unique: true })
```

### Email Configuration

To enable email notifications:

1. Get Gmail App Password: https://myaccount.google.com/apppasswords
2. Set `EMAIL_ENABLED=true` in `.env`
3. Add your Gmail credentials

### Admin Access

To make a user admin, update `backend/src/middleware/auth.js`:

```javascript
const adminEmails = [
  'admin@community.com',
  'your-email@gmail.com'
];
```

---

## 📖 Usage

### For Users

1. **Register/Login**: Create an account or login
2. **Browse Resources**: View available resources on map or list
3. **Book Resource**: Select dates and submit booking request
4. **Chat**: Message resource owners directly
5. **Review**: Leave ratings and reviews after use

### For Resource Owners

1. **Add Resource**: Fill form with details, photos, and location
2. **Manage Bookings**: Approve/reject booking requests
3. **Track Analytics**: View stats on your resources
4. **Complete Bookings**: Mark bookings as completed

### For Admins

1. **Access Admin Panel**: Click Admin tab (if authorized)
2. **Moderate Content**: Review and approve resources
3. **Manage Users**: Activate/deactivate accounts
4. **View Analytics**: System-wide statistics

---

## 📚 API Documentation

See [docs/API.md](docs/API.md) for complete API documentation.

### Quick API Reference

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

#### Resources
- `GET /api/resources` - Get all resources
- `GET /api/resources/nearby` - Get nearby resources
- `POST /api/resources` - Create resource
- `PATCH /api/resources/:id` - Update resource
- `DELETE /api/resources/:id` - Delete resource

#### Bookings
- `GET /api/bookings` - Get all bookings
- `POST /api/bookings` - Create booking
- `PATCH /api/bookings/:id/status` - Update booking status

#### Reviews
- `GET /api/reviews/:resourceId` - Get resource reviews
- `POST /api/reviews` - Create review

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

- **Your Name** - *Initial work* - [GitHub](https://github.com/yourusername)

---

## 🙏 Acknowledgments

- MongoDB for geospatial capabilities
- Leaflet.js for amazing map library
- Socket.io for real-time communication
- All open-source contributors

---

## 📞 Support

For support, email support@communityplatform.com or join our Slack channel.

---

## 🔮 Future Roadmap

- [ ] Mobile application (React Native)
- [ ] Payment integration (Razorpay/Stripe)
- [ ] AI-based recommendations
- [ ] Blockchain verification
- [ ] Multi-language support
- [ ] Advanced analytics dashboard
- [ ] Insurance module
- [ ] Calendar synchronization

---

**Made with ❤️ for sustainable communities**
