import express from 'express';
import { getAdminStats } from '../controllers/statsController.ts';
import { protect, admin } from '../middleware/auth.ts';

const router = express.Router();

router.get('/', protect, admin, getAdminStats);

export default router;
