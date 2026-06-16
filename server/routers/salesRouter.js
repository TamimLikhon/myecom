import { Router } from 'express';
import { getAllSales, singleSale, createSale, deleteSale } from '../controllers/salesController.js';
import { identifier } from '../middlewares/identification.js';
import { requireAdmin } from '../middlewares/checkadmin.js';
import { requireModerator } from '../middlewares/checkModerator.js';
const router = Router();

router.get('/', getAllSales);
router.get('/:id', singleSale);
router.post('/create', identifier, requireModerator, createSale);
router.delete('/delete/:id', identifier, requireAdmin, deleteSale);

export default router;
