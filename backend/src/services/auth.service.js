const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const RefreshToken = require('../models/refreshToken.model');
const env = require('../config/env');

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const issueTokens = async (user) => {
  const accessToken = jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN || '15m' }
  );

  const refreshToken = crypto.randomBytes(40).toString('hex');
  const refreshTokenHash = hashToken(refreshToken);

  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7);

  await RefreshToken.create({
    user: user._id,
    tokenHash: refreshTokenHash,
    expiresAt,
  });

  return { accessToken, refreshToken, expiresAt };
};

const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw createHttpError(409, 'User already exists');
  }

  const user = await User.create({ name, email: email.toLowerCase(), password });
  const tokens = await issueTokens(user);

  return {
    user,
    ...tokens,
  };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw createHttpError(401, 'Invalid credentials');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw createHttpError(401, 'Invalid credentials');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const tokens = await issueTokens(user);

  return {
    user,
    ...tokens,
  };
};

const refreshToken = async (refreshTokenValue) => {
  const refreshTokenHash = hashToken(refreshTokenValue);
  const storedToken = await RefreshToken.findOne({ tokenHash: refreshTokenHash });

  if (!storedToken) {
    throw createHttpError(401, 'Invalid refresh token');
  }

  if (storedToken.revokedAt || storedToken.expiresAt < new Date()) {
    throw createHttpError(401, 'Refresh token expired');
  }

  const user = await User.findById(storedToken.user);
  if (!user || !user.isActive) {
    throw createHttpError(401, 'User not found');
  }

  storedToken.lastUsedAt = new Date();
  storedToken.replacedByTokenHash = hashToken(crypto.randomBytes(40).toString('hex'));
  await storedToken.save();

  const tokens = await issueTokens(user);

  return {
    user,
    ...tokens,
  };
};

const logoutUser = async (refreshTokenValue) => {
  const refreshTokenHash = hashToken(refreshTokenValue);
  const storedToken = await RefreshToken.findOne({ tokenHash: refreshTokenHash });

  if (!storedToken) {
    return;
  }

  storedToken.revokedAt = new Date();
  await storedToken.save();
};

// Email verification
const sendVerificationEmail = async (user, origin = 'http://localhost:3000') => {
  const token = crypto.randomBytes(24).toString('hex');
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24 hours

  user.emailVerificationTokenHash = tokenHash;
  await user.save();

  const verifyUrl = `${origin}/api/auth/verify-email?token=${token}`;
  const { sendEmail } = require('../utils/email.service');
  await sendEmail({
    to: user.email,
    subject: 'Verify your email',
    text: `Please verify your email by clicking: ${verifyUrl}`,
    html: `<p>Please verify your email by clicking: <a href="${verifyUrl}">Verify Email</a></p>`,
  });
};

const verifyEmail = async (token) => {
  const tokenHash = hashToken(token);
  const user = await User.findOne({ emailVerificationTokenHash: tokenHash }).select('+emailVerificationTokenHash');

  if (!user) {
    throw createHttpError(400, 'Invalid or expired verification token');
  }

  user.emailVerifiedAt = new Date();
  user.emailVerificationTokenHash = null;
  await user.save();

  return user;
};

// Password reset
const sendPasswordReset = async (email, origin = 'http://localhost:3000') => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    // Avoid leaking user existence
    return;
  }

  const token = crypto.randomBytes(24).toString('hex');
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

  user.passwordResetTokenHash = tokenHash;
  user.passwordResetExpires = expiresAt;
  await user.save();

  const resetUrl = `${origin}/api/auth/reset-password?token=${token}`;
  const { sendEmail } = require('../utils/email.service');
  await sendEmail({
    to: user.email,
    subject: 'Reset your password',
    text: `Reset your password by clicking: ${resetUrl}`,
    html: `<p>Reset your password by clicking: <a href="${resetUrl}">Reset Password</a></p>`,
  });
};

const resetPassword = async (token, newPassword) => {
  const tokenHash = hashToken(token);
  const user = await User.findOne({ passwordResetTokenHash: tokenHash }).select('+passwordResetTokenHash +passwordResetExpires');

  if (!user || !user.passwordResetExpires || user.passwordResetExpires < new Date()) {
    throw createHttpError(400, 'Invalid or expired password reset token');
  }

  user.password = newPassword;
  user.passwordResetTokenHash = null;
  user.passwordResetExpires = null;
  await user.save();

  return user;
};

module.exports = {
  registerUser,
  loginUser,
  refreshToken,
  logoutUser,
};
