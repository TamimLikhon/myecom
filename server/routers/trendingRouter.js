import { Router } from 'express';
import { getTrendingProducts } from '../controllers/trendingController.js';

const router = Router();

router.get('/', getTrendingProducts);

export default router;
