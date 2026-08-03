const Category = require('../model/CategoriesModel');
const productRepository = require('../repository/product.repository');

const allowedSortFields = new Set(['name', 'price', 'createdAt']);

const createHttpError = (statusCode, message) => {
	const error = new Error(message);
	error.statusCode = statusCode;
	return error;
};

const parseNumber = (value) => {
	if (value === undefined || value === null || value === '') {
		return undefined;
	}

	const parsed = Number(value);
	return Number.isNaN(parsed) ? undefined : parsed;
};

const parseBoolean = (value) => {
	if (value === undefined || value === null || value === '') {
		return undefined;
	}

	if (value === true || value === 'true') {
		return true;
	}

	if (value === false || value === 'false') {
		return false;
	}

	return undefined;
};

const isValidUrl = (value) => {
	if (!value) {
		return true;
	}

	try {
		new URL(value);
		return true;
	} catch (error) {
		return false;
	}
};

const validateProductPayload = (payload, isUpdate = false) => {
	const errors = [];

	if (!isUpdate || payload.name !== undefined) {
		if (!payload.name || !String(payload.name).trim()) {
			errors.push('Name is required');
		}
	}

	if (!isUpdate || payload.description !== undefined) {
		if (!payload.description || !String(payload.description).trim()) {
			errors.push('Description is required');
		}
	}

	if (!isUpdate || payload.price !== undefined) {
		const price = parseNumber(payload.price);
		if (price === undefined || price <= 0) {
			errors.push('Price must be greater than 0');
		}
	}

	if (!isUpdate || payload.stock !== undefined) {
		const stock = parseNumber(payload.stock);
		if (stock !== undefined && stock < 0) {
			errors.push('Stock must be greater than or equal to 0');
		}
	}

	if (!isUpdate || payload.imageUrl !== undefined) {
		if (!isValidUrl(payload.imageUrl)) {
			errors.push('Image URL must be a valid URL');
		}
	}

	if (!isUpdate || payload.categoryId !== undefined) {
		if (!payload.categoryId) {
			errors.push('Category must be provided');
		}
	}

	if (errors.length > 0) {
		throw createHttpError(400, errors.join(', '));
	}
};

const normalizeProductPayload = (payload) => ({
	name: payload.name?.trim(),
	description: payload.description?.trim(),
	price: parseNumber(payload.price),
	stock: parseNumber(payload.stock) ?? 0,
	imageUrl: payload.imageUrl?.trim() || undefined,
	categoryId: payload.categoryId,
});

const createProduct = async (payload) => {
	validateProductPayload(payload);

	const categoryExists = await Category.exists({ _id: payload.categoryId });
	if (!categoryExists) {
		throw createHttpError(400, 'Invalid category');
	}

	const duplicateProduct = await productRepository.exists(payload.name.trim(), payload.categoryId);
	if (duplicateProduct) {
		throw createHttpError(409, 'Duplicate product');
	}

	return productRepository.createProduct(normalizeProductPayload(payload));
};

const getProducts = async (query) => {
	const sortBy = allowedSortFields.has(query.sortBy) ? query.sortBy : 'createdAt';
	const direction = query.direction === 'asc' ? 'asc' : 'desc';

	return productRepository.getProducts({
		search: query.search?.trim(),
		categoryId: query.category ? query.category : undefined,
		minPrice: parseNumber(query.minPrice),
		maxPrice: parseNumber(query.maxPrice),
		inStock: parseBoolean(query.inStock),
		page: parseNumber(query.page) || 1,
		pageSize: parseNumber(query.pageSize) || 10,
		sortBy,
		direction,
	});
};

const getProductById = async (id) => {
	const product = await productRepository.getProductById(id);

	if (!product) {
		throw createHttpError(404, 'Product not found');
	}

	return product;
};

const updateProduct = async (id, payload) => {
	validateProductPayload(payload, true);

	const existingProduct = await productRepository.getProductById(id);
	if (!existingProduct) {
		throw createHttpError(404, 'Product not found');
	}

	const nextCategoryId = payload.categoryId || existingProduct.categoryId;
	if (payload.categoryId) {
		const categoryExists = await Category.exists({ _id: payload.categoryId });
		if (!categoryExists) {
			throw createHttpError(400, 'Invalid category');
		}
	}

	const nextName = payload.name?.trim() || existingProduct.name;
	const duplicateProduct = await productRepository.exists(nextName, nextCategoryId, id);
	if (duplicateProduct) {
		throw createHttpError(409, 'Duplicate product');
	}

	return productRepository.updateProduct(id, {
		...(payload.name !== undefined ? { name: payload.name.trim() } : {}),
		...(payload.description !== undefined ? { description: payload.description.trim() } : {}),
		...(payload.price !== undefined ? { price: parseNumber(payload.price) } : {}),
		...(payload.stock !== undefined ? { stock: parseNumber(payload.stock) } : {}),
		...(payload.imageUrl !== undefined ? { imageUrl: payload.imageUrl?.trim() || undefined } : {}),
		...(payload.categoryId !== undefined ? { categoryId: payload.categoryId } : {}),
	});
};

const deleteProduct = async (id) => {
	const product = await productRepository.deleteProduct(id);

	if (!product) {
		throw createHttpError(404, 'Product not found');
	}

	return product;
};

module.exports = {
	createProduct,
	getProducts,
	getProductById,
	updateProduct,
	deleteProduct,
};