import { Router } from 'express';
import { getAllCategories, singleCategory, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';
import { identifier } from '../middlewares/identification.js';
import { requireAdmin } from '../middlewares/checkadmin.js';
const router = Router();

router.get('/all-categories', getAllCategories);
router.get('/:id', singleCategory);
router.post('/create-category', identifier, requireAdmin, createCategory);
router.put('/update-category/:id', identifier, requireAdmin, updateCategory);
router.delete('/delete-category/:id', identifier, requireAdmin, deleteCategory);

export default router;
