const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
		},
		slug: {
			type: String,
			required: true,
			unique: true,
			trim: true,
		},
		description: {
			type: String,
			required: true,
			trim: true,
		},
		shortDescription: {
			type: String,
			trim: true,
		},
		price: {
			type: Number,
			required: true,
			min: 0,
		},
		compareAtPrice: {
			type: Number,
			min: 0,
		},
		stock: {
			type: Number,
			default: 0,
			min: 0,
		},
		sku: {
			type: String,
			unique: true,
			sparse: true,
			trim: true,
		},
		brand: {
			type: String,
			trim: true,
		},
		category: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Category',
			required: true,
		},
		images: [
			{
				type: String,
				trim: true,
			},
		],
		tags: [
			{
				type: String,
				trim: true,
			},
		],
		attributes: {
			type: mongoose.Schema.Types.Mixed,
			default: {},
		},
		isFeatured: {
			type: Boolean,
			default: false,
		},
		isActive: {
			type: Boolean,
			default: true,
		},
		ratingAverage: {
			type: Number,
			default: 0,
			min: 0,
			max: 5,
		},
		ratingCount: {
			type: Number,
			default: 0,
			min: 0,
		},
		createdBy: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
		},
	},
	{
		timestamps: true,
	}
);

module.exports = mongoose.model('Product', productSchema);
