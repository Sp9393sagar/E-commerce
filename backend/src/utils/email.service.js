const logger = require('../config/logger');

// Simple email sender abstraction. Replace with real provider in production.
const sendEmail = async ({ to, subject, text, html }) => {
  logger.info('Sending email', { to, subject });
  // For now we just log the email contents; in prod, integrate SendGrid/Mailgun/SES
  logger.info('Email content', { to, subject, text, html });
};

module.exports = {
  sendEmail,
};
