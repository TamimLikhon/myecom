import { Router } from 'express';
import { singleProductBySlug, getAllProducts } from '../controllers/productsController.js';
const router = Router();

router.get('/all-products', getAllProducts);
router.get('/slug/:slug', singleProductBySlug);
//product by category
//product by subcategory

export default router;
