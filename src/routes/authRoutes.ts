import express from 'express';
import { registerUser, loginUser, getUserProfile, registerAdmin, updateUserProfile, getAllUsers, deleteUser, updateUser } from '../controllers/authController';
import { protect, admin } from '../middleware/auth';

const router = express.Router();

router.post('/register', registerUser);
router.post('/register-admin', registerAdmin);
router.post('/login', loginUser);
router.get('/me', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);

// Admin only
router.get('/users', protect, admin, getAllUsers);
router.delete('/users/:id', protect, admin, deleteUser);
router.put('/users/:id', protect, admin, updateUser);

export default router;
