const mongoose = require('mongoose');

const slugify = (value) =>
  value
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    alt: {
      type: String,
      trim: true,
    },
    isPrimary: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    price: {
      type: Number,
      required: true,
      min: [0, 'Price must be greater than or equal to 0'],
    },
    salePrice: {
      type: Number,
      min: [0, 'Sale price must be greater than or equal to 0'],
      validate: {
        validator(value) {
          if (value == null) {
            return true;
          }

          return typeof this.price === 'number' ? value < this.price : true;
        },
        message: 'salePrice must be less than price',
      },
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
    sku: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    brand: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    imageUrl: {
      type: String,
      trim: true,
    },
    images: {
      type: [imageSchema],
      default: [],
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    attributes: {
      type: Map,
      of: String,
      default: {},
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    averageRating: {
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
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

productSchema.pre('validate', function setProductSlug(next) {
  if (this.name && (!this.slug || this.isModified('name'))) {
    this.slug = slugify(this.name);
  }

  if (!this.sku && this.name) {
    this.sku = `${slugify(this.name)}-${Date.now()}`.toUpperCase();
  }

  if (this.imageUrl) {
    try {
      new URL(this.imageUrl);
    } catch (error) {
      return next(new Error('imageUrl must be a valid URL'));
    }
  }

  next();
});

productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ categoryId: 1, isActive: 1, isFeatured: 1 });
productSchema.index({ price: 1, stock: 1 });

module.exports = mongoose.model('Product', productSchema);