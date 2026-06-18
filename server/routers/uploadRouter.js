import { Router } from 'express';
import { uploadFile, uploadMiddleware } from '../controllers/uploadController.js';
import { identifier } from '../middlewares/identification.js';
import { requireAdmin } from '../middlewares/checkadmin.js';

const router = Router();

router.post('/', identifier, requireAdmin, uploadMiddleware, uploadFile);

export default router;
