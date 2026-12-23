import { Router } from 'express';
import {
  categorizeById,
  getAnnouncements,
  getOverview,
  getRecommendations,
  searchAnnouncements,
} from './dashboard.controller.js';

const router = Router();

router.get('/overview', getOverview);
router.get('/announcements', getAnnouncements);
router.post('/search', searchAnnouncements);
router.post('/recommendations', getRecommendations);
router.post('/categorize/:announcementId', categorizeById);

export default router;
