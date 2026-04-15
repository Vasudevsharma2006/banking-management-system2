const generateAccountNumber = () => {
  // Format: BANK + YEAR + RANDOM (16 digits total)
  const prefix = 'BANK';
  const year = new Date().getFullYear().toString().slice(2);
  const random = Math.floor(Math.random() * 1000000000000).toString().padStart(12, '0');
  return `${prefix}${year}${random}`;
};

const generateIFSCCode = () => {
  // Format: BANK0001001
  return 'BANK0001001';
};

const generateLoanId = () => {
  // Format: LN + YEAR + RANDOM
  const prefix = 'LN';
  const year = new Date().getFullYear().toString().slice(2);
  const random = Math.floor(Math.random() * 10000000).toString().padStart(8, '0');
  return `${prefix}${year}${random}`;
};

const generateTransactionId = () => {
  // Format: TXN + TIMESTAMP + RANDOM
  const timestamp = Date.now().toString();
  const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
  return `TXN${timestamp}${random}`;
};

const calculateEMI = (principal, annualRate, months) => {
  const monthlyRate = annualRate / 12 / 100;
  const numerator = principal * monthlyRate * Math.pow(1 + monthlyRate, months);
  const denominator = Math.pow(1 + monthlyRate, months) - 1;
  const emi = numerator / denominator;
  return Math.round(emi);
};

const calculateLoanDetails = (loanAmount, interestRate, tenureMonths) => {
  const emiAmount = calculateEMI(loanAmount, interestRate, tenureMonths);
  const totalPayable = emiAmount * tenureMonths;
  const totalInterest = totalPayable - loanAmount;

  return {
    emiAmount,
    totalPayable,
    totalInterest,
    interestPerMonth: (totalInterest / tenureMonths).toFixed(2),
  };
};

const maskAccountNumber = (accountNumber) => {
  const length = accountNumber.length;
  const lastFour = accountNumber.slice(length - 4);
  return `****${lastFour}`;
};

const maskCardNumber = (cardNumber) => {
  const lastFour = cardNumber.slice(-4);
  return `****-****-****-${lastFour}`;
};

module.exports = {
  generateAccountNumber,
  generateIFSCCode,
  generateLoanId,
  generateTransactionId,
  calculateEMI,
  calculateLoanDetails,
  maskAccountNumber,
  maskCardNumber,
};
