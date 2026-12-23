import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';

export function getRankingWeights(customWeights) {
  const weights = customWeights || {
    skillGap: env.PREPARATION_WEIGHT_SKILL_GAP ?? 0.35,
    roleRelevance: env.PREPARATION_WEIGHT_ROLE_RELEVANCE ?? 0.25,
    roundImportance: env.PREPARATION_WEIGHT_ROUND_IMPORTANCE ?? 0.2,
    semanticMatch: env.PREPARATION_WEIGHT_SEMANTIC_MATCH ?? 0.1,
    urgency: env.PREPARATION_WEIGHT_URGENCY ?? 0.1,
  };

  const sum =
    weights.skillGap +
    weights.roleRelevance +
    weights.roundImportance +
    weights.semanticMatch +
    weights.urgency;

  if (Math.abs(sum - 1) > 0.01) {
    throw new AppError(
      `Invalid preparation ranking weights: sum must equal 1.0 (got ${sum.toFixed(2)})`,
      400
    );
  }

  return weights;
}

function computeDeadlineUrgency(applicationDeadline) {
  if (!applicationDeadline) return 0.3;
  const deadlineMs = Date.parse(applicationDeadline);
  if (Number.isNaN(deadlineMs)) return 0.3;

  const daysLeft = (deadlineMs - Date.now()) / (1000 * 60 * 60 * 24);
  if (daysLeft <= 7) return 1.0;
  if (daysLeft <= 14) return 0.7;
  if (daysLeft <= 30) return 0.4;
  return 0.2;
}

export function rankPreparationTopics({
  explicitTopics = [],
  inferredTopics = [],
  recruitmentRounds = [],
  skillAnalysis = {},
  applicationDeadline = null,
  customWeights = null,
}) {
  const weights = getRankingWeights(customWeights);
  const urgencyScore = computeDeadlineUrgency(applicationDeadline);

  const missingSet = new Set(
    (skillAnalysis.missingSkills || []).map((s) => s.toLowerCase())
  );
  const relatedMap = new Map(
    (skillAnalysis.relatedSkills || []).map((r) => [
      r.topic.toLowerCase(),
      r.similarity,
    ])
  );
  const matchedMap = new Map(
    (skillAnalysis.matchedSkills || []).map((m) => [
      m.topic.toLowerCase(),
      m.similarity,
    ])
  );

  const roundImportanceMap = new Map(
    recruitmentRounds.map((r) => [
      r.roundName.toLowerCase(),
      r.importance === 'HIGH' ? 1.0 : r.importance === 'MEDIUM' ? 0.6 : 0.3,
    ])
  );

  const combined = [
    ...explicitTopics.map((t) => ({ ...t, isExplicit: true })),
    ...inferredTopics.map((t) => ({ ...t, isExplicit: false })),
  ];

  const seen = new Set();
  const ranked = [];

  for (const item of combined) {
    const key = item.topic.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const isMissing = missingSet.has(key);
    const isRelated = relatedMap.has(key);
    const isMatched = matchedMap.has(key);

    const skillGapScore = isMissing ? 1.0 : isRelated ? 0.5 : isMatched ? 0.1 : 0.6;
    const roleRelevanceScore = item.isExplicit ? 1.0 : 0.7;
    const roundScore = item.relatedRound
      ? roundImportanceMap.get(item.relatedRound.toLowerCase()) ?? 0.6
      : 0.5;
    const semanticScore = isMatched
      ? matchedMap.get(key)
      : isRelated
        ? relatedMap.get(key)
        : 0.2;

    const rawScore =
      skillGapScore * weights.skillGap +
      roleRelevanceScore * weights.roleRelevance +
      roundScore * weights.roundImportance +
      semanticScore * weights.semanticMatch +
      urgencyScore * weights.urgency;

    const priorityScore = Math.min(100, Math.max(0, Math.round(rawScore * 100)));
    const priorityLevel =
      priorityScore >= 70 ? 'HIGH' : priorityScore >= 45 ? 'MEDIUM' : 'LOW';

    ranked.push({
      topic: item.topic,
      category: item.category || 'Technical',
      priorityScore,
      priorityLevel,
      reason: isMissing
        ? 'Identified as a missing skill required for this role.'
        : isRelated
          ? 'Partially related to your existing skills; needs focused practice.'
          : 'Important for the recruitment process; revise core concepts.',
      relatedRound: item.relatedRound || null,
      estimatedPrepTime:
        priorityLevel === 'HIGH'
          ? '4-6 hours'
          : priorityLevel === 'MEDIUM'
            ? '2-3 hours'
            : '1-2 hours',
      relatedSkillGap: isMissing ? item.topic : null,
    });
  }

  return ranked.sort((a, b) => b.priorityScore - a.priorityScore);
}
