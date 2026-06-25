import { Router } from 'express';
import { uploadFile } from '../controllers/uploadController.js';
import { identifier } from '../middlewares/identification.js';
import { requireAdmin } from '../middlewares/checkadmin.js';

const router = Router();

router.post('/', identifier, requireAdmin, uploadFile);

export default router;
