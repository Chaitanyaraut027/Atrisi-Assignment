import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import announcementRoutes from './routes/announcement.routes.js';
import authRoutes from './modules/auth/auth.routes.js';
import adminRoutes from './modules/admin/admin.routes.js';
import campusRoutes from './modules/campus/campus.routes.js';
import eligibilityRoutes from './modules/eligibility/eligibility.routes.js';
import preparationRoutes from './modules/preparation/preparation.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import experienceRoutes from './modules/experiences/experience.routes.js';
import offcampusRoutes from './modules/offcampus/offcampus.routes.js';
import { sendSuccess } from './utils/apiResponse.js';
import { checkMlServiceHealth } from './services/ml-client.service.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  const allowedOrigins = env.FRONTEND_URL.split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/+$/, '');
        if (allowedOrigins.includes(normalized)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many requests, please try again later.',
    },
  });
  app.use('/api', limiter);

  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', async (_req, res) => {
    const mlService = await checkMlServiceHealth();
    sendSuccess({
      res,
      message: 'PlacementAI API is running',
      data: {
        environment: env.NODE_ENV,
        mlService,
        timestamp: new Date().toISOString(),
      },
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/campus', campusRoutes);
  app.use('/api/announcements', announcementRoutes);
  app.use('/api/eligibility', eligibilityRoutes);
  app.use('/api/preparation', preparationRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/experiences', experienceRoutes);
  app.use('/api/offcampus', offcampusRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
