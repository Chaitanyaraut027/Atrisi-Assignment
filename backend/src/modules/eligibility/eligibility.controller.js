import { Announcement } from '../../models/Announcement.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { generateEligibilityExplanation } from './eligibility-explanation.service.js';
import { evaluateEligibility } from './eligibility.service.js';
import { eligibilityCheckSchema } from './eligibility.validation.js';
import { matchSkills } from './skill-matching.service.js';
import { matchSkillsWithML } from '../../services/ml-client.service.js';

export const checkEligibility = asyncHandler(async (req, res) => {
  const { announcementId, studentProfile } = eligibilityCheckSchema.parse(req.body);

  const announcement = await Announcement.findById(announcementId).lean();
  if (!announcement) {
    throw new AppError('Announcement not found.', 404);
  }

  const eligibility = evaluateEligibility(
    announcement.eligibility || {},
    studentProfile
  );

  const [skillAnalysis, tfidfSkillAnalysis] = await Promise.all([
    matchSkills(studentProfile.skills || [], announcement.requiredSkills || []),
    matchSkillsWithML({
      studentSkills: studentProfile.skills || [],
      requiredSkills: announcement.requiredSkills || [],
    }),
  ]);

  const explanation = await generateEligibilityExplanation({
    companyName: announcement.companyName,
    jobRole: announcement.jobRole,
    eligibility,
    skillAnalysis,
  });

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Eligibility check completed',
    data: {
      eligibility,
      skillAnalysis,
      tfidfSkillAnalysis,
      explanation,
    },
  });
});
