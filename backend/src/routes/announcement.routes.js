import { Router } from 'express';
import { analyzeAnnouncement } from '../controllers/announcement.controller.js';
import { uploadAnnouncementFile } from '../middleware/upload.middleware.js';

const router = Router();

router.post('/analyze', uploadAnnouncementFile, analyzeAnnouncement);

export default router;
