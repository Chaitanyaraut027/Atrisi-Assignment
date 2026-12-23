import { Announcement } from '../../models/Announcement.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { categorizeAnnouncement } from './announcement-categorization.service.js';
import { generateDashboardInsights } from './dashboard-insights.service.js';
import {
  getDashboardOverview,
  listDashboardAnnouncements,
} from './dashboard.service.js';
import {
  announcementIdParamSchema,
  listAnnouncementsQuerySchema,
  recommendationsRequestSchema,
  semanticSearchSchema,
} from './dashboard.validation.js';
import { recommendOpportunities } from './opportunity-recommendation.service.js';
import { semanticSearchAnnouncements } from './semantic-search.service.js';

export const getOverview = asyncHandler(async (_req, res) => {
  const overview = await getDashboardOverview(null);
  const insights = await generateDashboardInsights(overview);

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Dashboard overview retrieved successfully',
    data: {
      ...overview,
      insights,
    },
  });
});

export const getAnnouncements = asyncHandler(async (req, res) => {
  const query = listAnnouncementsQuerySchema.parse(req.query);
  const result = await listDashboardAnnouncements(query, null);

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Announcements retrieved successfully',
    data: result,
  });
});

export const searchAnnouncements = asyncHandler(async (req, res) => {
  const { query, limit } = semanticSearchSchema.parse(req.body);
  const result = await semanticSearchAnnouncements(query, limit);

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Search completed',
    data: result,
  });
});

export const getRecommendations = asyncHandler(async (req, res) => {
  const { studentProfile, limit } = recommendationsRequestSchema.parse(req.body || {});
  const result = await recommendOpportunities(studentProfile || null, limit);

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Recommendations generated successfully',
    data: result,
  });
});

export const categorizeById = asyncHandler(async (req, res) => {
  const { announcementId } = announcementIdParamSchema.parse(req.params);
  const announcement = await Announcement.findById(announcementId).lean();
  if (!announcement) {
    throw new AppError('Announcement not found.', 404);
  }

  const categorization = await categorizeAnnouncement(announcement);

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Announcement categorized successfully',
    data: {
      announcementId,
      categorization,
    },
  });
});
