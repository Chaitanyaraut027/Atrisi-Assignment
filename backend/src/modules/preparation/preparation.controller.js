import mongoose from 'mongoose';
import { Announcement } from '../../models/Announcement.js';
import { PreparationPlan } from '../../models/PreparationPlan.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { recommendLearningResources } from './learning-resource.service.js';
import { generatePracticeQuestions } from './practice-question.service.js';
import { matchPreparationSkills } from './preparation-matching.service.js';
import { generatePreparationPlan } from './preparation-plan.service.js';
import { rankPreparationTopics } from './preparation-ranking.service.js';
import {
  generatePreparationSchema,
  generateQuestionsSchema,
  objectIdParamSchema,
} from './preparation.validation.js';
import { analyzeRecruitmentProcess } from './recruitment-analysis.service.js';

export const generatePreparation = asyncHandler(async (req, res) => {
  const { announcementId, studentProfile, preparationDurationDays } =
    generatePreparationSchema.parse(req.body);

  const announcement = await Announcement.findById(announcementId).lean();
  if (!announcement) {
    throw new AppError('Announcement not found.', 404);
  }

  const recruitmentAnalysis = await analyzeRecruitmentProcess(announcement);

  const allTopics = [
    ...(announcement.requiredSkills || []),
    ...recruitmentAnalysis.explicitTopics.map((t) => t.topic),
    ...recruitmentAnalysis.inferredTopics.map((t) => t.topic),
  ];

  const skillAnalysis = await matchPreparationSkills(
    studentProfile.skills || [],
    allTopics
  );

  const prioritizedTopics = rankPreparationTopics({
    explicitTopics: recruitmentAnalysis.explicitTopics,
    inferredTopics: recruitmentAnalysis.inferredTopics,
    recruitmentRounds: recruitmentAnalysis.recruitmentRounds,
    skillAnalysis,
    applicationDeadline: announcement.applicationDeadline || null,
  });

  const preparationPlan = await generatePreparationPlan({
    company: recruitmentAnalysis.company || announcement.companyName,
    role: recruitmentAnalysis.role || announcement.jobRole,
    recruitmentRounds: recruitmentAnalysis.recruitmentRounds,
    prioritizedTopics,
    preparationDurationDays,
  });

  const resources = recommendLearningResources(prioritizedTopics);
  const generatedAt = new Date().toISOString();

  const payload = {
    company: recruitmentAnalysis.company || announcement.companyName,
    role: recruitmentAnalysis.role || announcement.jobRole,
    recruitmentRounds: recruitmentAnalysis.recruitmentRounds,
    skillAnalysis,
    prioritizedTopics,
    preparationPlan,
    resources,
    generatedAt,
  };

  if (mongoose.connection.readyState === 1) {
    const saved = await PreparationPlan.create({
      announcementId,
      ...payload,
    });
    payload.planId = saved._id;
  }

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Preparation roadmap generated successfully',
    data: payload,
  });
});

export const generateQuestions = asyncHandler(async (req, res) => {
  const { announcementId, topic, difficulty, questionType, count } =
    generateQuestionsSchema.parse(req.body);

  const announcement = await Announcement.findById(announcementId).lean();
  if (!announcement) {
    throw new AppError('Announcement not found.', 404);
  }

  const questions = await generatePracticeQuestions({
    announcement,
    topic,
    difficulty,
    questionType,
    count,
  });

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Practice questions generated successfully',
    data: {
      company: announcement.companyName,
      role: announcement.jobRole,
      topic,
      difficulty,
      questionType,
      questions,
    },
  });
});

export const getPreparationPlanById = asyncHandler(async (req, res) => {
  const { id } = objectIdParamSchema.parse(req.params);
  const plan = await PreparationPlan.findById(id).lean();
  if (!plan) {
    throw new AppError('Preparation plan not found.', 404);
  }

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Preparation plan retrieved successfully',
    data: plan,
  });
});
