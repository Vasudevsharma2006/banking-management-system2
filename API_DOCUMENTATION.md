# Banking Management System - API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All endpoints (except /auth/register and /auth/login) require JWT token in header:
```
Authorization: Bearer <token>
```

## Response Format
```json
{
  "message": "Success message",
  "data": {},
  "error": "Error message (if any)"
}
```

---

## AUTH ENDPOINTS

### Register User
**POST** `/auth/register`

**Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "Password123!",
  "dateOfBirth": "1990-01-15",
  "aadhar": "123456789012",
  "pan": "ABCDE1234F",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001"
  }
}
```

**Response:**
```json
{
  "message": "Registration successful",
  "token": "eyJhbGc...",
  "user": {
    "id": "60d5ec49...",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "9876543210"
  }
}
```

---

### Login
**POST** `/auth/login`

**Body:**
```json
{
  "email": "john@example.com",
  "password": "Password123!",
  "deviceInfo": "Chrome on Windows"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGc...",
  "user": {
    "id": "60d5ec49...",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "isAdmin": false
  }
}
```

---

### Get Profile
**GET** `/auth/profile`

**Response:**
```json
{
  "user": {
    "_id": "60d5ec49...",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "kycStatus": "verified",
    "accountStatus": "active"
  }
}
```

---

### Update Profile
**PUT** `/auth/profile`

**Body:**
```json
{
  "firstName": "Jonathan",
  "phone": "9876543211",
  "darkModeEnabled": true
}
```

---

### Change Password
**POST** `/auth/change-password`

**Body:**
```json
{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewPassword123!"
}
```

---

### Send OTP
**POST** `/auth/send-otp`

**Body:**
```json
{
  "email": "john@example.com"
}
```

---

### Verify OTP
**POST** `/auth/verify-otp`

**Body:**
```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```

---

## ACCOUNT ENDPOINTS

### Create Account
**POST** `/account/create`

**Body:**
```json
{
  "accountType": "savings"
}
```

**Response:**
```json
{
  "message": "Account created successfully",
  "account": {
    "id": "60d5ec49...",
    "accountNumber": "BANK24000000000001",
    "accountType": "savings",
    "ifscCode": "BANK0001001",
    "balance": 0,
    "accountStatus": "active",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### Get All Accounts
**GET** `/account/all`

**Response:**
```json
{
  "accounts": [
    {
      "_id": "60d5ec49...",
      "accountNumber": "BANK24000000000001",
      "accountType": "savings",
      "balance": 50000,
      "accountStatus": "active",
      "ifscCode": "BANK0001001"
    }
  ],
  "totalAccounts": 1
}
```

---

### Get Account Details
**GET** `/account/{accountId}`

**Response:**
```json
{
  "account": {
    "_id": "60d5ec49...",
    "accountNumber": "BANK24000000000001",
    "accountType": "savings",
    "balance": 50000,
    "minimumBalance": 1000,
    "dailyWithdrawalLimit": 100000,
    "dailyTransferLimit": 500000
  },
  "recentTransactions": [...]
}
```

---

### Get Account Balance
**GET** `/account/{accountId}/balance`

**Response:**
```json
{
  "accountNumber": "BANK24000000000001",
  "balance": 50000,
  "lastUpdated": "2024-01-15T10:30:00Z"
}
```

---

### Link Accounts
**PUT** `/account/{accountId}/link`

**Body:**
```json
{
  "linkedAccountId": "60d5ec49..."
}
```

---

### Close Account
**PUT** `/account/{accountId}/close`

**Body:**
```json
{
  "reason": "No longer needed"
}
```

---

## TRANSACTION ENDPOINTS

### Deposit Money
**POST** `/transaction/deposit`

**Body:**
```json
{
  "accountId": "60d5ec49...",
  "amount": 5000,
  "description": "Salary deposit",
  "chequeNumber": "CHQ123456"
}
```

**Response:**
```json
{
  "message": "Money deposited successfully",
  "transaction": {
    "transactionId": "TXN1705315800001",
    "amount": 5000,
    "accountNumber": "****0001",
    "newBalance": 55000,
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

---

### Withdraw Money
**POST** `/transaction/withdraw`

**Body:**
```json
{
  "accountId": "60d5ec49...",
  "amount": 2000,
  "description": "ATM withdrawal"
}
```

---

### Transfer Money
**POST** `/transaction/transfer`

**Body:**
```json
{
  "fromAccountId": "60d5ec49...",
  "toAccountNumber": "BANK24000000000002",
  "amount": 10000,
  "description": "Payment for services",
  "beneficiaryId": "60d5ec49..."
}
```

**Response:**
```json
{
  "message": "Money transferred successfully",
  "transaction": {
    "transactionId": "TXN1705315800002",
    "amount": 10000,
    "toAccount": "BANK24000000000002",
    "fromAccountBalance": 40000,
    "toAccountBalance": 60000,
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

---

### Get Transaction History
**GET** `/transaction/{accountId}/history?limit=10&skip=0&type=transfer`

**Query Parameters:**
- `limit` - Number of records (default: 10)
- `skip` - Offset for pagination (default: 0)
- `type` - Filter by type: deposit, withdrawal, transfer

**Response:**
```json
{
  "transactions": [
    {
      "_id": "60d5ec49...",
      "transactionId": "TXN1705315800001",
      "transactionType": "transfer",
      "amount": 10000,
      "transactionStatus": "success",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "total": 25,
    "limit": 10,
    "skip": 0
  }
}
```

---

## BENEFICIARY ENDPOINTS

### Add Beneficiary
**POST** `/beneficiary/add`

**Body:**
```json
{
  "beneficiaryName": "Jane Doe",
  "beneficiaryAccountNumber": "BANK24000000000002",
  "beneficiaryIFSC": "BANK0001001",
  "bankName": "BankPro",
  "beneficiaryEmail": "jane@example.com",
  "beneficiaryPhone": "9876543211",
  "relationshipType": "family"
}
```

**Response:**
```json
{
  "message": "Beneficiary added. Please verify with OTP sent to email.",
  "beneficiaryId": "60d5ec49..."
}
```

---

### Verify Beneficiary
**POST** `/beneficiary/verify`

**Body:**
```json
{
  "beneficiaryId": "60d5ec49...",
  "otp": "123456"
}
```

---

### Get All Beneficiaries
**GET** `/beneficiary/all`

**Response:**
```json
{
  "beneficiaries": [
    {
      "_id": "60d5ec49...",
      "beneficiaryName": "Jane Doe",
      "beneficiaryAccountNumber": "BANK24000000000002",
      "bankName": "BankPro",
      "verificationStatus": "verified"
    }
  ],
  "totalBeneficiaries": 1
}
```

---

### Get Verified Beneficiaries
**GET** `/beneficiary/verified/list`

---

### Delete Beneficiary
**DELETE** `/beneficiary/{beneficiaryId}`

---

### Set Default Beneficiary
**PUT** `/beneficiary/{beneficiaryId}/default`

---

## LOAN ENDPOINTS

### Apply for Loan
**POST** `/loan/apply`

**Body:**
```json
{
  "loanType": "personal",
  "loanAmount": 100000,
  "interestRate": 12.5,
  "tenureMonths": 24,
  "accountId": "60d5ec49...",
  "guarantor": {
    "name": "John Smith",
    "relationship": "Father",
    "phone": "9876543212",
    "email": "john.smith@example.com"
  }
}
```

**Response:**
```json
{
  "message": "Loan application submitted successfully",
  "loan": {
    "loanId": "LN24000001",
    "loanAmount": 100000,
    "emiAmount": 4508,
    "totalAmount": 108196,
    "status": "applied"
  }
}
```

---

### Get All Loans
**GET** `/loan/all`

**Response:**
```json
{
  "loans": [
    {
      "_id": "60d5ec49...",
      "loanId": "LN24000001",
      "loanType": "personal",
      "loanAmount": 100000,
      "emiAmount": 4508,
      "loanStatus": "applied"
    }
  ],
  "totalLoans": 1
}
```

---

### Get Loan Details
**GET** `/loan/{loanId}`

---

### Pay EMI
**POST** `/loan/{loanId}/pay-emi`

**Body:**
```json
{
  "accountId": "60d5ec49...",
  "emiNumber": 1
}
```

**Response:**
```json
{
  "message": "EMI paid successfully",
  "loan": {
    "loanId": "LN24000001",
    "emiNumber": 1,
    "emiPaid": 1,
    "remaining": 23,
    "remainingAmount": 103688
  }
}
```

---

### Approve Loan (Admin)
**PUT** `/loan/{loanId}/approve`

---

### Reject Loan (Admin)
**PUT** `/loan/{loanId}/reject`

**Body:**
```json
{
  "reason": "Insufficient credit score"
}
```

---

## ADMIN ENDPOINTS

### Get All Users
**GET** `/admin/users?limit=10&skip=0&search=john`

**Headers:**
```
Authorization: Bearer <admin_token>
```

---

### Get User Details
**GET** `/admin/users/{userId}`

---

### Block/Unblock User
**PUT** `/admin/users/{userId}/toggle-block`

**Body:**
```json
{
  "block": true,
  "reason": "Suspicious activity detected"
}
```

---

### Verify KYC
**PUT** `/admin/users/{userId}/verify-kyc`

**Body:**
```json
{
  "status": "verified",
  "rejectionReason": ""
}
```

---

### Get All Transactions
**GET** `/admin/transactions?limit=20&status=success&type=transfer`

---

### Get Suspicious Transactions
**GET** `/admin/transactions/suspicious`

---

### Get Audit Logs
**GET** `/admin/audit-logs?limit=20&action=login`

---

### Generate Daily Report
**GET** `/admin/reports/daily`

**Response:**
```json
{
  "date": "Monday January 15 2024",
  "report": {
    "newUsers": 5,
    "totalTransactions": 150,
    "successfulTransactions": 145,
    "failedTransactions": 5,
    "totalDeposits": 500000,
    "totalWithdrawals": 300000,
    "totalTransfers": 200000,
    "netFlow": 200000
  }
}
```

---

### Generate Monthly Report
**GET** `/admin/reports/monthly`

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden (Admin only) |
| 404 | Not Found |
| 429 | Too Many Requests (Rate Limited) |
| 500 | Server Error |

---

## Error Response Format

```json
{
  "error": "Error message description"
}
```

---

## Rate Limits

- Login: 5 attempts per 15 minutes
- General API: 100 requests per 15 minutes
- Transfers: 20 per hour
- OTP Verification: 3 attempts per minute

---

## Common Request Headers

```
Content-Type: application/json
Authorization: Bearer <token>
User-Agent: Mozilla/5.0...
```

---

## Pagination

Most list endpoints support pagination:

```
GET /api/transaction/history?limit=10&skip=0
```

- `limit`: Number of results (default: 10, max: 100)
- `skip`: Number of results to skip (default: 0)

---

## Date Format

All dates are in ISO 8601 format:
```
2024-01-15T10:30:00Z
```

---

## Testing with cURL Examples

### Create Account
```bash
curl -X POST http://localhost:5000/api/account/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"accountType": "savings"}'
```

### Transfer Money
```bash
curl -X POST http://localhost:5000/api/transaction/transfer \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "fromAccountId": "ACCOUNT_ID",
    "toAccountNumber": "BANK24000000000002",
    "amount": 10000
  }'
```

---

For more information, refer to the main README.md file.
