# banking-management-system2
>>>>>>> 9a1c5f118626e54c7e31bd4c2668d033e583295d
=======
# Banking Management System 🚀

Real-world banking app with **full backend (Node.js/Express/MongoDB Atlas)** + **modern frontend** (banking-management-system2).

## Features Implemented ✅
- ✅ Customer KYC registration/login (JWT, OTP)
- ✅ Multi-account management
- ✅ Transactions (deposit/withdraw/transfer)
- ✅ Beneficiary with OTP verification
- ✅ Loan application/approval/EMI
- ✅ Admin panel (KYC, block accounts, reports)
- ✅ Security (rate limit, validation, audit logs)
- ✅ Notifications (email mock)
- ✅ Dashboard with stats

## Quick Start

1. **Install dependencies:**
```
npm install
```

2. **MongoDB Atlas:** .env already configured ✅

3. **Start Backend:**
```
npm start
```
Expect:
```
✅ MongoDB connected: cluster0...
Server running on http://localhost:5000
```

4. **Open Frontend:**
```
start frontend/public/index.html
```
- Login/Register
- Dashboard → Accounts/Transactions

## API Endpoints
```
POST /api/auth/register - KYC registration
POST /api/auth/login
POST /api/account/create
POST /api/transaction/deposit
POST /api/transaction/transfer
GET /api/account/all
/admin endpoints for admin login
```

## File Structure
```
backend/
├── controllers/ (all modules)
├── models/ (User, Account, Transaction...)
├── routes/
├── middleware/ (auth, validation...)
frontend/public/
├── index.html (landing)
├── pages/ (login, dashboard, admin...)
├── js/ (auth.js, dashboard.js...)
```

## Test
- Register new user
- Create savings account
- Deposit ₹1000
- Add beneficiary + verify OTP
- Transfer money
- Admin login → approve KYC

**Production Ready** - Secure, scalable, modular!

**Dark mode, responsive, banking UI included.**


=======
# banking-management-system2
>>>>>>> 9a1c5f118626e54c7e31bd4c2668d033e583295d
