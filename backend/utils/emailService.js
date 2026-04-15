const nodemailer = require('nodemailer');

// Create email transporter
let transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Email verification disabled - set EMAIL_USER/EMAIL_PASSWORD to enable
/*
if (process.env.NODE_ENV !== 'test') {
  transporter.verify((error) => {
    if (error) {
      console.warn('Email service unavailable:', error.message);
    }
  });
}
*/

const sendEmail = async (to, subject, htmlContent) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER || 'no-reply@bankingsystem.com',
      to,
      subject,
      html: htmlContent,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${to}`);
    return true;
  } catch (error) {
    console.error('Error sending email:', error.message);
    throw new Error('Failed to send email');
  }
};

// Email templates
const templates = {
  welcomeEmail: (firstName) => `
    <h2>Welcome to Banking Management System</h2>
    <p>Hello ${firstName},</p>
    <p>Your account has been successfully created. You can now login with your credentials.</p>
    <p><strong>Important:</strong> Never share your password with anyone.</p>
    <p>Best regards,<br/>Banking Management System</p>
  `,

  loginAlert: (firstName, timestamp, location) => `
    <h2>Login Alert</h2>
    <p>Hello ${firstName},</p>
    <p>Your account was accessed on ${timestamp} from ${location}.</p>
    <p>If this wasn't you, please contact our support immediately.</p>
    <p>Best regards,<br/>Banking Management System</p>
  `,

  transactionAlert: (firstName, amount, type, status) => `
    <h2>Transaction ${status}</h2>
    <p>Hello ${firstName},</p>
    <p>A ${type} transaction of ₹${amount} has been ${status}.</p>
    <p>Transaction ID: #${new Date().getTime()}</p>
    <p>Best regards,<br/>Banking Management System</p>
  `,

  otpEmail: (firstName, otp, expiryMinutes = 5) => `
    <h2>OTP Verification</h2>
    <p>Hello ${firstName},</p>
    <p>Your One-Time Password (OTP) is: <strong>${otp}</strong></p>
    <p>This OTP is valid for ${expiryMinutes} minutes.</p>
    <p><strong>Do not share this OTP with anyone.</strong></p>
    <p>Best regards,<br/>Banking Management System</p>
  `,

  kycRejection: (firstName, reason) => `
    <h2>KYC Verification - Documents Rejected</h2>
    <p>Hello ${firstName},</p>
    <p>Your KYC documents have been rejected.</p>
    <p><strong>Reason:</strong> ${reason}</p>
    <p>Please re-submit the required documents for verification.</p>
    <p>Best regards,<br/>Banking Management System</p>
  `,

  loanApproval: (firstName, loanId, amount, emi) => `
    <h2>Loan Approved!</h2>
    <p>Hello ${firstName},</p>
    <p>Your loan application has been approved!</p>
    <p><strong>Loan Amount:</strong> ₹${amount}</p>
    <p><strong>EMI Amount:</strong> ₹${emi}</p>
    <p><strong>Loan ID:</strong> ${loanId}</p>
    <p>The funds will be credited to your account shortly.</p>
    <p>Best regards,<br/>Banking Management System</p>
  `,

  loanRejection: (firstName, reason) => `
    <h2>Loan Application - Rejected</h2>
    <p>Hello ${firstName},</p>
    <p>We regret to inform you that your loan application has been rejected.</p>
    <p><strong>Reason:</strong> ${reason}</p>
    <p>You can apply again after 30 days.</p>
    <p>Best regards,<br/>Banking Management System</p>
  `,
};

module.exports = {
  sendEmail,
  templates,
};
