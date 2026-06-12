import { Router } from 'express';
import { singleProduct, createProduct, updateProduct, deleteProduct, getAllProducts } from '../controllers/productsController';
import { identifier } from '../middlewares/identification';
const router = Router();

router.get('/all-products', 
	getAllProducts);

router.get('/:id', 
	singleProduct);

router.post('/create-product', 
	identifier, createProduct);

router.put('/update-product/:id', 
	identifier, updateProduct);

router.delete('/delete-product/:id', 
	identifier, deleteProduct);

export default router;
