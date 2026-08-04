const Product = require('../models/product.model');

const createProduct = async (productData) => {
	return Product.create(productData);
};

const buildQuery = ({ search, categoryId, minPrice, maxPrice, inStock }) => {
	const query = {};

	if (search) {
		query.$or = [
			{ name: { $regex: search, $options: 'i' } },
			{ description: { $regex: search, $options: 'i' } },
		];
	}

	if (categoryId) {
		query.categoryId = categoryId;
	}

	if (minPrice !== undefined || maxPrice !== undefined) {
		query.price = {};

		if (minPrice !== undefined) {
			query.price.$gte = minPrice;
		}

		if (maxPrice !== undefined) {
			query.price.$lte = maxPrice;
		}
	}

	if (inStock !== undefined) {
		query.stock = inStock ? { $gt: 0 } : 0;
	}

	return query;
};

const getProducts = async (filters = {}) => {
	const {
		search,
		categoryId,
		minPrice,
		maxPrice,
		inStock,
		page = 1,
		pageSize = 10,
		sortBy = 'createdAt',
		direction = 'desc',
	} = filters;

	const query = buildQuery({ search, categoryId, minPrice, maxPrice, inStock });
	const safePage = Math.max(Number(page) || 1, 1);
	const safePageSize = Math.max(Number(pageSize) || 10, 1);
	const sortDirection = direction === 'asc' ? 1 : -1;
	const sort = { [sortBy]: sortDirection };

	const [products, totalRecords] = await Promise.all([
		Product.find(query)
			.populate('categoryId', 'name')
			.sort(sort)
			.skip((safePage - 1) * safePageSize)
			.limit(safePageSize),
		Product.countDocuments(query),
	]);

	return {
		products,
		currentPage: safePage,
		pageSize: safePageSize,
		totalRecords,
		totalPages: Math.ceil(totalRecords / safePageSize),
	};
};

const getProductById = async (id) => {
	return Product.findById(id).populate('categoryId', 'name');
};

const updateProduct = async (id, updateData) => {
	return Product.findByIdAndUpdate(id, updateData, {
		new: true,
		runValidators: true,
	}).populate('categoryId', 'name');
};

const deleteProduct = async (id) => {
	return Product.findByIdAndDelete(id);
};

const exists = async (name, categoryId, excludeId = null) => {
	const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const query = {
		name: new RegExp(`^${escapedName}$`, 'i'),
		categoryId,
	};

	if (excludeId) {
		query._id = { $ne: excludeId };
	}

	return Product.exists(query);
};

module.exports = {
	createProduct,
	getProducts,
	getProductById,
	updateProduct,
	deleteProduct,
	exists,
};