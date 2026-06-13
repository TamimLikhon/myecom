import { Router } from 'express';
import { getAllSales, singleSale, createSale, deleteSale } from '../controllers/salesController';
import { identifier } from '../middlewares/identification';
import { requireAdmin } from '../middlewares/checkadmin';
import { requireModerator } from '../middlewares/checkModerator';
const router = Router();

router.get('/', getAllSales);
router.get('/:id', singleSale);
router.post('/create', identifier, requireModerator, createSale);
router.delete('/delete/:id', identifier, requireAdmin, deleteSale);

export default router;
