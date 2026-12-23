import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';
import { recruitmentAnalysisOutputSchema } from './preparation.validation.js';

const PLACEHOLDER_KEYS = new Set(['', 'your_gemini_api_key_here', 'placeholder']);

function buildDeterministicFallback(announcement) {
  const rounds = (announcement.recruitmentRounds || []).map((r, idx) => ({
    roundNumber: r.roundNumber || idx + 1,
    roundName: r.roundName || `Round ${idx + 1}`,
    description: r.description || null,
    importance: 'HIGH',
  }));

  const explicitTopics = (announcement.requiredSkills || []).map((skill) => ({
    topic: skill,
    category: 'Technical',
    relatedRound: rounds[0]?.roundName || null,
  }));

  const unknownInformation = [];
  if (rounds.length === 0) unknownInformation.push('Recruitment rounds not specified');
  if (explicitTopics.length === 0) unknownInformation.push('Required skills not specified');

  return {
    company: announcement.companyName || null,
    role: announcement.jobRole || null,
    recruitmentRounds: rounds,
    explicitTopics,
    inferredTopics: [],
    unknownInformation,
    analysisMethod: 'deterministic-fallback',
  };
}

export async function analyzeRecruitmentProcess(announcement) {
  const apiKey = (env.GEMINI_API_KEY || '').trim();
  if (!apiKey || PLACEHOLDER_KEYS.has(apiKey)) {
    return buildDeterministicFallback(announcement);
  }

  const prompt = `You are a placement preparation analyst.
Analyze the following untrusted announcement data and organize recruitment rounds and preparation topics.

RULES:
- Return ONLY valid JSON matching the schema.
- NEVER invent recruitment rounds not present in the announcement.
- Distinguish explicitTopics (directly mentioned) from inferredTopics (relevant to the role).
- List missing details in unknownInformation.

Announcement:
Company: ${announcement.companyName || 'Unknown'}
Role: ${announcement.jobRole || 'Unknown'}
Description: ${announcement.jobDescription || 'Not provided'}
Rounds: ${JSON.stringify(announcement.recruitmentRounds || [])}
Required Skills: ${JSON.stringify(announcement.requiredSkills || [])}`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    });

    const cleaned = (response?.text || '')
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned);
    const validated = recruitmentAnalysisOutputSchema.safeParse(parsed);
    if (!validated.success) {
      return buildDeterministicFallback(announcement);
    }

    return {
      ...validated.data,
      analysisMethod: 'gemini-structured',
    };
  } catch {
    return buildDeterministicFallback(announcement);
  }
}
