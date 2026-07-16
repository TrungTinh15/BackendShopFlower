import express from 'express';
import {
  getMyAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from '../controllers/addressController.ts';
import { protect } from '../middleware/auth.ts';

const router = express.Router();

router.get('/', protect, getMyAddresses);
router.post('/', protect, createAddress);
router.put('/:id', protect, updateAddress);
router.delete('/:id', protect, deleteAddress);

export default router;
