import crypto from 'node:crypto';
import { GoogleGenAI } from '@google/genai';
import mongoose from 'mongoose';
import { env } from '../../config/env.js';
import { Announcement } from '../../models/Announcement.js';
import { categorizationOutputSchema } from './dashboard.validation.js';

const PLACEHOLDER_KEYS = new Set(['', 'your_gemini_api_key_here', 'placeholder']);

export function computeAnnouncementContentHash(announcement) {
  const payload = JSON.stringify({
    companyName: announcement.companyName || '',
    jobRole: announcement.jobRole || '',
    jobDescription: announcement.jobDescription || '',
    requiredSkills: announcement.requiredSkills || [],
  });
  return crypto.createHash('sha256').update(payload).digest('hex');
}

export async function categorizeAnnouncement(announcement) {
  const contentHash = computeAnnouncementContentHash(announcement);

  if (
    announcement.categorization?.contentHash === contentHash &&
    announcement.categorization?.category
  ) {
    return {
      ...announcement.categorization,
      categorizationMethod: 'cached',
    };
  }

  const fallback = {
    category: 'Unknown',
    employmentType: 'Unknown',
    domain: null,
    experienceLevel: null,
    technologies: announcement.requiredSkills || [],
    contentHash,
    categorizedAt: new Date(),
    categorizationMethod: 'fallback',
  };

  const apiKey = (env.GEMINI_API_KEY || '').trim();
  if (!apiKey || PLACEHOLDER_KEYS.has(apiKey)) {
    return fallback;
  }

  const prompt = `Classify this placement announcement into a technical category and employment type.
Return ONLY valid JSON matching:
{
  "category": "Software Development | Full Stack Development | Backend Development | Frontend Development | AI/ML | Data Science | Data Analytics | Cloud and DevOps | Cybersecurity | Testing and QA | Other | Unknown",
  "employmentType": "Internship | Full-Time | Both | Unknown",
  "domain": "string or null",
  "experienceLevel": "string or null",
  "technologies": ["string"]
}

Company: ${announcement.companyName || 'Unknown'}
Role: ${announcement.jobRole || 'Unknown'}
Description: ${announcement.jobDescription || 'Not provided'}
Required Skills: ${JSON.stringify(announcement.requiredSkills || [])}`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json', temperature: 0.1 },
    });

    const cleaned = (response?.text || '')
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned);
    const validated = categorizationOutputSchema.safeParse(parsed);
    if (!validated.success) {
      return fallback;
    }

    const result = {
      ...validated.data,
      contentHash,
      categorizedAt: new Date(),
    };

    if (mongoose.connection.readyState === 1 && announcement._id) {
      await Announcement.findByIdAndUpdate(announcement._id, {
        $set: { categorization: result },
      });
    }

    return {
      ...result,
      categorizationMethod: 'gemini-structured',
    };
  } catch {
    return fallback;
  }
}
