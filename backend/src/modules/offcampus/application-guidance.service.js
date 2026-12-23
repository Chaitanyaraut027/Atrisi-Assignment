import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';
import { applicationGuidanceOutputSchema } from './offcampus.validation.js';

const PLACEHOLDER_KEYS = new Set(['', 'your_gemini_api_key_here', 'placeholder']);

function buildFallbackGuidance(opportunity) {
  return {
    technicalTopicsToRevise: opportunity.requiredSkills || [],
    interviewQuestionCategories: ['Core Technical', 'Problem Solving', 'Project Deep-Dive'],
    projectExplanationPoints: ['Architecture & tech stack', 'Your specific contributions'],
    applicationChecklist: [
      'Verify eligibility criteria',
      'Tailor resume with relevant project keywords',
      opportunity.applicationDeadline
        ? `Submit before ${opportunity.applicationDeadline}`
        : 'Check application deadline on official portal',
    ],
    nextActions: ['Review required skills', 'Practice role-specific technical questions'],
    guidanceMethod: 'deterministic-fallback',
  };
}

export async function generateApplicationGuidance(opportunity) {
  const apiKey = (env.GEMINI_API_KEY || '').trim();
  if (!apiKey || PLACEHOLDER_KEYS.has(apiKey)) {
    return buildFallbackGuidance(opportunity);
  }

  const prompt = `Generate application and interview preparation guidance for ${opportunity.companyName || 'this company'} (${opportunity.jobTitle || 'this role'}).
Required Skills: ${JSON.stringify(opportunity.requiredSkills || [])}
Responsibilities: ${JSON.stringify(opportunity.responsibilities || [])}
Return ONLY valid JSON:
{
  "technicalTopicsToRevise": ["string"],
  "interviewQuestionCategories": ["string"],
  "projectExplanationPoints": ["string"],
  "applicationChecklist": ["string"],
  "nextActions": ["string"]
}`;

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
    const validated = applicationGuidanceOutputSchema.safeParse(parsed);
    if (!validated.success) {
      return buildFallbackGuidance(opportunity);
    }

    return {
      ...validated.data,
      guidanceMethod: 'gemini-structured',
    };
  } catch {
    return buildFallbackGuidance(opportunity);
  }
}
