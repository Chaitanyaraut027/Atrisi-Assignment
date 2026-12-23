import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';
import { preparationPlanOutputSchema } from './preparation.validation.js';

const PLACEHOLDER_KEYS = new Set(['', 'your_gemini_api_key_here', 'placeholder']);

function buildFallbackPlan(prioritizedTopics = [], preparationDurationDays) {
  const durationLabel = preparationDurationDays
    ? `${preparationDurationDays}-day plan`
    : 'Flexible pace';

  return prioritizedTopics.slice(0, 8).map((item) => ({
    taskTitle: `Study & Practice: ${item.topic}`,
    description: `${item.reason} (${durationLabel})`,
    category: item.category || 'Technical',
    priority: item.priorityLevel || 'MEDIUM',
    estimatedDuration: item.estimatedPrepTime || '2-3 hours',
    relatedSkill: item.topic,
    relatedRound: item.relatedRound || null,
  }));
}

export async function generatePreparationPlan({
  company,
  role,
  recruitmentRounds,
  prioritizedTopics,
  preparationDurationDays,
}) {
  const apiKey = (env.GEMINI_API_KEY || '').trim();
  if (!apiKey || PLACEHOLDER_KEYS.has(apiKey)) {
    return buildFallbackPlan(prioritizedTopics, preparationDurationDays);
  }

  const durationText = preparationDurationDays
    ? `${preparationDurationDays} days`
    : 'Flexible (no fixed duration specified)';

  const prompt = `Create a realistic, actionable preparation roadmap for a student targeting ${company || 'the company'} (${role || 'the role'}).
Available duration: ${durationText}
Recruitment rounds: ${JSON.stringify(recruitmentRounds)}
Prioritized topics (keep their priority levels): ${JSON.stringify(prioritizedTopics.slice(0, 10))}

Return ONLY valid JSON: { "tasks": [ { "taskTitle": "", "description": "", "category": "", "priority": "HIGH|MEDIUM|LOW", "estimatedDuration": "", "relatedSkill": "string|null", "relatedRound": "string|null" } ] }`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const cleaned = (response?.text || '')
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned);
    const validated = preparationPlanOutputSchema.safeParse(parsed);
    if (!validated.success) {
      return buildFallbackPlan(prioritizedTopics, preparationDurationDays);
    }

    return validated.data.tasks;
  } catch {
    return buildFallbackPlan(prioritizedTopics, preparationDurationDays);
  }
}
