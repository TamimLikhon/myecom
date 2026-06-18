import { Router } from 'express';
import {
  getAllInventory,
  getCategorizedInventory,
  getInventoryByCategory,
  singleInventoryBySlug,
  createInventory,
  updateInventory,
  deleteInventory,
  searchInventory,
} from '../controllers/inventoryController.js';
import {identifier} from '../middlewares/identification.js';
import { requireRole } from '../middlewares/checkinvrole.js';

const router = Router();

router.get('/categorized', getCategorizedInventory);
router.get('/category/:categoryId', getInventoryByCategory);
router.get('/search', searchInventory);
router.get('/', getAllInventory);
router.get('/:slug', singleInventoryBySlug);
router.post('/create', identifier, requireRole, createInventory);
router.put('/update/:id', identifier, requireRole, updateInventory);
router.delete('/delete/:id', identifier, requireRole, deleteInventory);

export default router;
