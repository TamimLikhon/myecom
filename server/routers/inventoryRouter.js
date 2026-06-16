import { Router } from 'express';
import { getAllInventory, getCategorizedInventory, singleInventoryBySlug, getInventoryByCategory, createInventory, updateInventory, deleteInventory } from '../controllers/inventoryController.js';
import { identifier } from '../middlewares/identification.js';
import { requireAdmin } from '../middlewares/checkadmin.js';
const router = Router();

router.get('/categorized', getCategorizedInventory);
router.get('/category/:categoryId', getInventoryByCategory);
router.get('/', getAllInventory);
router.get('/:slug', singleInventoryBySlug);
router.post('/create', identifier, requireAdmin, createInventory);
router.put('/update/:id', identifier, requireAdmin, updateInventory);
router.delete('/delete/:id', identifier, requireAdmin, deleteInventory);

export default router;
