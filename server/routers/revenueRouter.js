import { Router } from 'express';
import { getAllStats } from '../controllers/revenueController';
import { identifier } from '../middlewares/identification';
import { requireSuperAdmin } from '../middlewares/checksuperAdmin';

const router = Router();

router.get('/', identifier, requireSuperAdmin, getAllStats);

export default router;
