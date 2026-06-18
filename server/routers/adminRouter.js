import { Router } from 'express';
import { getAdmins, upsertAdminRole, demoteAdmin } from '../controllers/adminController.js';
import { identifier } from '../middlewares/identification.js';
import { requireSuperAdmin } from '../middlewares/checksuperAdmin.js';

const router = Router();

router.get('/', identifier, requireSuperAdmin, getAdmins);
router.put('/update-role', identifier, requireSuperAdmin, upsertAdminRole);
router.put('/demote', identifier, requireSuperAdmin, demoteAdmin);

export default router;
