# 🚀 VCDS Quick Start Guide

## Prerequisites Checklist
- ✅ Node.js v16+ installed
- ✅ MySQL 9.4 installed and running
- ✅ Terminal/Command Line access

## 🎯 3-Minute Setup

### Step 1: Make Setup Scripts Executable
```bash
chmod +x setup.sh
chmod +x database/init-db.sh
```

### Step 2: Run Complete Setup
```bash
./setup.sh
```

This will:
1. Initialize MySQL database with schema
2. Install backend dependencies
3. Install frontend dependencies
4. Create necessary .env files

### Step 3: Configure Backend
Edit `backend/.env` and set:
```env
DB_PASSWORD=your_mysql_password
```

Optional (for full functionality):
- `EMAIL_USER` and `EMAIL_PASSWORD` for email distribution
- `TWILIO_*` credentials for SMS distribution

### Step 4: Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Backend runs on: http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```
Frontend opens automatically at: http://localhost:3000

## 🔑 Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@vcds.com | Admin@123 |
| **Merchant** | merchant@example.com | Admin@123 |
| **Customer** | customer@example.com | Admin@123 |

## 📊 What You Can Do Now

### As Admin:
- ✅ View system-wide analytics
- ✅ Manage all users
- ✅ Monitor all campaigns
- ✅ Access fraud detection logs
- ✅ Generate system reports

### As Merchant:
- ✅ Create coupon campaigns
- ✅ Generate coupon codes
- ✅ Distribute via email/SMS
- ✅ Track redemptions
- ✅ View campaign analytics
- ✅ Export reports

### As Customer:
- ✅ Redeem coupons
- ✅ View redemption history

## 🧪 Test the System

### 1. Create a Campaign (as Merchant)
- Login with merchant credentials
- Navigate to Campaigns
- Click "Create Campaign"
- Fill in details and submit

### 2. Generate Coupons
- Open your campaign
- Click "Generate Coupons"
- Specify count and click generate

### 3. Redeem a Coupon (as Customer)
- Logout and login as customer
- Go to Redemptions
- Enter coupon code and redeem

## 🐛 Troubleshooting

### Database Connection Failed
```bash
# Check MySQL is running
/usr/local/mysql-9.4.0-macos15-arm64/bin/mysql --version

# Verify password in backend/.env
DB_PASSWORD=your_password
```

### Port Already in Use
```bash
# Kill process on port 5000 (backend)
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000 (frontend)
lsof -ti:3000 | xargs kill -9
```

### Frontend Build Errors
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

## 📚 API Testing with curl

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@vcds.com","password":"Admin@123"}'
```

### Get Dashboard (replace YOUR_TOKEN)
```bash
curl http://localhost:5000/api/reports/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🎨 Frontend Routes

- `/login` - Login page
- `/register` - Registration page
- `/dashboard` - Main dashboard
- `/campaigns` - Campaign management
- `/coupons` - Coupon management
- `/redemptions` - Redemption tracking
- `/reports` - Analytics & reports
- `/users` - User management (Admin only)
- `/profile` - User profile

## 📖 Further Reading

- Full documentation: See `README.md`
- Database schema: See `database/schema.sql`
- API endpoints: See `backend/server.js`
- Frontend components: See `frontend/src/`

## 🎉 You're Ready!

Your Virtual Coupon Distribution System is now running!

Access the application at: http://localhost:3000

Happy coupon managing! 🎫✨
