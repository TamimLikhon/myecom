import { Router } from 'express';
import { googleAuth, syncCookie, clearCookie } from '../controllers/authController.js';
const router = Router();

router.post('/google', googleAuth);
router.post('/sync-cookie', syncCookie);
router.post('/clear-cookie', clearCookie);

export default router;
