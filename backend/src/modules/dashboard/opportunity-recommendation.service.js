import { env } from '../../config/env.js';
import { Announcement } from '../../models/Announcement.js';
import { evaluateEligibility } from '../eligibility/eligibility.service.js';
import { matchSkills } from '../eligibility/skill-matching.service.js';

function computeDeadlineSuitability(deadlineStr) {
  if (!deadlineStr) return 0.4;
  const ms = Date.parse(deadlineStr);
  if (Number.isNaN(ms)) return 0.4;
  const daysLeft = (ms - Date.now()) / (1000 * 60 * 60 * 24);
  if (daysLeft < 0) return 0.0;
  if (daysLeft <= 14) return 1.0;
  return 0.7;
}

export async function recommendOpportunities(studentProfile = null, limit = 10) {
  const announcements = await Announcement.find({})
    .select(
      'companyName jobRole jobType location eligibility applicationDeadline requiredSkills categorization'
    )
    .sort({ createdAt: -1 })
    .lean();

  if (!announcements.length) {
    return {
      personalized: Boolean(studentProfile),
      recommendations: [],
    };
  }

  if (!studentProfile) {
    return {
      personalized: false,
      recommendations: announcements.slice(0, limit).map((ann) => ({
        announcement: ann,
        relevanceScore: null,
        eligibilityStatus: 'UNKNOWN',
        missingSkills: [],
        explanation: 'General opportunity (provide studentProfile for personalized ranking).',
      })),
    };
  }

  const wElig = env.DASHBOARD_WEIGHT_ELIGIBILITY ?? 0.4;
  const wSkill = env.DASHBOARD_WEIGHT_SKILL_MATCH ?? 0.3;
  const wRole = env.DASHBOARD_WEIGHT_ROLE_RELEVANCE ?? 0.2;
  const wDeadline = env.DASHBOARD_WEIGHT_DEADLINE ?? 0.1;

  const recommendations = [];

  for (const ann of announcements) {
    const eligibility = evaluateEligibility(ann.eligibility || {}, studentProfile);
    const skillMatch = await matchSkills(
      studentProfile.skills || [],
      ann.requiredSkills || []
    );

    const eligScore =
      eligibility.status === 'ELIGIBLE'
        ? 1.0
        : eligibility.status === 'NEEDS_MORE_INFORMATION'
          ? 0.5
          : 0.0;

    const totalReq = (ann.requiredSkills || []).length;
    const matchedCount =
      (skillMatch.matchingSkills?.length || 0) +
      (skillMatch.potentialMatches?.length || 0) * 0.5;
    const skillScore = totalReq > 0 ? Math.min(1, matchedCount / totalReq) : 0.5;

    const roleScore = ann.jobRole ? 1.0 : 0.5;
    const deadlineScore = computeDeadlineSuitability(ann.applicationDeadline);

    const raw =
      eligScore * wElig +
      skillScore * wSkill +
      roleScore * wRole +
      deadlineScore * wDeadline;

    const relevanceScore = Math.round(raw * 100);

    recommendations.push({
      announcement: ann,
      relevanceScore,
      eligibilityStatus: eligibility.status,
      eligibilityWarning: eligibility.status === 'NOT_ELIGIBLE',
      missingSkills: skillMatch.missingSkills || [],
      matchingMethod: skillMatch.matchingMethod,
      explanation:
        eligibility.status === 'NOT_ELIGIBLE'
          ? `Not eligible based on academic criteria (${eligibility.failedCount} failed).`
          : eligibility.status === 'NEEDS_MORE_INFORMATION'
            ? 'Eligibility incomplete; missing academic or announcement details.'
            : `Eligible with ${skillMatch.matchingSkills?.length || 0} matching skill(s).`,
    });
  }

  recommendations.sort((a, b) => {
    if (a.eligibilityWarning !== b.eligibilityWarning) {
      return a.eligibilityWarning ? 1 : -1;
    }
    return b.relevanceScore - a.relevanceScore;
  });

  return {
    personalized: true,
    recommendations: recommendations.slice(0, limit),
  };
}
