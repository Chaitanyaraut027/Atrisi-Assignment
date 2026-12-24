import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.middleware.js';
import {
  archiveAdminAnnouncement,
  createAdminAnnouncement,
  getAdminOverview,
  getAdminSystemHealth,
  listAdminStudents,
  updateAdminAnnouncement,
} from './admin.controller.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/overview', getAdminOverview);
router.post('/announcements', createAdminAnnouncement);
router.put('/announcements/:id', updateAdminAnnouncement);
router.patch('/announcements/:id/archive', archiveAdminAnnouncement);
router.get('/students', listAdminStudents);
router.get('/health', getAdminSystemHealth);

export default router;
