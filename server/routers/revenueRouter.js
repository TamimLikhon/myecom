import { Router } from 'express';
import { getAllStats } from '../controllers/revenueController.js';
import { identifier } from '../middlewares/identification.js';
import { requireSuperAdmin } from '../middlewares/checksuperAdmin.js';

const router = Router();

router.get('/', identifier, requireSuperAdmin, getAllStats);

export default router;
