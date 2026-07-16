import express from 'express';
import { createReview, getProductReviews } from '../controllers/reviewController.ts';
import { protect } from '../middleware/auth.ts';

const router = express.Router();

router.post('/', protect, createReview);
router.get('/:productId', getProductReviews);

export default router;
