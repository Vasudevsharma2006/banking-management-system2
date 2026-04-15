const crypto = require('crypto');

const otpStore = new Map(); // In-memory OTP store (use Redis in production)

const generateOTP = (length = 6) => {
  return Math.floor(Math.random() * Math.pow(10, length))
    .toString()
    .padStart(length, '0');
};

const storeOTP = (email, otp, expiryMinutes = 5) => {
  const expiryTime = Date.now() + expiryMinutes * 60 * 1000;
  otpStore.set(email, {
    otp,
    expiryTime,
    attempts: 0,
  });
};

const verifyOTP = (email, otp, maxAttempts = 3) => {
  const otpData = otpStore.get(email);

  if (!otpData) {
    return { success: false, message: 'OTP not found or expired' };
  }

  if (Date.now() > otpData.expiryTime) {
    otpStore.delete(email);
    return { success: false, message: 'OTP has expired' };
  }

  if (otpData.attempts >= maxAttempts) {
    otpStore.delete(email);
    return { success: false, message: 'Maximum OTP attempts exceeded' };
  }

  otpData.attempts += 1;

  if (otpData.otp === otp) {
    otpStore.delete(email);
    return { success: true, message: 'OTP verified successfully' };
  }

  return { success: false, message: 'Invalid OTP' };
};

const getOTPAttempts = (email) => {
  const otpData = otpStore.get(email);
  return otpData ? otpData.attempts : 0;
};

const clearOTP = (email) => {
  otpStore.delete(email);
};

module.exports = {
  generateOTP,
  storeOTP,
  verifyOTP,
  getOTPAttempts,
  clearOTP,
};
