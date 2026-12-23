import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';
import { rankPreparationTopics } from '../preparation/preparation-ranking.service.js';

const PLACEHOLDER_KEYS = new Set(['', 'your_gemini_api_key_here', 'placeholder']);

function buildFallbackRecommendations(rankedTopics) {
  return rankedTopics.slice(0, 6).map((t) => ({
    skill: t.topic,
    priorityLevel: t.priorityLevel,
    whyItMatters: t.reason,
    learningSequence: [`Review ${t.topic} fundamentals`, `Build a small practical exercise`],
    practicalExercise: `Implement a mini-task demonstrating ${t.topic}.`,
    estimatedPrepTime: t.estimatedPrepTime,
  }));
}

export async function generateJobSkillRecommendations({
  opportunity,
  skillAnalysis,
  preparationDurationDays,
}) {
  const explicitTopics = (opportunity.requiredSkills || []).map((s) => ({
    topic: s,
    category: 'Required Skill',
    relatedRound: null,
  }));
  const inferredTopics = (opportunity.preferredSkills || []).map((s) => ({
    topic: s,
    category: 'Preferred Skill',
    relatedRound: null,
  }));

  const rankedTopics = rankPreparationTopics({
    explicitTopics,
    inferredTopics,
    recruitmentRounds: [],
    skillAnalysis: {
      missingSkills: [
        ...(skillAnalysis.missingRequiredSkills || []),
        ...(skillAnalysis.missingPreferredSkills || []),
      ],
      matchedSkills: (skillAnalysis.strongMatches || []).map((m) => ({
        topic: m.requiredSkill,
        similarity: m.similarity,
      })),
      relatedSkills: (skillAnalysis.relatedMatches || []).map((r) => ({
        topic: r.requiredSkill,
        similarity: r.similarity,
      })),
    },
    applicationDeadline: opportunity.applicationDeadline || null,
  });

  const apiKey = (env.GEMINI_API_KEY || '').trim();
  if (!apiKey || PLACEHOLDER_KEYS.has(apiKey) || rankedTopics.length === 0) {
    return buildFallbackRecommendations(rankedTopics);
  }

  const prompt = `Generate personalized learning recommendations for a student targeting ${opportunity.companyName || 'this company'} (${opportunity.jobTitle || 'this role'}).
Duration: ${preparationDurationDays ? `${preparationDurationDays} days` : 'Flexible'}.
Ranked skill gaps: ${JSON.stringify(rankedTopics.slice(0, 6))}
Return ONLY valid JSON: { "recommendations": [ { "skill": "", "priorityLevel": "HIGH|MEDIUM|LOW", "whyItMatters": "", "learningSequence": [""], "practicalExercise": "", "estimatedPrepTime": "" } ] }`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json', temperature: 0.2 },
    });

    const cleaned = (response?.text || '')
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed?.recommendations)) {
      return parsed.recommendations;
    }
    return buildFallbackRecommendations(rankedTopics);
  } catch {
    return buildFallbackRecommendations(rankedTopics);
  }
}
