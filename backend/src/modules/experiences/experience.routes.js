import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import {
  createExperience,
  listExperiences,
} from './experience.controller.js';

const router = Router();

router.get('/', listExperiences);
router.post('/', requireAuth, createExperience);

export default router;
