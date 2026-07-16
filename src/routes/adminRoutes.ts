import express from 'express';
import { protect, admin } from '../middleware/auth.ts';
import { createProduct, updateProduct, deleteProduct } from '../controllers/productController.ts';
import { getAllOrders, updateOrderStatus } from '../controllers/orderController.ts';
import { getAllCoupons, createCoupon } from '../controllers/couponController.ts';
import { getContacts, updateContactStatus } from '../controllers/contactController.ts';
import { getAdminStats } from '../controllers/statsController.ts';
import { getAllUsers, deleteUser, updateUser } from '../controllers/authController';
const router = express.Router();

// Apply protect and admin middleware to all routes in this file
router.use(protect);
router.use(admin);

// Products
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

// Orders
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);

// Coupons
router.get('/coupons', getAllCoupons);
router.post('/coupons', createCoupon);

// Messages (Contact)
router.get('/messages', getContacts);
router.put('/messages/:id', updateContactStatus);

// Stats
router.get('/stats', getAdminStats);

//User 
router.get('/users', protect, admin, getAllUsers);
router.delete('/users/:id', protect, admin, deleteUser);
router.put('/users/:id', protect, admin, updateUser);

export default router;
