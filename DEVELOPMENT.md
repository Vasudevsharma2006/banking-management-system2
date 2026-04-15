# Banking Management System - Development Guide

## Quick Start Guide

### Prerequisites Check
- Node.js installed? Run: `node --version` (v14+ required)
- MongoDB running? Run: `mongo --version` or check MongoDB Atlas account
- npm available? Run: `npm --version`

## Setup Steps

### 1. Install Backend Dependencies
```bash
cd banking-management-system2
npm install
```

### 2. Configure Environment
```bash
# Copy the example env file
cp .env.example .env

# Edit .env with your settings:
# - MongoDB connection string
# - JWT secret
# - Email configuration
# - Admin password
```

### 3. Start MongoDB
```bash
# Local MongoDB
mongod

# OR use MongoDB Atlas (update MONGODB_URI in .env)
```

### 4. Start Backend Server
```bash
# Development mode (with auto-reload)
npm run dev

# OR production mode
npm start
```

Backend should be running at: `http://localhost:5000`

### 5. Start Frontend
```bash
# Option 1: Using Python
cd frontend/public
python -m http.server 8000

# Option 2: Using VS Code Live Server
# Right-click index.html -> Open with Live Server

# Option 3: Using Node.js http-server
npx http-server frontend/public
```

Frontend should be at: `http://localhost:8000`

## Available npm Scripts

```bash
npm start     # Start production server
npm run dev   # Start development server with nodemon
npm test      # Run tests (if configured)
```

## Testing the Application

### 1. Test Registration
- Open `http://localhost:8000/frontend/public/index.html`
- Click "Register"
- Fill the form with test data:
  - Name: John Doe
  - Email: john@example.com
  - Phone: 9876543210
  - Aadhar: 123456789012
  - PAN: ABCDE1234F
  - Password: Test@123456

### 2. Test Login
- Go to login page
- Use registered credentials
- Should see dashboard

### 3. Create Account
- From dashboard, go to "Accounts"
- Click "Create Account"
- Select account type
- Account number is auto-generated

### 4. Test Transactions
- Go to "Transactions" tab
- Create another account first
- Transfer money between accounts
- Check transaction history

### 5. Test Admin Panel
- Login with admin credentials from .env
- Access admin panel (auto-redirects if admin)
- View all users and transactions

## API Testing

### Using Postman or cURL

#### 1. Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@test.com",
    "phone": "9876543210",
    "password": "Password123!",
    "dateOfBirth": "1990-01-01",
    "aadhar": "123456789012",
    "pan": "ABCDE1234F"
  }'
```

#### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@test.com",
    "password": "Password123!"
  }'
```

#### 3. Get User Profile (after login, replace TOKEN)
```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer TOKEN"
```

#### 4. Create Account
```bash
curl -X POST http://localhost:5000/api/account/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"accountType": "savings"}'
```

## Database Operations

### View MongoDB Documents

```bash
# Connect to MongoDB
mongo

# Use database
use banking-management-system

# View collections
show collections

# View all users
db.users.find().pretty()

# View specific user
db.users.findOne({email: "john@test.com"})

# View all accounts
db.accounts.find().pretty()

# View all transactions
db.transactions.find().pretty()

# Count documents
db.users.countDocuments()
```

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017

Solution:
1. Start MongoDB: mongod
2. Check connection string in .env
3. If using Atlas, ensure IP is whitelisted
```

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000

Solution:
# Find process using port
lsof -i :5000

# Kill process
kill -9 <PID>

# OR use different port in .env
PORT=5001
```

### Email Not Sending
```
Solution:
1. For Gmail: Enable "Less Secure Apps" or use App Password
2. Check EMAIL_USER and EMAIL_PASSWORD in .env
3. Test email configuration
```

### Frontend Not Connecting to Backend
```
Solution:
1. Verify backend is running: http://localhost:5000/health
2. Check CORS settings in backend/middleware/securityHeaders.js
3. Update API_URL in frontend JS files if port differs
```

## Code Structure Explanation

### Models (backend/models/)
- **User.js**: User authentication and profile
- **Account.js**: Bank accounts with balance tracking
- **Transaction.js**: All transaction records
- **Beneficiary.js**: Verified beneficiary accounts
- **Loan.js**: Loan applications and EMI tracking
- **AuditLog.js**: All system activities

### Controllers (backend/controllers/)
- Handle business logic
- Validate data
- Interact with models
- Send responses
- Log activities

### Routes (backend/routes/)
- Define API endpoints
- Apply middleware (auth, validation)
- Call appropriate controller functions

### Middleware (backend/middleware/)
- **auth.js**: JWT verification
- **validation.js**: Input validation rules
- **rateLimiter.js**: Rate limiting rules
- **errorHandler.js**: Global error handling
- **securityHeaders.js**: CORS and security

## Deployment Checklist

- [ ] Update JWT_SECRET in production
- [ ] Set NODE_ENV=production
- [ ] Use MongoDB Atlas connection string
- [ ] Configure email service credentials
- [ ] Set up HTTPS certificate
- [ ] Update CORS_ORIGIN for frontend domain
- [ ] Test all features in staging environment
- [ ] Set up monitoring and logging
- [ ] Create database backups
- [ ] Configure error tracking (Sentry)

## Performance Tips

1. **Add caching** for frequently accessed data
2. **Implement pagination** for large datasets
3. **Use database indexes** for common queries
4. **Compress responses** with gzip
5. **Optimize images** for frontend
6. **Use CDN** for static assets
7. **Implement request queuing** for concurrent operations

## Security Best Practices

1. Always use HTTPS in production
2. Rotate JWT_SECRET regularly
3. Implement rate limiting on all endpoints
4. Use strong password policies
5. Keep dependencies updated
6. Sanitize all user inputs
7. Use environment variables for secrets
8. Enable HTTPS/TLS
9. Implement request logging
10. Regular security audits

## Useful Commands

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check for security vulnerabilities
npm audit

# Fix vulnerabilities automatically
npm audit fix

# List installed packages
npm list

# Update packages
npm update

# Check for outdated packages
npm outdated
```

## Next Steps

1. ✅ Setup and run the application
2. ✅ Test all features in development
3. ✅ Configure production environment
4. ✅ Deploy backend (Render/Heroku)
5. ✅ Deploy frontend (Vercel/Netlify)
6. ✅ Set up monitoring and alerts
7. ✅ Launch public beta
8. ✅ Gather user feedback
9. ✅ Add advanced features

## Support & Resources

- **Express Documentation**: https://expressjs.com
- **MongoDB Documentation**: https://docs.mongodb.com
- **JWT Guide**: https://jwt.io
- **Node.js Documentation**: https://nodejs.org/docs
- **Mongoose ORM**: https://mongoosejs.com

---

For additional help, refer to the main README.md file.
