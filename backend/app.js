const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const jwt = require('jsonwebtoken');
const { auth, adminAuth } = require('./middleware/auth');
const { securityHeaders, corsOptions } = require('./middleware/securityHeaders');
const { errorHandler } = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');
const path = require('path');

const app = express();
const demoLoans = [];
const fs = require('fs').promises;
const USERS_FILE = path.join(__dirname, 'data/users.json');

let demoUsers = [];

const loadUsers = async () => {
  try {
    const data = await fs.readFile(USERS_FILE, 'utf8');
    demoUsers = JSON.parse(data);
  } catch (error) {
    demoUsers = [];
  }
};

const saveUsers = async () => {
  await fs.writeFile(USERS_FILE, JSON.stringify(demoUsers, null, 2));
};

// loadUsers(); // Called in server.js startup
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';
const JWT_EXPIRE = process.env.JWT_EXPIRE || '7d';
const normalizeEmail = (value = '') => String(value).trim().toLowerCase();

// Security Middleware
app.use(securityHeaders);
app.use(cors(corsOptions));

// Body Parser Middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb', extended: true }));

// Serve Static Frontend Files
app.use(express.static(path.join(__dirname, '../frontend/public')));

// Rate Limiting
app.use('/api/', apiLimiter);

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ message: 'Banking server is running in static/demo mode' });
});

// Demo auth endpoints so login/register continue to work without DB
app.post('/api/auth/login', async (req, res) => {
  await loadUsers();
  const { email, password } = req.body;
  const adminEmail = 'vs3427909@gmail.com';
  const adminPassword = 'Vashu123@';
  const normalizedEmail = normalizeEmail(email);

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  if (normalizedEmail === normalizeEmail(adminEmail) && password === adminPassword) {
    const adminUser = {
      id: 'admin-vashu',
      firstName: 'Vashu',
      lastName: 'Admin',
      email: normalizeEmail(adminEmail),
      phone: '9999999999',
      isAdmin: true,
    };

    const adminToken = jwt.sign(
      { id: adminUser.id, isAdmin: true },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRE }
    );

    return res.json({
      message: 'Admin login successful',
      token: adminToken,
      user: adminUser,
    });
  }

  const existingUser = demoUsers.find((item) => item.email === normalizedEmail);
  if (!existingUser) {
    return res.status(401).json({ error: 'User not found. Please register first' });
  }

  if (existingUser.password !== password) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const user = {
    id: existingUser.id,
    firstName: existingUser.firstName,
    lastName: existingUser.lastName,
    email: existingUser.email,
    phone: existingUser.phone,
    isAdmin: false,
  };

  const token = jwt.sign(
    { id: user.id, isAdmin: false },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRE }
  );

  return res.json({
    message: 'Login successful',
    token,
    user,
  });
});

app.post('/api/auth/register', async (req, res) => {
  await loadUsers();
  const { firstName, lastName, email, phone, password } = req.body;
  const adminEmail = 'vs3427909@gmail.com';
  const normalizedEmail = normalizeEmail(email);

  if (!firstName || !lastName || !email || !phone || !password) {
    return res.status(400).json({ error: 'All required fields must be provided' });
  }

  const alreadyRegistered =
    demoUsers.some((item) => item.email === normalizedEmail) ||
    normalizedEmail === normalizeEmail(adminEmail);

  if (alreadyRegistered) {
    return res.status(409).json({ error: 'Email already registered. Please login.' });
  }

  const user = {
    id: `demo-${Date.now()}`,
    firstName: String(firstName).trim(),
    lastName: String(lastName).trim(),
    email: normalizedEmail,
    phone: String(phone).trim(),
    isAdmin: false,
  };

  const fullUser = {
    ...user,
    password,
  };
  demoUsers.push(fullUser);
  saveUsers().catch(console.error);

  const token = jwt.sign(
    { id: user.id, isAdmin: false },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRE }
  );

  return res.status(201).json({
    message: 'Demo registration successful',
    token,
    user,
  });
});

// Loan endpoints (demo in-memory workflow)
app.post('/api/loan/apply', auth, (req, res) => {
  const { loanType, loanAmount, interestRate, tenureMonths } = req.body;

  if (!loanType || !loanAmount || !interestRate || !tenureMonths) {
    return res.status(400).json({ error: 'Missing required loan fields' });
  }

  const amount = Number(loanAmount);
  const rate = Number(interestRate);
  const months = Number(tenureMonths);

  if (amount < 10000) {
    return res.status(400).json({ error: 'Minimum loan amount is 10000' });
  }

  if (rate <= 0 || months <= 0) {
    return res.status(400).json({ error: 'Interest rate and tenure must be greater than zero' });
  }

  const monthlyRate = rate / 12 / 100;
  const emiAmount =
    (amount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
    (Math.pow(1 + monthlyRate, months) - 1);
  const totalAmountPayable = emiAmount * months;

  const loan = {
    _id: `loan_${Date.now()}`,
    loanId: `LN${Date.now()}`,
    userId: req.userId,
    applicantName: req.userId,
    loanType,
    loanAmount: amount,
    interestRate: rate,
    tenureMonths: months,
    emiAmount: Number(emiAmount.toFixed(2)),
    totalAmountPayable: Number(totalAmountPayable.toFixed(2)),
    loanStatus: 'pending',
    rejectionReason: '',
    approvedBy: null,
    approvedDate: null,
    createdAt: new Date().toISOString(),
    emisPaid: 0,
  };

  demoLoans.push(loan);

  return res.status(201).json({
    message: 'Loan application submitted successfully',
    loan,
  });
});

app.get('/api/loan/all', auth, (req, res) => {
  const loans = demoLoans.filter((loan) => loan.userId === req.userId);
  return res.json({ loans, totalLoans: loans.length });
});

app.get('/api/admin/loans', adminAuth, (req, res) => {
  const loans = [...demoLoans].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return res.json({ loans, totalLoans: loans.length });
});

app.put('/api/admin/loans/:loanId/approve', adminAuth, (req, res) => {
  const { loanId } = req.params;
  const loan = demoLoans.find((item) => item._id === loanId || item.loanId === loanId);

  if (!loan) {
    return res.status(404).json({ error: 'Loan not found' });
  }

  loan.loanStatus = 'approved';
  loan.rejectionReason = '';
  loan.approvedBy = req.userId;
  loan.approvedDate = new Date().toISOString();

  return res.json({ message: 'Loan approved successfully', loan });
});

app.put('/api/admin/loans/:loanId/reject', adminAuth, (req, res) => {
  const { loanId } = req.params;
  const { reason } = req.body;
  const loan = demoLoans.find((item) => item._id === loanId || item.loanId === loanId);

  if (!loan) {
    return res.status(404).json({ error: 'Loan not found' });
  }

  loan.loanStatus = 'rejected';
  loan.rejectionReason = reason || 'Details verification failed';
  loan.approvedBy = null;
  loan.approvedDate = null;

  return res.json({ message: 'Loan rejected', loan });
});

// Account endpoints
const { generateAccountNumber, generateIFSCCode } = require('./utils/generateAccountNumber');
const ACCOUNTS_FILE = path.join(__dirname, 'data/accounts.json');


let demoAccounts = [];

const loadAccounts = async () => {
  try {
    const data = await fs.readFile(ACCOUNTS_FILE, 'utf8');
    demoAccounts = JSON.parse(data);
  } catch (error) {
    demoAccounts = [];
  }
  // Ensure demo accounts for known users
  const knownUsers = ['demo-1776154216367', 'admin-vashu'];
  knownUsers.forEach(userId => {
    if (!demoAccounts.some(acc => acc.userId === userId)) {
      const demoDataFile = path.join(__dirname, 'data/demo_accounts.json');
      // Simplified seeding for known user
      const savingsAcc = {
        _id: `demo_${userId}_savings`,
        accountNumber: '1234' + Math.random().toString().slice(2,6),
        accountType: 'Savings Account',
        userId,
        balance: 10000,
        ifscCode: 'BANK1234567',
        accountStatus: 'active',
        createdAt: new Date().toISOString()
      };
      demoAccounts.push(savingsAcc);
    }
  });
};

const saveAccounts = async () => {
  await fs.writeFile(ACCOUNTS_FILE, JSON.stringify(demoAccounts, null, 2));
};

// Create account
app.post('/api/account/create', auth, async (req, res) => {
  await loadAccounts();
  const { accountType } = req.body;

  if (!accountType || !['Savings Account', 'Current Account', 'Fixed Deposit'].includes(accountType)) {
    return res.status(400).json({ error: 'Invalid account type' });
  }

  const accountNumber = generateAccountNumber();
  const account = {
    _id: `account_${Date.now()}`,
    accountNumber,
    accountType,
    userId: req.userId,
    balance: 0,
    ifscCode: generateIFSCCode(),
    accountStatus: 'active',
    createdAt: new Date().toISOString(),
  };

  demoAccounts.push(account);
  await saveAccounts();

  res.status(201).json({ 
    message: 'Account created successfully!',
    account 
  });
});

// Get user accounts
app.get('/api/account/all', auth, async (req, res) => {
  await loadAccounts();
  const userAccounts = demoAccounts.filter(acc => acc.userId === req.userId);
  res.json({ 
    accounts: userAccounts,
    totalAccounts: userAccounts.length 
  });
});

// Transaction endpoints
const TRANSACTIONS_FILE = path.join(__dirname, 'data/transactions.json');

let demoTransactions = [];

const loadTransactions = async () => {
  try {
    const data = await fs.readFile(TRANSACTIONS_FILE, 'utf8');
    demoTransactions = JSON.parse(data);
  } catch (error) {
    demoTransactions = [];
  }
};

const saveTransactions = async () => {
  await fs.writeFile(TRANSACTIONS_FILE, JSON.stringify(demoTransactions, null, 2));
};

// POST /api/transaction/transfer
app.post('/api/transaction/transfer', auth, async (req, res) => {
  await loadAccounts();
  await loadTransactions();

  const { fromAccountId, toAccountNumber, amount, description = '' } = req.body;

  if (!fromAccountId || !toAccountNumber || !amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid input: fromAccountId, toAccountNumber, and amount required' });
  }

  const fromAccount = demoAccounts.find(acc => acc._id === fromAccountId && acc.userId === req.userId && acc.accountStatus === 'active');
  if (!fromAccount) {
    return res.status(404).json({ error: 'From account not found or not owned by user' });
  }

  let toAccount = demoAccounts.find(acc => acc.accountNumber === toAccountNumber && acc.accountStatus === 'active');
  if (!toAccount) {
    // Allow self-transfer or same-user demo accounts
    toAccount = { ...fromAccount, balance: fromAccount.balance };
  }

  if (fromAccount.balance < amount) {
    return res.status(400).json({ error: 'Insufficient balance' });
  }

  // Perform transfer (self-transfer just logs)
  if (toAccount._id !== fromAccount._id) {
    fromAccount.balance -= amount;
    toAccount.balance += amount;
  }

  const transaction = {
    _id: `tx_${Date.now()}`,
    fromAccountId,
    toAccountId: toAccount._id,
    amount: Number(amount),
    transactionType: 'transfer',
    transactionStatus: 'completed',
    description,
    referenceId: `TX${Date.now()}`,
    createdAt: new Date().toISOString(),
  };

  demoTransactions.push({ ...transaction, accountId: fromAccountId });
  demoTransactions.push({ ...transaction, accountId: toAccount._id, type: 'credit' });

  await saveAccounts();
  await saveTransactions();

  res.json({ 
    message: 'Transfer successful',
    transactionId: transaction._id,
    newBalance: fromAccount.balance 
  });
});

// GET /api/transaction/:accountId/history
app.get('/api/transaction/:accountId/history', auth, async (req, res) => {
  await loadTransactions();
  const { accountId } = req.params;
  const { limit = 10, type } = req.query;

  const userAccount = demoAccounts.find(acc => acc._id === accountId && acc.userId === req.userId);
  if (!userAccount) {
    return res.status(404).json({ error: 'Account not found' });
  }

  let history = demoTransactions.filter(tx => tx.accountId === accountId);

  if (type) {
    history = history.filter(tx => tx.transactionType === type || tx.type === type);
  }

  // Pagination
  const total = history.length;
  history = history.slice(0, parseInt(limit));

  history.reverse(); // Recent first

  res.json({
    transactions: history,
    pagination: { limit: parseInt(limit), total }
  });
});

// Deposit
app.post('/api/transaction/deposit', auth, async (req, res) => {
  await loadAccounts();
  const { accountId, amount, description = 'Deposit' } = req.body;

  const account = demoAccounts.find(acc => acc._id === accountId && acc.userId === req.userId);
  if (!account) {
    return res.status(404).json({ error: 'Account not found' });
  }

  account.balance += Number(amount);

  const transaction = {
    _id: `tx_${Date.now()}`,
    accountId,
    amount: Number(amount),
    transactionType: 'deposit',
    transactionStatus: 'completed',
    description,
    referenceId: `DEP${Date.now()}`,
    createdAt: new Date().toISOString(),
  };

  demoTransactions.push(transaction);
  await saveAccounts();
  await saveTransactions();

  res.json({ message: 'Deposit successful', newBalance: account.balance });
});

// Withdraw
app.post('/api/transaction/withdraw', auth, async (req, res) => {
  await loadAccounts();
  const { accountId, amount, description = 'Withdrawal' } = req.body;

  const account = demoAccounts.find(acc => acc._id === accountId && acc.userId === req.userId);
  if (!account || account.balance < amount) {
    return res.status(400).json({ error: 'Insufficient balance or account not found' });
  }

  account.balance -= Number(amount);

  const transaction = {
    _id: `tx_${Date.now()}`,
    accountId,
    amount: Number(amount),
    transactionType: 'withdrawal',
    transactionStatus: 'completed',
    description,
    referenceId: `WD${Date.now()}`,
    createdAt: new Date().toISOString(),
  };

  demoTransactions.push(transaction);
  await saveAccounts();
  await saveTransactions();

  res.json({ message: 'Withdrawal successful', newBalance: account.balance });
});


// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error Handler (Must be last)
app.use(errorHandler);

module.exports = { app, loadUsers, loadAccounts, loadTransactions, saveAccounts, saveTransactions };
