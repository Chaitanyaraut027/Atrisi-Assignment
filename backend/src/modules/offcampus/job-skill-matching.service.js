import { matchSkills } from '../eligibility/skill-matching.service.js';

export async function matchJobSkills(
  studentSkills = [],
  requiredSkills = [],
  preferredSkills = []
) {
  const [reqResult, prefResult] = await Promise.all([
    matchSkills(studentSkills, requiredSkills),
    matchSkills(studentSkills, preferredSkills),
  ]);

  return {
    strongMatches: [
      ...reqResult.matchingSkills.map((m) => ({
        ...m,
        category: 'required',
      })),
      ...prefResult.matchingSkills.map((m) => ({
        ...m,
        category: 'preferred',
      })),
    ],
    relatedMatches: [
      ...reqResult.potentialMatches.map((p) => ({
        ...p,
        category: 'required',
      })),
      ...prefResult.potentialMatches.map((p) => ({
        ...p,
        category: 'preferred',
      })),
    ],
    missingRequiredSkills: reqResult.missingSkills,
    missingPreferredSkills: prefResult.missingSkills,
    matchingMethod:
      reqResult.matchingMethod === 'semantic-embeddings' ||
      prefResult.matchingMethod === 'semantic-embeddings'
        ? 'semantic-embeddings'
        : reqResult.matchingMethod,
  };
}
