const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
			required: true,
			unique: true,
		},
		items: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: 'CartItem',
			},
		],
		status: {
			type: String,
			enum: ['active', 'ordered', 'abandoned'],
			default: 'active',
		},
		coupon: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Coupon',
			default: null,
		},
		currency: {
			type: String,
			default: 'INR',
		},
	},
	{
		timestamps: true,
	}
);

cartSchema.virtual('itemCount').get(function itemCount() {
	return this.items ? this.items.length : 0;
});

module.exports = mongoose.model('Cart', cartSchema);
