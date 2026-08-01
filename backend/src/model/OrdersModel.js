const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
	{
		fullName: { type: String, required: true, trim: true },
		phone: { type: String, trim: true },
		line1: { type: String, required: true, trim: true },
		line2: { type: String, trim: true },
		city: { type: String, required: true, trim: true },
		state: { type: String, required: true, trim: true },
		postalCode: { type: String, required: true, trim: true },
		country: { type: String, required: true, trim: true },
	},
	{ _id: false }
);

const orderSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
		orderItems: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: 'OrderItem',
				required: true,
			},
		],
		shippingAddress: {
			type: addressSchema,
			required: true,
		},
		billingAddress: {
			type: addressSchema,
			required: true,
		},
		paymentMethod: {
			type: String,
			enum: ['cod', 'card', 'upi', 'wallet'],
			required: true,
		},
		paymentStatus: {
			type: String,
			enum: ['pending', 'paid', 'failed', 'refunded'],
			default: 'pending',
		},
		status: {
			type: String,
			enum: ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'],
			default: 'pending',
		},
		subtotal: {
			type: Number,
			required: true,
			min: 0,
		},
		discount: {
			type: Number,
			default: 0,
			min: 0,
		},
		shippingFee: {
			type: Number,
			default: 0,
			min: 0,
		},
		tax: {
			type: Number,
			default: 0,
			min: 0,
		},
		total: {
			type: Number,
			required: true,
			min: 0,
		},
		coupon: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Coupon',
			default: null,
		},
		notes: {
			type: String,
			trim: true,
		},
		placedAt: {
			type: Date,
			default: Date.now,
		},
	},
	{
		timestamps: true,
	}
);

module.exports = mongoose.model('Order', orderSchema);
