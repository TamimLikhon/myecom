import { Router } from 'express';
import { addToCart, getCart, updateCartItem, removeCartItem } from '../controllers/cartController';
import { identifier } from '../middlewares/identification';
const router = Router();

router.post('/add', identifier, addToCart);
router.get('/', identifier, getCart);
router.put('/:id', identifier, updateCartItem);
router.delete('/:id', identifier, removeCartItem);

export default router;
