import express from 'express';
import { createContact, getContacts, updateContactStatus } from '../controllers/contactController.ts';
import { protect, admin } from '../middleware/auth.ts';

const router = express.Router();

router.post('/', createContact);
router.get('/admin/messages', protect, admin, getContacts);
router.put('/admin/messages/:id', protect, admin, updateContactStatus);

export default router;
