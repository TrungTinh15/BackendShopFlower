import express from 'express';
import { applyCoupon, createCoupon, getCouponByCode, getAllCoupons, updateCoupon, deleteCoupon } from '../controllers/couponController';
import { protect, admin } from '../middleware/auth';

const router = express.Router();

router.get('/', protect, admin, getAllCoupons);
router.get('/:code', protect, getCouponByCode);
router.post('/apply', protect, applyCoupon);
router.post('/', protect, admin, createCoupon);
router.put('/:id', protect, admin, updateCoupon);
router.delete('/:id', protect, admin, deleteCoupon);

export default router;
