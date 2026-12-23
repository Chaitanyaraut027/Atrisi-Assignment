import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import { practiceQuestionsOutputSchema } from './preparation.validation.js';

const PLACEHOLDER_KEYS = new Set(['', 'your_gemini_api_key_here', 'placeholder']);

export async function generatePracticeQuestions({
  announcement,
  topic,
  difficulty,
  questionType,
  count,
}) {
  const apiKey = (env.GEMINI_API_KEY || '').trim();
  if (!apiKey || PLACEHOLDER_KEYS.has(apiKey)) {
    throw new AppError(
      'Gemini API key is not configured. Please set GEMINI_API_KEY in backend/.env.',
      500
    );
  }

  const prompt = `Generate ${count} ${difficulty} ${questionType} practice questions for the topic "${topic}".
Target Company: ${announcement.companyName || 'Unknown'}
Target Role: ${announcement.jobRole || 'Unknown'}
Recruitment Rounds: ${JSON.stringify(announcement.recruitmentRounds || [])}

RULES:
- Return ONLY valid JSON: { "questions": [...] }.
- Do NOT claim these are actual past company interview questions.
- For CODING questions, populate codingDetails (inputFormat, outputFormat, constraints, exampleInput, exampleOutput).`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      },
    });

    const cleaned = (response?.text || '')
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      throw new AppError('AI provider returned malformed JSON for practice questions.', 422);
    }

    const validated = practiceQuestionsOutputSchema.safeParse(parsed);
    if (!validated.success) {
      throw new AppError(
        'Generated practice questions failed schema validation.',
        422,
        validated.error.flatten().fieldErrors
      );
    }

    return validated.data.questions;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError('Failed to generate practice questions from AI provider.', 502);
  }
}
