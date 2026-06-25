import { Router } from 'express';
import { singleProductBySlug, getAllProducts } from '../controllers/productsController.js';
const router = Router();

router.get('/all-products', getAllProducts);
router.get('/slug/:slug', singleProductBySlug);

export default router;
