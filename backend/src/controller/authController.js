const authService = require('../services/auth.service');

const registerUser = async (req, res, next) => {
	try {
		const result = await authService.registerUser(req.body);

		return res.status(201).json({
			success: true,
			message: 'User registered successfully',
			data: result,
		});
	} catch (error) {
		return next(error);
	}
};

const loginUser = async (req, res, next) => {
	try {
		const result = await authService.loginUser(req.body);

		return res.status(200).json({
			success: true,
			message: 'Login successful',
			data: result,
		});
	} catch (error) {
		return next(error);
	}
};

const refreshUserToken = async (req, res, next) => {
	try {
		const result = await authService.refreshToken(req.body.refreshToken);

		return res.status(200).json({
			success: true,
			message: 'Token refreshed successfully',
			data: result,
		});
	} catch (error) {
		return next(error);
	}
};

const logoutUser = async (req, res, next) => {
	try {
		await authService.logoutUser(req.body.refreshToken);

		return res.status(200).json({
			success: true,
			message: 'Logout successful',
		});
	} catch (error) {
		return next(error);
	}
};

module.exports = {
	registerUser,
	loginUser,
	refreshUserToken,
	logoutUser,
};

const { sendPasswordReset, resetPassword, sendVerificationEmail, verifyEmail } = require('../services/auth.service');

const forgotPassword = async (req, res, next) => {
	try {
		await sendPasswordReset(req.body.email);
		return res.status(200).json({ success: true, message: 'If the email exists, a reset link has been sent' });
	} catch (error) {
		return next(error);
	}
};

const resetPasswordController = async (req, res, next) => {
	try {
		await resetPassword(req.body.token, req.body.password);
		return res.status(200).json({ success: true, message: 'Password has been reset' });
	} catch (error) {
		return next(error);
	}
};

const sendVerification = async (req, res, next) => {
	try {
		const user = req.user || null;
		if (!user) {
			return res.status(401).json({ success: false, message: 'Authentication required' });
		}

		await sendVerificationEmail(user);
		return res.status(200).json({ success: true, message: 'Verification email sent' });
	} catch (error) {
		return next(error);
	}
};

const verifyEmailController = async (req, res, next) => {
	try {
		const user = await verifyEmail(req.body.token);
		return res.status(200).json({ success: true, message: 'Email verified', data: user });
	} catch (error) {
		return next(error);
	}
};

module.exports.forgotPassword = forgotPassword;
module.exports.resetPasswordController = resetPasswordController;
module.exports.sendVerification = sendVerification;
module.exports.verifyEmailController = verifyEmailController;