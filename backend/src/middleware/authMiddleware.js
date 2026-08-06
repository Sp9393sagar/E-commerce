const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const env = require('../config/env');

const verifyToken = async (req, res, next) => {
	const authHeader = req.headers.authorization;

	if (!authHeader || !authHeader.startsWith('Bearer ')) {
		return res.status(401).json({ success: false, message: 'Access token is required' });
	}

	const token = authHeader.split(' ')[1];

	try {
		const decoded = jwt.verify(token, env.JWT_SECRET);
		const user = await User.findById(decoded.id).select('-password');

		if (!user || !user.isActive) {
			return res.status(401).json({ success: false, message: 'Invalid or expired token' });
		}

		req.user = user;
		return next();
	} catch (error) {
		return res.status(401).json({ success: false, message: 'Invalid or expired token' });
	}
};

const requireAdmin = (req, res, next) => {
	if (!req.user || req.user.role !== 'admin') {
		return res.status(403).json({ success: false, message: 'Admin access required' });
	}

	return next();
};

module.exports = {
	verifyToken,
	requireAdmin,
};