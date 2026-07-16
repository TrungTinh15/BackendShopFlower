import express from 'express';
import { getCart, addToCart, removeFromCart, updateCartItem } from '../controllers/cartController';
import { protect } from '../middleware/auth';

const router = express.Router();

// Tất cả các thao tác giỏ hàng đều cần login (protect)
router.use(protect);

router.route('/')
    .get(getCart)
    .post(addToCart);

router.route('/:productId')
    .put(updateCartItem)
    .delete(removeFromCart);

export default router;