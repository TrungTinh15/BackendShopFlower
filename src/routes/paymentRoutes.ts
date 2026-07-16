import express from 'express';
import { createPayment, paymentWebhook } from '../controllers/paymentController.ts';
import { protect } from '../middleware/auth.ts';

const router = express.Router();

router.post('/create', protect, createPayment);
router.post('/webhook', paymentWebhook);

export default router;
