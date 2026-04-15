const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation Error',
      details: errors.array().map(e => ({ field: e.param, message: e.msg })),
    });
  }
  next();
};

// Register validation
const validateRegister = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2 })
    .withMessage('First name must be at least 2 characters'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2 })
    .withMessage('Last name must be at least 2 characters'),
  body('email')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  body('phone')
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be 10 digits'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character'),
  body('dateOfBirth')
    .isISO8601()
    .withMessage('Invalid date format'),
  body('aadhar')
    .matches(/^[0-9]{12}$/)
    .withMessage('Aadhar must be 12 digits'),
  body('pan')
    .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)
    .withMessage('Invalid PAN format'),
  handleValidationErrors,
];

// Login validation
const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors,
];

// Account creation validation
const validateAccountCreation = [
  body('accountType')
    .isIn(['savings', 'current', 'fixed_deposit'])
    .withMessage('Invalid account type'),
  handleValidationErrors,
];

// Transfer validation
const validateTransfer = [
  body('toAccountNumber')
    .notEmpty()
    .withMessage('Recipient account number is required'),
  body('amount')
    .isFloat({ min: 1 })
    .withMessage('Amount must be greater than 0'),
  body('description')
    .optional()
    .trim(),
  handleValidationErrors,
];

// Beneficiary validation
const validateBeneficiary = [
  body('beneficiaryName')
    .trim()
    .notEmpty()
    .withMessage('Beneficiary name is required'),
  body('beneficiaryAccountNumber')
    .notEmpty()
    .withMessage('Account number is required'),
  body('beneficiaryIFSC')
    .notEmpty()
    .withMessage('IFSC code is required'),
  body('bankName')
    .notEmpty()
    .withMessage('Bank name is required'),
  body('relationshipType')
    .isIn(['self', 'family', 'friend', 'business', 'other'])
    .withMessage('Invalid relationship type'),
  handleValidationErrors,
];

// Loan application validation
const validateLoanApplication = [
  body('loanType')
    .isIn(['personal', 'home', 'auto', 'education', 'business'])
    .withMessage('Invalid loan type'),
  body('loanAmount')
    .isFloat({ min: 10000 })
    .withMessage('Loan amount must be at least 10000'),
  body('interestRate')
    .isFloat({ min: 0, max: 50 })
    .withMessage('Invalid interest rate'),
  body('tenureMonths')
    .isInt({ min: 3, max: 360 })
    .withMessage('Tenure must be between 3 and 360 months'),
  handleValidationErrors,
];

// Profile update validation
const validateProfileUpdate = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('First name must be at least 2 characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Last name must be at least 2 characters'),
  body('phone')
    .optional()
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be 10 digits'),
  handleValidationErrors,
];

module.exports = {
  validateRegister,
  validateLogin,
  validateAccountCreation,
  validateTransfer,
  validateBeneficiary,
  validateLoanApplication,
  validateProfileUpdate,
  handleValidationErrors,
};
