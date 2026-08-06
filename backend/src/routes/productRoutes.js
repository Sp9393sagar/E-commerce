const express = require('express');
const productController = require('../controller/productController');
const { requireAdmin, verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken);

router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);

router.post('/', requireAdmin, productController.createProduct);
router.put('/:id', requireAdmin, productController.updateProduct);
router.delete('/:id', requireAdmin, productController.deleteProduct);

module.exports = router;
