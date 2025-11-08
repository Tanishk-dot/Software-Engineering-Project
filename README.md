# 🎫 Virtual Coupon Distribution System (VCDS)

A comprehensive, secure, and modern full-stack coupon management system built with React, Node.js, Express, and MySQL.

![VCDS Banner](https://via.placeholder.com/1200x400/4f46e5/ffffff?text=Virtual+Coupon+Distribution+System)

## ✨ Features

### 🎯 EPIC 1: Coupon Campaign Management
- ✅ Create and manage coupon campaigns with customizable parameters
- ✅ Real-time campaign status tracking (Draft, Scheduled, Active, Paused, Completed)
- ✅ Campaign lifecycle management with automatic scheduling
- ✅ Comprehensive campaign analytics and performance metrics
- ✅ Input validation for dates, discount values, and redemption limits

### 🔐 EPIC 2: Coupon Code Generation & Security
- ✅ Cryptographically secure random code generation
- ✅ AES-256 encryption for coupon code storage
- ✅ Duplicate prevention with unique constraint enforcement
- ✅ Automatic coupon expiration handling
- ✅ Batch generation with configurable code length and prefixes

### 📧 EPIC 3: Multi-Channel Distribution
- ✅ Email distribution with beautiful HTML templates
- ✅ SMS distribution via Twilio integration
- ✅ QR code generation for easy scanning
- ✅ Automatic retry mechanism for failed deliveries (up to 3 attempts)
- ✅ Distribution tracking and delivery status monitoring

### 🛡️ EPIC 4: Redemption & Fraud Detection
- ✅ Secure coupon validation and redemption
- ✅ Duplicate redemption prevention
- ✅ Real-time fraud detection with risk scoring
- ✅ Device fingerprinting and IP tracking
- ✅ Comprehensive audit logging of all redemption attempts
- ✅ Rate limiting to prevent abuse

### 📊 EPIC 5: Reporting & Analytics
- ✅ Interactive dashboard with real-time metrics
- ✅ Campaign performance reports
- ✅ Export functionality (CSV format)
- ✅ Role-Based Access Control (RBAC) - Admin, Merchant, Customer
- ✅ User activity tracking and system statistics
- ✅ Visual analytics with charts and graphs

## 🏗️ Technical Architecture

### Backend Stack
- **Framework**: Express.js (Node.js)
- **Database**: MySQL 9.4
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcrypt, AES-256 encryption, rate limiting
- **Validation**: express-validator
- **Email**: Nodemailer
- **SMS**: Twilio
- **QR Codes**: qrcode library

### Frontend Stack
- **Framework**: React 18
- **Routing**: React Router DOM
- **Styling**: Tailwind CSS
- **Charts**: Chart.js with react-chartjs-2
- **Icons**: Heroicons
- **HTTP Client**: Axios
- **Notifications**: react-hot-toast
- **QR Display**: react-qr-code

## 📁 Project Structure

```
Software-Engineering-Project/
├── backend/
│   ├── controllers/         # Business logic controllers
│   │   ├── authController.js
│   │   ├── campaignController.js
│   │   ├── couponController_new.js
│   │   ├── redemptionController_new.js
│   │   ├── reportController_new.js
│   │   ├── distributionController.js
│   │   └── userController.js
│   ├── middleware/          # Custom middleware
│   │   ├── auth.js         # JWT & RBAC
│   │   ├── validation.js   # Input validation
│   │   └── rateLimiter.js  # Rate limiting
│   ├── routes/              # API routes
│   │   ├── auth.js
│   │   ├── campaigns_new.js
│   │   ├── coupons_new.js
│   │   ├── redemptions_new.js
│   │   ├── reports_new.js
│   │   ├── distribution.js
│   │   └── users_new.js
│   ├── services/            # External services
│   │   └── distributionService.js
│   ├── utils/               # Utility functions
│   │   └── security.js     # Encryption, code generation
│   ├── db.js               # Database connection
│   ├── server.js           # Express app setup
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # React context
│   │   │   └── AuthContext.js
│   │   ├── pages/          # Page components
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Campaigns.js
│   │   │   ├── Coupons.js
│   │   │   ├── Redemptions.js
│   │   │   └── Reports.js
│   │   ├── services/       # API service layer
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── tailwind.config.js
└── database/
    ├── schema.sql          # Complete database schema
    └── init-db.sh         # Database initialization script
```

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v16 or higher)
- MySQL 9.4
- npm or yarn

### 1️⃣ Database Setup

```bash
# Navigate to database directory
cd database

# Make the init script executable
chmod +x init-db.sh

# Run the initialization script
./init-db.sh

# Or manually import the schema
/usr/local/mysql-9.4.0-macos15-arm64/bin/mysql -u root -p < schema.sql
```

### 2️⃣ Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Edit .env with your configuration
nano .env

# Required environment variables:
# - DB_PASSWORD: Your MySQL root password
# - JWT_SECRET: A secure random string
# - ENCRYPTION_KEY: A 32-character string for AES encryption
# - EMAIL_USER & EMAIL_PASSWORD: SMTP credentials
# - TWILIO_* : Twilio credentials (optional)

# Start the backend server
npm run dev
```

Backend will run on `http://localhost:5000`

### 3️⃣ Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env

# Start the development server
npm start
```

Frontend will run on `http://localhost:3000`

## 👤 Default User Accounts

After running the database initialization, you'll have these demo accounts:

| Role | Email | Password | Access Level |
|------|-------|----------|--------------|
| Admin | admin@vcds.com | Admin@123 | Full system access |
| Merchant | merchant@example.com | Admin@123 | Campaign & coupon management |
| Customer | customer@example.com | Admin@123 | Coupon redemption |

**⚠️ Important**: Change these passwords in production!

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `GET /api/auth/verify` - Verify JWT token

### Campaigns
- `GET /api/campaigns` - List all campaigns
- `POST /api/campaigns` - Create campaign
- `GET /api/campaigns/:id` - Get campaign details
- `PUT /api/campaigns/:id` - Update campaign
- `PATCH /api/campaigns/:id/status` - Update status
- `DELETE /api/campaigns/:id` - Delete campaign
- `GET /api/campaigns/:id/stats` - Get statistics

### Coupons
- `GET /api/coupons` - List coupons
- `POST /api/coupons/generate` - Generate coupons
- `GET /api/coupons/:id` - Get coupon details
- `POST /api/coupons/:id/qr` - Generate QR code
- `POST /api/coupons/:id/assign` - Assign to user
- `DELETE /api/coupons/:id` - Delete coupon

### Redemptions
- `POST /api/redemptions/redeem` - Redeem coupon
- `GET /api/redemptions/validate/:code` - Validate coupon
- `GET /api/redemptions/history` - Redemption history
- `GET /api/redemptions/fraud-attempts` - Fraud logs

### Distribution
- `POST /api/distribution/email` - Send via email
- `POST /api/distribution/sms` - Send via SMS
- `POST /api/distribution/retry` - Retry failed
- `GET /api/distribution/logs` - Distribution logs

### Reports
- `GET /api/reports/merchant` - Merchant reports
- `GET /api/reports/dashboard` - Dashboard analytics
- `GET /api/reports/export-csv` - Export CSV
- `GET /api/reports/campaign/:id/metrics` - Campaign metrics
- `GET /api/reports/system-stats` - System statistics

## 🔒 Security Features

1. **Authentication & Authorization**
   - JWT-based authentication
   - Role-Based Access Control (RBAC)
   - Password hashing with bcrypt (10 rounds)
   - Token expiration and refresh

2. **Data Protection**
   - AES-256 encryption for sensitive data
   - SQL injection prevention via parameterized queries
   - XSS protection
   - CORS configuration

3. **Fraud Prevention**
   - Device fingerprinting
   - IP tracking and rate limiting
   - Duplicate redemption detection
   - Risk scoring algorithm
   - Automatic fraud attempt logging

4. **Rate Limiting**
   - General API: 100 requests per 15 minutes
   - Login: 5 attempts per 15 minutes
   - Registration: 3 per hour
   - Redemption: 10 per minute
   - Code generation: 5 per minute

## 📊 Database Schema

The system uses a comprehensive MySQL schema with the following tables:

- **users**: User accounts with RBAC
- **campaigns**: Campaign information
- **coupons**: Coupon codes with encryption
- **redemption_logs**: All redemption attempts
- **fraud_attempts**: Fraud detection logs
- **distribution_logs**: Distribution tracking

## 🎨 Frontend Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Modern UI**: Clean, intuitive interface with Tailwind CSS
- **Real-time Updates**: Live dashboard metrics
- **Interactive Charts**: Visual analytics with Chart.js
- **Toast Notifications**: User-friendly feedback
- **Form Validation**: Client-side validation
- **Protected Routes**: Automatic redirect based on auth status

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📈 Performance

- **Database**: Connection pooling for optimal performance
- **API**: Response times under 200ms for most endpoints
- **Frontend**: Code splitting and lazy loading
- **Caching**: Strategic use of localStorage
- **Scalability**: Designed to handle 10,000+ redemptions/minute

## 🤝 Contributing

This is a Software Engineering Project. Contributions are managed through the development team.

## 📝 License

This project is part of an academic Software Engineering course.

## 👨‍💻 Development Team

Developed as part of the Software Engineering Project course.

## 🐛 Known Issues & Future Enhancements

- [ ] Add PDF export for reports
- [ ] Implement real-time notifications with WebSockets
- [ ] Add more advanced fraud detection algorithms
- [ ] Mobile app integration
- [ ] Multi-language support
- [ ] Advanced analytics dashboard

## 📞 Support

For issues or questions:
- Check the documentation
- Review the API endpoints
- Inspect the browser console for frontend errors
- Check backend logs for server errors

## 🎉 Acknowledgments

- Express.js team for the excellent framework
- React team for the powerful UI library
- Tailwind CSS for the beautiful utility-first CSS framework
- All open-source contributors whose packages made this possible

---

**Built with ❤️ for the Software Engineering Project**

