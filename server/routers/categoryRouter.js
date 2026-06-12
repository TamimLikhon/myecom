import { Router } from 'express';
import { getAllCategories, singleCategory, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController';
import { identifier } from '../middlewares/identification';
import { requireAdmin } from '../middlewares/checkadmin';
const router = Router();

router.get('/all-categories', getAllCategories);
router.get('/:id', singleCategory);
router.post('/create-category', identifier, requireAdmin, createCategory);
router.put('/update-category/:id', identifier, requireAdmin, updateCategory);
router.delete('/delete-category/:id', identifier, requireAdmin, deleteCategory);

export default router;
