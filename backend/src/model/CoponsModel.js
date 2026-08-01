const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
	{
		code: {
			type: String,
			required: true,
			unique: true,
			uppercase: true,
			trim: true,
		},
		description: {
			type: String,
			trim: true,
		},
		discountType: {
			type: String,
			enum: ['percent', 'fixed'],
			required: true,
		},
		discountValue: {
			type: Number,
			required: true,
			min: 0,
		},
		minimumOrderAmount: {
			type: Number,
			default: 0,
			min: 0,
		},
		maximumDiscountAmount: {
			type: Number,
			default: null,
			min: 0,
		},
		usageLimit: {
			type: Number,
			default: null,
			min: 1,
		},
		usedCount: {
			type: Number,
			default: 0,
			min: 0,
		},
		startsAt: {
			type: Date,
			default: Date.now,
		},
		endsAt: {
			type: Date,
		},
		isActive: {
			type: Boolean,
			default: true,
		},
	},
	{
		timestamps: true,
	}
);

module.exports = mongoose.model('Coupon', couponSchema);
