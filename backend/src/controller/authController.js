const User = require('../models/user.model');

const registerUser = async (req, res) => {
	try {
		const { name, email, password, phone, avatar } = req.body;

		if (!name || !email || !password) {
			return res.status(400).json({ message: 'name, email, and password are required' });
		}

		const existingUser = await User.findOne({ email: email.toLowerCase() });
		if (existingUser) {
			return res.status(409).json({ message: 'User already exists' });
		}

		const user = await User.create({
			name,
			email,
			password,
			phone,
			avatar,
		});

		const token = user.generateAuthToken();

		return res.status(201).json({
			message: 'User registered successfully',
			token,
			user,
		});
	} catch (error) {
		return res.status(500).json({ message: 'Registration failed', error: error.message });
	}
};

const loginUser = async (req, res) => {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({ message: 'email and password are required' });
		}

		const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
		if (!user) {
			return res.status(401).json({ message: 'Invalid credentials' });
		}

		const isPasswordValid = await user.comparePassword(password);
		if (!isPasswordValid) {
			return res.status(401).json({ message: 'Invalid credentials' });
		}

		user.lastLoginAt = new Date();
		await user.save();

		const token = user.generateAuthToken();

		return res.status(200).json({
			message: 'Login successful',
			token,
			user,
		});
	} catch (error) {
		return res.status(500).json({ message: 'Login failed', error: error.message });
	}
};

module.exports = {
	registerUser,
	loginUser,
};