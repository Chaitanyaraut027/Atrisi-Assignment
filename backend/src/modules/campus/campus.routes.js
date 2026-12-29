import { Router } from 'express';
import { listCampusCompanies } from './campus.controller.js';

const router = Router();

router.get('/companies', listCampusCompanies);

export default router;
