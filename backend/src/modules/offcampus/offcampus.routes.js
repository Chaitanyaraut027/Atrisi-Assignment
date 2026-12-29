import { Router } from 'express';
import { uploadAnnouncementFile } from '../../middleware/upload.middleware.js';
import {
  analyzeResume,
  analyzeText,
  analyzeUpload,
  getApplicationGuidance,
  getOpportunityById,
  getPublicJobs,
  getRecommendations,
  listOpportunities,
  matchOpportunity,
} from './offcampus.controller.js';

const router = Router();

router.get('/public-jobs', getPublicJobs);
router.post('/analyze-text', analyzeText);
router.post('/analyze-upload', uploadAnnouncementFile, analyzeUpload);
router.post('/:opportunityId/match', matchOpportunity);
router.post('/:opportunityId/recommendations', getRecommendations);
router.post('/:opportunityId/resume-analysis', analyzeResume);
router.post('/:opportunityId/application-guidance', getApplicationGuidance);
router.get('/:opportunityId', getOpportunityById);
router.get('/', listOpportunities);

export default router;
