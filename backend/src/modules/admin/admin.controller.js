import mongoose from 'mongoose';
import { env } from '../../config/env.js';
import { Announcement } from '../../models/Announcement.js';
import { OffCampusOpportunity } from '../../models/OffCampusOpportunity.js';
import { User } from '../../models/User.js';
import { checkMlServiceHealth } from '../../services/ml-client.service.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getAdminOverview = asyncHandler(async (_req, res) => {
  const [
    totalStudents,
    totalAnnouncements,
    publishedAnnouncements,
    archivedAnnouncements,
    totalOffCampus,
    recentAnnouncements,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Announcement.countDocuments({}),
    Announcement.countDocuments({ status: { $ne: 'archived' } }),
    Announcement.countDocuments({ status: 'archived' }),
    OffCampusOpportunity.countDocuments({}),
    Announcement.find({})
      .select('companyName jobRole jobType status createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  return sendSuccess({
    res,
    message: 'Admin overview retrieved',
    data: {
      metrics: {
        totalStudents,
        totalAnnouncements,
        publishedAnnouncements,
        archivedAnnouncements,
        totalOffCampus,
      },
      recentAnnouncements,
    },
  });
});

export const createAdminAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.create({
    ...req.body,
    status: 'published',
    createdBy: req.user.id,
  });

  return sendSuccess({
    res,
    statusCode: 201,
    message: 'Announcement created successfully',
    data: announcement,
  });
});

export const updateAdminAnnouncement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updated = await Announcement.findByIdAndUpdate(
    id,
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw new AppError('Announcement not found.', 404);
  }

  return sendSuccess({
    res,
    message: 'Announcement updated successfully',
    data: updated,
  });
});

export const archiveAdminAnnouncement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updated = await Announcement.findByIdAndUpdate(
    id,
    { $set: { status: 'archived' } },
    { new: true }
  );

  if (!updated) {
    throw new AppError('Announcement not found.', 404);
  }

  return sendSuccess({
    res,
    message: 'Announcement archived successfully',
    data: updated,
  });
});

export const listAdminStudents = asyncHandler(async (_req, res) => {
  const students = await User.find({ role: 'student' })
    .select('name email college branch graduationYear createdAt')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return sendSuccess({
    res,
    message: 'Students retrieved successfully',
    data: { students },
  });
});

export const getAdminSystemHealth = asyncHandler(async (_req, res) => {
  const mlService = await checkMlServiceHealth();
  const mongoConnected = mongoose.connection.readyState === 1;
  const geminiConfigured = Boolean(
    env.GEMINI_API_KEY &&
      env.GEMINI_API_KEY.trim() &&
      env.GEMINI_API_KEY !== 'your_gemini_api_key_here'
  );

  return sendSuccess({
    res,
    message: 'System health retrieved',
    data: {
      nodeBackend: { status: 'healthy', environment: env.NODE_ENV },
      mongodb: { connected: mongoConnected },
      pythonMlService: mlService,
      gemini: { configured: geminiConfigured, model: env.GEMINI_MODEL },
    },
  });
});
