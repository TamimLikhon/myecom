import { Router } from 'express';
import {
	getAllSubcategories,
	getSubcategoriesByCategory,
	singleSubcategory,
	createSubcategory,
	updateSubcategory,
	deleteSubcategory,
} from '../controllers/subcategoryController.js';
import { identifier } from '../middlewares/identification.js';
import { requireAdmin } from '../middlewares/checkadmin.js';
const router = Router();

router.get('/all-subcategories', getAllSubcategories);
router.get('/by-category/:categoryId', getSubcategoriesByCategory);
router.get('/:id', singleSubcategory);
router.post('/create-subcategory', identifier, requireAdmin, createSubcategory);
router.put('/update-subcategory/:id', identifier, requireAdmin, updateSubcategory);
router.delete('/delete-subcategory/:id', identifier, requireAdmin, deleteSubcategory);

export default router;
