import { env } from '../../config/env.js';
import { evaluateEligibility } from '../eligibility/eligibility.service.js';

export function evaluateJobCompatibility(opportunity, studentProfile, skillAnalysis) {
  const wReq = env.OFFCAMPUS_WEIGHT_REQUIRED_SKILLS ?? 0.45;
  const wPref = env.OFFCAMPUS_WEIGHT_PREFERRED_SKILLS ?? 0.15;
  const wEdu = env.OFFCAMPUS_WEIGHT_EDUCATION ?? 0.2;
  const wExp = env.OFFCAMPUS_WEIGHT_EXPERIENCE ?? 0.1;
  const wRole = env.OFFCAMPUS_WEIGHT_ROLE_RELEVANCE ?? 0.1;

  const eligibility = evaluateEligibility(
    opportunity.eligibilityCriteria || {},
    studentProfile
  );

  const reqTotal = (opportunity.requiredSkills || []).length;
  const reqMatched = (skillAnalysis.strongMatches || []).filter(
    (m) => m.category === 'required'
  ).length;
  const reqScore = reqTotal > 0 ? reqMatched / reqTotal : 0.5;

  const prefTotal = (opportunity.preferredSkills || []).length;
  const prefMatched = (skillAnalysis.strongMatches || []).filter(
    (m) => m.category === 'preferred'
  ).length;
  const prefScore = prefTotal > 0 ? prefMatched / prefTotal : 0.5;

  const eduScore =
    eligibility.status === 'ELIGIBLE'
      ? 1.0
      : eligibility.status === 'NEEDS_MORE_INFORMATION'
        ? 0.5
        : 0.0;

  const expScore =
    studentProfile.experienceYears !== undefined ? 1.0 : 0.5;
  const roleScore = opportunity.jobTitle ? 1.0 : 0.5;

  const rawScore =
    reqScore * wReq +
    prefScore * wPref +
    eduScore * wEdu +
    expScore * wExp +
    roleScore * wRole;

  const compatibilityScore = Math.min(100, Math.max(0, Math.round(rawScore * 100)));

  let status;
  if (eligibility.status === 'NOT_ELIGIBLE') {
    status = 'NOT_ELIGIBLE';
  } else if (
    eligibility.status === 'NEEDS_MORE_INFORMATION' &&
    reqTotal === 0
  ) {
    status = 'NEEDS_MORE_INFORMATION';
  } else if (compatibilityScore >= 75) {
    status = 'HIGH_MATCH';
  } else if (compatibilityScore >= 50) {
    status = 'MODERATE_MATCH';
  } else {
    status = 'LOW_MATCH';
  }

  return {
    compatibilityScore,
    status,
    eligibilityStatus: eligibility.status,
    factors: {
      requiredSkillMatch: Number((reqScore * 100).toFixed(1)),
      preferredSkillMatch: Number((prefScore * 100).toFixed(1)),
      educationCompatibility: Number((eduScore * 100).toFixed(1)),
      experienceCompatibility: Number((expScore * 100).toFixed(1)),
      roleRelevance: Number((roleScore * 100).toFixed(1)),
    },
    explanation:
      status === 'NOT_ELIGIBLE'
        ? 'Mandatory academic/eligibility criteria are not met.'
        : `Compatibility score is ${compatibilityScore}/100 (${status}).`,
  };
}
