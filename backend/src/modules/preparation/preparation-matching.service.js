import { matchSkills } from '../eligibility/skill-matching.service.js';

export async function matchPreparationSkills(studentSkills = [], targetTopics = []) {
  const uniqueTargets = [...new Set(targetTopics.map((t) => t.trim()).filter(Boolean))];
  const result = await matchSkills(studentSkills, uniqueTargets);

  return {
    matchedSkills: result.matchingSkills.map((m) => ({
      topic: m.requiredSkill,
      matchedStudentSkill: m.matchedStudentSkill,
      similarity: m.similarity,
    })),
    relatedSkills: result.potentialMatches.map((p) => ({
      topic: p.requiredSkill,
      relatedStudentSkill: p.relatedStudentSkill,
      similarity: p.similarity,
    })),
    missingSkills: result.missingSkills,
    matchingMethod: result.matchingMethod,
  };
}
