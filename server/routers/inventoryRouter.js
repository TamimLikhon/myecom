import { Router } from 'express';
import { getAllInventory, getCategorizedInventory, singleInventoryBySlug, getInventoryByCategory, createInventory, updateInventory, deleteInventory, createVariant, updateVariant, deleteVariant, generateVariants } from '../controllers/inventoryController.js';
import { identifier } from '../middlewares/identification.js';
import { requireAdmin } from '../middlewares/checkadmin.js';
import { requireRole } from '../middlewares/checkinvrole.js';
const router = Router();

router.get('/categorized', getCategorizedInventory);
router.get('/category/:categoryId', getInventoryByCategory);
router.get('/', getAllInventory);

// Generate variants (must be before /:id/variants to match first)
router.post('/:id/variants/generate', identifier, requireRole, generateVariants);

// Single product + variants
router.get('/:slug', singleInventoryBySlug);

// CRUD
router.post('/create', identifier, requireRole, createInventory);
router.put('/update/:id', identifier, requireRole, updateInventory);
router.delete('/delete/:id', identifier, requireRole, deleteInventory);

// Variant CRUD
router.post('/:id/variants', identifier, requireRole, createVariant);
router.put('/variants/:variantId', identifier, requireRole, updateVariant);
router.delete('/variants/:variantId', identifier, requireRole, deleteVariant);

export default router;
