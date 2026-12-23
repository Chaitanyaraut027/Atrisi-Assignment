import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';
import { Announcement } from '../../models/Announcement.js';
import { cosineSimilarity } from '../eligibility/skill-matching.service.js';

const PLACEHOLDER_KEYS = new Set(['', 'your_gemini_api_key_here', 'placeholder']);
const queryEmbeddingCache = new Map();

function extractNumericConstraints(query) {
  const filter = {};
  const cgpaMatch = query.match(/(?:cgpa|gpa)\s*(?:<=|below|under|max|of)?\s*(\d+(?:\.\d+)?)/i);
  if (cgpaMatch) {
    const val = Number(cgpaMatch[1]);
    if (!Number.isNaN(val) && val >= 0 && val <= 10) {
      filter['eligibility.minCGPA'] = { $lte: val };
    }
  }
  if (/no\s+(?:active\s+)?backlog/i.test(query)) {
    filter['eligibility.backlogsAllowed'] = false;
  }
  return filter;
}

function keywordFallbackSearch(announcements, query, limit) {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 2);

  const scored = [];
  for (const ann of announcements) {
    const haystack = [
      ann.companyName,
      ann.jobRole,
      ann.jobDescription,
      ...(ann.requiredSkills || []),
      ann.categorization?.category,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    const matchedTerms = terms.filter((t) => haystack.includes(t));
    if (matchedTerms.length > 0) {
      scored.push({
        announcement: ann,
        similarityScore: null,
        matchingMethod: 'keyword-fallback',
        matchReason: `Matched keywords: ${matchedTerms.join(', ')}`,
      });
    }
  }

  return {
    results: scored.slice(0, limit),
    matchingMethod: 'keyword-fallback',
  };
}

export async function semanticSearchAnnouncements(query, limit = 10) {
  const deterministicFilter = extractNumericConstraints(query);
  const announcements = await Announcement.find(deterministicFilter)
    .select(
      'companyName jobRole jobDescription jobType location eligibility applicationDeadline requiredSkills categorization embedding'
    )
    .lean();

  if (!announcements.length) {
    return { results: [], matchingMethod: 'semantic-embeddings' };
  }

  const apiKey = (env.GEMINI_API_KEY || '').trim();
  if (!apiKey || PLACEHOLDER_KEYS.has(apiKey)) {
    return keywordFallbackSearch(announcements, query, limit);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const cacheKey = `${env.GEMINI_EMBEDDING_MODEL}:${query.toLowerCase()}`;
    let queryVec = queryEmbeddingCache.get(cacheKey);

    if (!queryVec) {
      const qRes = await ai.models.embedContent({
        model: env.GEMINI_EMBEDDING_MODEL || 'text-embedding-004',
        contents: query,
      });
      queryVec = qRes?.embeddings?.[0]?.values || qRes?.embedding?.values;
      if (!Array.isArray(queryVec) || queryVec.length === 0) {
        return keywordFallbackSearch(announcements, query, limit);
      }
      queryEmbeddingCache.set(cacheKey, queryVec);
    }

    const threshold = env.DASHBOARD_SIMILARITY_THRESHOLD ?? 0.7;
    const scored = [];

    for (const ann of announcements) {
      let annVec = ann.embedding;
      if (!Array.isArray(annVec) || annVec.length === 0) {
        const textRep = [
          ann.companyName,
          ann.jobRole,
          ann.jobDescription,
          (ann.requiredSkills || []).join(', '),
        ]
          .filter(Boolean)
          .join(' | ');
        if (!textRep) continue;

        const aRes = await ai.models.embedContent({
          model: env.GEMINI_EMBEDDING_MODEL || 'text-embedding-004',
          contents: textRep,
        });
        annVec = aRes?.embeddings?.[0]?.values || aRes?.embedding?.values;
      }

      const sim = cosineSimilarity(queryVec, annVec);
      if (sim >= threshold) {
        scored.push({
          announcement: { ...ann, embedding: undefined },
          similarityScore: Number(sim.toFixed(4)),
          matchingMethod: 'semantic-embeddings',
          matchReason: `Semantic similarity score (${sim.toFixed(2)}) meets threshold (${threshold}).`,
        });
      }
    }

    scored.sort((a, b) => b.similarityScore - a.similarityScore);
    return {
      results: scored.slice(0, limit),
      matchingMethod: 'semantic-embeddings',
    };
  } catch {
    return keywordFallbackSearch(announcements, query, limit);
  }
}

export function clearSearchCache() {
  queryEmbeddingCache.clear();
}
