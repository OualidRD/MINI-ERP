import express from 'express';
import * as productController from '../controllers/productController.js';
import { authenticate, authorize, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

// Product CRUD operations
router.post('/products', isAdmin, productController.createProduct);
router.get('/products', authorize('admin', 'operator', 'supervisor', 'client'), productController.getAllProducts);
router.get('/products/:id', authorize('admin', 'operator', 'supervisor', 'client'), productController.getProductById);
router.put('/products/:id', isAdmin, productController.updateProduct);
router.delete('/products/:id', isAdmin, productController.deleteProduct);

// Product filtering
router.get('/products/type/:type', authorize('admin', 'operator', 'supervisor', 'client'), productController.getProductsByType);
router.get('/products/category/:category', authorize('admin', 'operator', 'supervisor', 'client'), productController.getProductsByCategory);
router.get('/products/active/list', authorize('admin', 'operator', 'supervisor', 'client'), productController.getActiveProducts);

// Metadata endpoints
router.get('/products/meta/types', authorize('admin', 'operator', 'supervisor'), productController.getProductTypes);
router.get('/products/meta/categories', authorize('admin', 'operator', 'supervisor'), productController.getProductCategories);

export default router;
