import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import {
  ANNOUNCEMENT_EXTRACTION_SYSTEM_PROMPT,
  buildScannedPdfPrompt,
  buildTextExtractionPrompt,
} from '../prompts/announcement.prompt.js';
import { AppError } from '../utils/AppError.js';
import { extractedAnnouncementSchema } from '../validations/announcement.schema.js';

const PLACEHOLDER_KEYS = new Set(['', 'your_gemini_api_key_here', 'placeholder']);

function getGeminiClient() {
  const apiKey = (env.GEMINI_API_KEY || '').trim();
  if (!apiKey || PLACEHOLDER_KEYS.has(apiKey)) {
    throw new AppError(
      'Gemini API key is not configured. Please set GEMINI_API_KEY in backend/.env.',
      500
    );
  }
  return new GoogleGenAI({ apiKey });
}

function parseAndValidateGeminiJson(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new AppError('AI provider returned an empty response.', 422);
  }

  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new AppError('AI provider returned malformed JSON.', 422);
  }

  const validated = extractedAnnouncementSchema.safeParse(parsed);
  if (!validated.success) {
    throw new AppError(
      'Extracted announcement failed schema validation.',
      422,
      validated.error.flatten().fieldErrors
    );
  }

  return validated.data;
}

async function callGemini(contents) {
  const ai = getGeminiClient();

  try {
    const response = await ai.models.generateContent({
      model: env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents,
      config: {
        systemInstruction: ANNOUNCEMENT_EXTRACTION_SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    });

    return parseAndValidateGeminiJson(response.text);
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError('AI provider request failed. Please try again later.', 502);
  }
}

export async function extractAnnouncementFromText(rawText) {
  const prompt = buildTextExtractionPrompt(rawText);
  return callGemini(prompt);
}

export async function extractAnnouncementFromScannedPdf(pdfBuffer) {
  const contents = [
    {
      inlineData: {
        mimeType: 'application/pdf',
        data: pdfBuffer.toString('base64'),
      },
    },
    buildScannedPdfPrompt(),
  ];
  return callGemini(contents);
}
