import mongoose from 'mongoose';
import { OffCampusOpportunity } from '../../models/OffCampusOpportunity.js';
import {
  processImageDocument,
  processPdfDocument,
} from '../../services/document.service.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { detectFileSignature, safeUnlink } from '../../utils/fileSignature.js';
import { generateApplicationGuidance } from './application-guidance.service.js';
import { evaluateJobCompatibility } from './job-compatibility.service.js';
import {
  analyzeJobDescriptionScannedPdf,
  analyzeJobDescriptionText,
} from './job-description-analysis.service.js';
import { matchJobSkills } from './job-skill-matching.service.js';
import { generateJobSkillRecommendations } from './job-skill-recommendation.service.js';
import {
  analyzeJobTextSchema,
  listOpportunitiesQuerySchema,
  matchRequestSchema,
  opportunityIdParamSchema,
  recommendationsRequestSchema,
  resumeAnalysisRequestSchema,
} from './offcampus.validation.js';
import { analyzeResumeAgainstJob } from './resume-analysis.service.js';
import { fetchPublicOffCampusJobs } from './public-jobs.service.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function persistOpportunity(extracted, sourceType) {
  if (mongoose.connection.readyState === 1) {
    return OffCampusOpportunity.create({
      ...extracted,
      sourceType,
      analysisStatus: 'completed',
    });
  }
  return { ...extracted, sourceType, analysisStatus: 'completed' };
}

export const analyzeText = asyncHandler(async (req, res) => {
  const { jobDescription } = analyzeJobTextSchema.parse(req.body);
  const extracted = await analyzeJobDescriptionText(jobDescription);
  const opportunity = await persistOpportunity(extracted, 'text');

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Job description analyzed successfully',
    data: { opportunity, sourceType: 'text' },
  });
});

export const analyzeUpload = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please upload a PDF or image file.', 400);
  }

  const filePath = req.file.path;
  try {
    const signature = await detectFileSignature(filePath);
    if (!signature) {
      throw new AppError(
        'Invalid file signature. Only PDF, JPG, JPEG, and PNG are allowed.',
        415
      );
    }

    let extracted;
    let sourceType;
    if (signature === 'pdf') {
      sourceType = 'pdf';
      const { text, isScanned, buffer } = await processPdfDocument(filePath);
      extracted = isScanned
        ? await analyzeJobDescriptionScannedPdf(buffer)
        : await analyzeJobDescriptionText(text);
    } else {
      sourceType = 'image';
      const { text } = await processImageDocument(filePath);
      extracted = await analyzeJobDescriptionText(text);
    }

    const opportunity = await persistOpportunity(extracted, sourceType);
    return sendSuccess({
      res,
      statusCode: 200,
      message: 'Job description analyzed successfully',
      data: { opportunity, sourceType },
    });
  } finally {
    await safeUnlink(filePath);
  }
});

export const matchOpportunity = asyncHandler(async (req, res) => {
  const { opportunityId } = opportunityIdParamSchema.parse(req.params);
  const { studentProfile } = matchRequestSchema.parse(req.body);

  const opportunity = await OffCampusOpportunity.findById(opportunityId).lean();
  if (!opportunity) {
    throw new AppError('Off-campus opportunity not found.', 404);
  }

  const skillAnalysis = await matchJobSkills(
    studentProfile.skills || [],
    opportunity.requiredSkills || [],
    opportunity.preferredSkills || []
  );

  const compatibility = evaluateJobCompatibility(
    opportunity,
    studentProfile,
    skillAnalysis
  );

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Compatibility analysis completed',
    data: {
      compatibility,
      skillAnalysis,
    },
  });
});

export const getRecommendations = asyncHandler(async (req, res) => {
  const { opportunityId } = opportunityIdParamSchema.parse(req.params);
  const { studentProfile, preparationDurationDays } =
    recommendationsRequestSchema.parse(req.body);

  const opportunity = await OffCampusOpportunity.findById(opportunityId).lean();
  if (!opportunity) {
    throw new AppError('Off-campus opportunity not found.', 404);
  }

  const skillAnalysis = await matchJobSkills(
    studentProfile.skills || [],
    opportunity.requiredSkills || [],
    opportunity.preferredSkills || []
  );

  const recommendations = await generateJobSkillRecommendations({
    opportunity,
    skillAnalysis,
    preparationDurationDays,
  });

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Skill recommendations generated',
    data: {
      skillAnalysis,
      recommendations,
    },
  });
});

export const analyzeResume = asyncHandler(async (req, res) => {
  const { opportunityId } = opportunityIdParamSchema.parse(req.params);
  const { resumeText } = resumeAnalysisRequestSchema.parse(req.body);

  const opportunity = await OffCampusOpportunity.findById(opportunityId).lean();
  if (!opportunity) {
    throw new AppError('Off-campus opportunity not found.', 404);
  }

  const resumeAnalysis = await analyzeResumeAgainstJob(opportunity, resumeText);

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Resume analysis completed',
    data: resumeAnalysis,
  });
});

export const getApplicationGuidance = asyncHandler(async (req, res) => {
  const { opportunityId } = opportunityIdParamSchema.parse(req.params);
  const opportunity = await OffCampusOpportunity.findById(opportunityId).lean();
  if (!opportunity) {
    throw new AppError('Off-campus opportunity not found.', 404);
  }

  const guidance = await generateApplicationGuidance(opportunity);

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Application guidance generated',
    data: guidance,
  });
});

export const getOpportunityById = asyncHandler(async (req, res) => {
  const { opportunityId } = opportunityIdParamSchema.parse(req.params);
  const opportunity = await OffCampusOpportunity.findById(opportunityId).lean();
  if (!opportunity) {
    throw new AppError('Off-campus opportunity not found.', 404);
  }

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Opportunity retrieved successfully',
    data: opportunity,
  });
});

export const getPublicJobs = asyncHandler(async (req, res) => {
  const { search = '', company = '', location = '', limit = 20 } = req.query;
  const jobs = await fetchPublicOffCampusJobs({
    search: String(search),
    company: String(company),
    location: String(location),
    limit: Math.min(50, Math.max(1, Number(limit) || 20)),
  });

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Public off-campus jobs retrieved',
    data: { items: jobs },
  });
});

export const listOpportunities = asyncHandler(async (req, res) => {
  const query = listOpportunitiesQuerySchema.parse(req.query);
  const filter = {};

  if (query.company) filter.companyName = new RegExp(escapeRegex(query.company), 'i');
  if (query.role) filter.jobTitle = new RegExp(escapeRegex(query.role), 'i');
  if (query.employmentType) filter.employmentType = query.employmentType;
  if (query.location) filter.location = new RegExp(escapeRegex(query.location), 'i');

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    OffCampusOpportunity.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    OffCampusOpportunity.countDocuments(filter),
  ]);

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Opportunities retrieved successfully',
    data: {
      items,
      pagination: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit) || 1,
      },
    },
  });
});
