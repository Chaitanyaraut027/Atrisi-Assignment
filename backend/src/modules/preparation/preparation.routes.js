import { Router } from 'express';
import {
  generatePreparation,
  generateQuestions,
  getPreparationPlanById,
} from './preparation.controller.js';

const router = Router();

router.post('/generate', generatePreparation);
router.post('/questions', generateQuestions);
router.get('/:id', getPreparationPlanById);

export default router;
