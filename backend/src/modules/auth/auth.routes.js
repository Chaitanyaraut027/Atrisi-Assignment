import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import {
  login,
  logout,
  me,
  refresh,
  register,
  updateProfile,
} from './auth.controller.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', requireAuth, me);
router.put('/profile', requireAuth, updateProfile);

export default router;
