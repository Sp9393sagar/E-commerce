const productRepository = require('../repository/product.repository');

module.exports = {
  createProduct: productRepository.createProduct,
  getProducts: productRepository.getProducts,
  getProductById: productRepository.getProductById,
  updateProduct: productRepository.updateProduct,
  deleteProduct: productRepository.deleteProduct,
  exists: productRepository.exists,
};
