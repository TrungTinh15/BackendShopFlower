import express from 'express';
import { uploadImage } from '../controllers/uploadController.ts';
import { protect, admin } from '../middleware/auth.ts';

const router = express.Router();

router.post('/', protect, admin, uploadImage);

export default router;
