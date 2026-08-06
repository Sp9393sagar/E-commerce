const express = require('express');
const { registerUser, loginUser, refreshUserToken, logoutUser, forgotPassword, resetPasswordController, sendVerification, verifyEmailController } = require('../controller/authController');
const { registerRules, loginRules, refreshRules, forgotRules, resetRules, verifyRules, validate } = require('../validators/auth.validator');

const router = express.Router();

router.post('/register', registerRules, validate, registerUser);
router.post('/login', loginRules, validate, loginUser);
router.post('/refresh', refreshRules, validate, refreshUserToken);
router.post('/logout', refreshRules, validate, logoutUser);
router.post('/forgot-password', forgotRules, validate, forgotPassword);
router.post('/reset-password', resetRules, validate, resetPasswordController);
router.post('/send-verification', refreshRules, validate, sendVerification);
router.post('/verify-email', verifyRules, validate, verifyEmailController);

module.exports = router;