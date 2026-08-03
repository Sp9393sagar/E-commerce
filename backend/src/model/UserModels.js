const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
	{
		fullName: {
			type: String,
			required: true,
			trim: true,
		},
		phone: {
			type: String,
			trim: true,
		},
		line1: {
			type: String,
			required: true,
			trim: true,
		},
		line2: {
			type: String,
			trim: true,
		},
		city: {
			type: String,
			required: true,
			trim: true,
		},
		state: {
			type: String,
			required: true,
			trim: true,
		},
		postalCode: {
			type: String,
			required: true,
			trim: true,
		},
		country: {
			type: String,
			required: true,
			trim: true,
			default: 'India',
		},
		isDefault: {
			type: Boolean,
			default: false,
		},
	},
	{ _id: false }
);

const userSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
		},
		email: {
			type: String,
			required: true,
			unique: true,
			lowercase: true,
			trim: true,
		},
		password: {
			type: String,
			required: true,
			minlength: 6,
			select: false,
		},
		phone: {
			type: String,
			trim: true,
		},
		avatar: {
			type: String,
			trim: true,
		},
		role: {
			type: String,
			enum: ['customer', 'admin'],
			default: 'customer',
		},
		addresses: [addressSchema],
		isActive: {
			type: Boolean,
			default: true,
		},
		lastLoginAt: {
			type: Date,
		},
	},
	{
		timestamps: true,
	}
);

userSchema.set('toJSON', {
	transform: function transform(doc, ret) {
		delete ret.password;
		return ret;
	},
});

userSchema.pre('save', async function hashPassword(next) {
	if (!this.isModified('password')) {
		return next();
	}

	try {
		const salt = await bcrypt.genSalt(10);
		this.password = await bcrypt.hash(this.password, salt);
		return next();
	} catch (error) {
		return next(error);
	}
});

userSchema.methods.comparePassword = function comparePassword(password) {
	return bcrypt.compare(password, this.password);
};

userSchema.methods.generateAuthToken = function generateAuthToken() {
	return jwt.sign(
		{
			id: this._id,
			email: this.email,
			role: this.role,
		},
		process.env.JWT_SECRET,
		{
			expiresIn: process.env.JWT_EXPIRES_IN || '7d',
		}
	);
};

module.exports = mongoose.model('User', userSchema);
