import { Router } from 'express';
import { googleAuth, syncCookie, clearCookie } from '../controllers/authController.js';
const router = Router();

router.post('/google', googleAuth);

export default router;
