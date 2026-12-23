import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';

const PLACEHOLDER_KEYS = new Set(['', 'your_gemini_api_key_here', 'placeholder']);
let cachedInsights = null;
let cachedAt = 0;

function buildFallbackInsights(overviewData) {
  const stats = overviewData.statistics || {};
  return {
    summary: `There are ${stats.totalAnnouncements || 0} total placement announcements, with ${stats.upcomingOpportunities || 0} upcoming opportunities.`,
    highlights: overviewData.recommendedActions || [],
    insightsMethod: 'deterministic-fallback',
  };
}

export async function generateDashboardInsights(overviewData) {
  const ttlMs = (env.DASHBOARD_INSIGHTS_CACHE_TTL ?? 300) * 1000;
  if (cachedInsights && Date.now() - cachedAt < ttlMs) {
    return { ...cachedInsights, cached: true };
  }

  const apiKey = (env.GEMINI_API_KEY || '').trim();
  if (!apiKey || PLACEHOLDER_KEYS.has(apiKey)) {
    return buildFallbackInsights(overviewData);
  }

  const prompt = `Summarize this placement dashboard data in 2-3 concise sentences for a student.
Do NOT invent companies, statistics, or deadlines. Use ONLY the supplied data:
${JSON.stringify({
  statistics: overviewData.statistics,
  approachingDeadlinesCount: overviewData.approachingDeadlines?.length || 0,
  recommendedActions: overviewData.recommendedActions,
})}`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents: prompt,
      config: { temperature: 0.2 },
    });

    const summary = (response?.text || '').trim();
    if (!summary) {
      return buildFallbackInsights(overviewData);
    }

    cachedInsights = {
      summary,
      highlights: overviewData.recommendedActions || [],
      insightsMethod: 'gemini-summary',
    };
    cachedAt = Date.now();
    return { ...cachedInsights, cached: false };
  } catch {
    return buildFallbackInsights(overviewData);
  }
}

export function clearInsightsCache() {
  cachedInsights = null;
  cachedAt = 0;
}
