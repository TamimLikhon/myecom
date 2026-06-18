import { Router } from 'express';
import {
	getAllOffers,
	singleOffer,
	createOffer,
	updateOffer,
	deleteOffer,
	getActiveOffers,
	getProductsByCategoryForOffer,
	getProductsBySubcategoryForOffer,
} from '../controllers/offerController.js';
import { identifier } from '../middlewares/identification.js';
import { requireAdmin } from '../middlewares/checkadmin.js';
const router = Router();

router.get('/all-offers', getAllOffers);
router.get('/active', getActiveOffers);
router.get('/category/:categoryId/products', getProductsByCategoryForOffer);
router.get('/subcategory/:subcategoryId/products', getProductsBySubcategoryForOffer);
router.get('/:id', singleOffer);
router.post('/create-offer', identifier, requireAdmin, createOffer);
router.put('/update-offer/:id', identifier, requireAdmin, updateOffer);
router.delete('/delete-offer/:id', identifier, requireAdmin, deleteOffer);

export default router;