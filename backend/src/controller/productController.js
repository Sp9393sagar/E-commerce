const productService = require('../service/product.service');

const sendError = (res, error) => {
	return res.status(error.statusCode || 500).json({
		message: error.message || 'Internal server error',
	});
};

const createProduct = async (req, res) => {
	try {
		const product = await productService.createProduct(req.body);
		return res.status(201).json({
			message: 'Product created successfully',
			product,
		});
	} catch (error) {
		return sendError(res, error);
	}
};

const getProducts = async (req, res) => {
	try {
		const result = await productService.getProducts(req.query);
		return res.status(200).json({
			message: 'Products fetched successfully',
			...result,
		});
	} catch (error) {
		return sendError(res, error);
}
};

const getProductById = async (req, res) => {
	try {
		const product = await productService.getProductById(req.params.id);
		return res.status(200).json({
			message: 'Product fetched successfully',
			product,
		});
	} catch (error) {
		return sendError(res, error);
	}
};

const updateProduct = async (req, res) => {
	try {
		const product = await productService.updateProduct(req.params.id, req.body);
		return res.status(200).json({
			message: 'Product updated successfully',
			product,
		});
	} catch (error) {
		return sendError(res, error);
	}
};

const deleteProduct = async (req, res) => {
	try {
		await productService.deleteProduct(req.params.id);
		return res.status(200).json({
			message: 'Product deleted successfully',
		});
	} catch (error) {
		return sendError(res, error);
	}
};

module.exports = {
	createProduct,
	getProducts,
	getProductById,
	updateProduct,
	deleteProduct,
};