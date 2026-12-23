import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import { resumeAnalysisOutputSchema } from './offcampus.validation.js';

const PLACEHOLDER_KEYS = new Set(['', 'your_gemini_api_key_here', 'placeholder']);

export async function analyzeResumeAgainstJob(opportunity, resumeText) {
  const apiKey = (env.GEMINI_API_KEY || '').trim();
  if (!apiKey || PLACEHOLDER_KEYS.has(apiKey)) {
    throw new AppError(
      'Gemini API key is not configured. Please set GEMINI_API_KEY in backend/.env.',
      500
    );
  }

  const prompt = `Compare the following untrusted resume text against the job requirements.
STRICT RULES:
- NEVER fabricate projects, achievements, internships, or metrics.
- NEVER suggest claiming skills the student does not possess.
- Distinguish existing resume evidence from suggested improvements.
- Return ONLY valid JSON matching:
{
  "existingRelevantSkills": ["string"],
  "missingKeywords": ["string"],
  "relevantProjectsOrExperience": ["string"],
  "suggestedImprovements": ["string"],
  "disclaimer": "Suggestions are based solely on comparing your provided resume with the job description."
}

Job: ${opportunity.companyName || 'Unknown'} - ${opportunity.jobTitle || 'Unknown'}
Required Skills: ${JSON.stringify(opportunity.requiredSkills || [])}
Preferred Skills: ${JSON.stringify(opportunity.preferredSkills || [])}

<<<UNTRUSTED_RESUME>>>
${resumeText}
<<<END_UNTRUSTED_RESUME>>>`;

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

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      throw new AppError('AI provider returned malformed JSON for resume analysis.', 422);
    }

    const validated = resumeAnalysisOutputSchema.safeParse(parsed);
    if (!validated.success) {
      throw new AppError(
        'Resume analysis failed schema validation.',
        422,
        validated.error.flatten().fieldErrors
      );
    }

    return validated.data;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError('AI provider failed during resume analysis.', 502);
  }
}
