import { Router } from 'express';
import { getAllInventory, singleInventory, createInventory, updateInventory, deleteInventory } from '../controllers/inventoryController';
import { identifier } from '../middlewares/identification';
import { requireAdmin } from '../middlewares/checkadmin';
const router = Router();

router.get('/', getAllInventory);
router.get('/:id', singleInventory);
router.post('/create', identifier, requireAdmin, createInventory);
router.put('/update/:id', identifier, requireAdmin, updateInventory);
router.delete('/delete/:id', identifier, requireAdmin, deleteInventory);

export default router;
