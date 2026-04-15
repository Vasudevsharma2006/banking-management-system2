// SMS Service (Twilio-like integration)
// For production, use Twilio or similar provider

const sendSMS = async (phoneNumber, message) => {
  try {
    // This is a mock implementation
    // In production, integrate with Twilio or AWS SNS
    console.log(`SMS sent to ${phoneNumber}: ${message}`);
    return true;
  } catch (error) {
    console.error('Error sending SMS:', error.message);
    throw new Error('Failed to send SMS');
  }
};

const smsTemplates = {
  loginOTP: (otp) => `Your Banking System OTP is ${otp}. Do not share with anyone. Valid for 5 minutes.`,
  
  transactionOTP: (otp, amount) => `Your OTP for ₹${amount} transaction is ${otp}. Valid for 5 minutes.`,
  
  transactionSuccess: (amount, type) => `Your ${type} of ₹${amount} has been completed successfully.`,
  
  transactionFailed: (amount, reason) => `Your transaction of ₹${amount} failed. Reason: ${reason}`,
  
  newLogin: (device, location) => `Your account was accessed from ${device} at ${location}. If not you, contact support.`,
  
  loanApproved: (loanId, amount) => `Your loan ${loanId} of ₹${amount} has been approved!`,
};

module.exports = {
  sendSMS,
  smsTemplates,
};
