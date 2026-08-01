const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema(
	{
		cart: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Cart',
			required: true,
		},
		product: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Product',
			required: true,
		},
		quantity: {
			type: Number,
			required: true,
			default: 1,
			min: 1,
		},
		unitPrice: {
			type: Number,
			required: true,
			min: 0,
		},
		selectedVariant: {
			type: mongoose.Schema.Types.Mixed,
			default: {},
		},
	},
	{
		timestamps: true,
	}
);

cartItemSchema.virtual('lineTotal').get(function lineTotal() {
	return this.quantity * this.unitPrice;
});

cartItemSchema.set('toJSON', { virtuals: true });
cartItemSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('CartItem', cartItemSchema);
