import { Router } from 'express';
import { checkEligibility } from './eligibility.controller.js';

const router = Router();

router.post('/check', checkEligibility);

export default router;
