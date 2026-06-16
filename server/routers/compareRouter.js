import { Router } from 'express';
import { addToCompare, getCompare, removeFromCompare } from '../controllers/compareController.js';
import { identifier } from '../middlewares/identification.js';
const router = Router();

router.post('/add', identifier, addToCompare);
router.get('/', identifier, getCompare);
router.delete('/:productId', identifier, removeFromCompare);

export default router;
