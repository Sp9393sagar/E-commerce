const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
		},
		description: {
			type: String,
			required: true,
			trim: true,
		},
		price: {
			type: Number,
			required: true,
			min: [0.01, 'Price must be greater than 0'],
		},
		stock: {
			type: Number,
			default: 0,
			min: 0,
		},
		imageUrl: {
			type: String,
			trim: true,
			validate: {
				validator(value) {
					if (!value) {
						return true;
					}

					try {
						new URL(value);
						return true;
					} catch (error) {
						return false;
					}
				},
				message: 'imageUrl must be a valid URL',
			},
		},
		categoryId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Category',
			required: true,
		},
	},
	{
		timestamps: true,
		toJSON: {
			virtuals: true,
			transform(doc, ret) {
				ret.id = ret._id;
				delete ret._id;
				delete ret.__v;
				return ret;
			},
		},
	}
);

productSchema.index({ name: 1, categoryId: 1 }, { unique: true });

module.exports = mongoose.model('Product', productSchema);
