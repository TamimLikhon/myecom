import { Router } from 'express';
import {
  getAllInventory,
  getCategorizedInventory,
  getInventoryByCategory,
  getInventoryBySubCategory,
  singleInventoryBySlug,
  createInventory,
  updateInventory,
  deleteInventory,
  searchInventory
} from '../controllers/inventoryController.js';
import {identifier} from '../middlewares/identification.js';
import { requireAdmin } from '../middlewares/checkadmin.js';

const router = Router();

router.get('/categorized', identifier, requireAdmin, getCategorizedInventory);
router.get('/category/:categoryId', identifier, requireAdmin, getInventoryByCategory);
router.get('/subcategory/:subcategoryId', identifier, requireAdmin, getInventoryBySubCategory);
router.get('/search', identifier, requireAdmin, searchInventory);
router.get('/', identifier, requireAdmin, getAllInventory);
router.get('/:slug', identifier, requireAdmin, singleInventoryBySlug);
router.post('/create', identifier, requireAdmin, createInventory);
router.put('/update/:id', identifier, requireAdmin, updateInventory);
router.delete('/delete/:id', identifier, requireAdmin, deleteInventory);

export default router;
