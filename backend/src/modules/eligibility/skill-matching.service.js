import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';

const PLACEHOLDER_KEYS = new Set(['', 'your_gemini_api_key_here', 'placeholder']);
const embeddingCache = new Map();

export function cosineSimilarity(vecA, vecB) {
  if (!Array.isArray(vecA) || !Array.isArray(vecB) || vecA.length === 0 || vecA.length !== vecB.length) {
    return 0;
  }

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i += 1) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) {
    return 0;
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function normalizedExactFallback(studentSkills, requiredSkills) {
  const normalizedStudent = new Map(
    studentSkills.map((s) => [s.trim().toLowerCase(), s])
  );

  const matchingSkills = [];
  const missingSkills = [];

  for (const reqSkill of requiredSkills) {
    const key = reqSkill.trim().toLowerCase();
    if (normalizedStudent.has(key)) {
      matchingSkills.push({
        requiredSkill: reqSkill,
        matchedStudentSkill: normalizedStudent.get(key),
        similarity: 1,
      });
    } else {
      missingSkills.push(reqSkill);
    }
  }

  return {
    matchingSkills,
    potentialMatches: [],
    missingSkills,
    matchingMethod: 'normalized-exact-fallback',
  };
}

async function getEmbedding(ai, text) {
  const cacheKey = `${env.GEMINI_EMBEDDING_MODEL}:${text.trim().toLowerCase()}`;
  if (embeddingCache.has(cacheKey)) {
    return embeddingCache.get(cacheKey);
  }

  const response = await ai.models.embedContent({
    model: env.GEMINI_EMBEDDING_MODEL || 'text-embedding-004',
    contents: text,
  });

  const values = response?.embeddings?.[0]?.values || response?.embedding?.values;
  if (!Array.isArray(values) || values.length === 0) {
    throw new Error('Invalid embedding response');
  }

  embeddingCache.set(cacheKey, values);
  return values;
}

export async function matchSkills(studentSkills = [], requiredSkills = []) {
  if (!requiredSkills.length) {
    return {
      matchingSkills: [],
      potentialMatches: [],
      missingSkills: [],
      matchingMethod: 'none-required',
    };
  }

  if (!studentSkills.length) {
    return {
      matchingSkills: [],
      potentialMatches: [],
      missingSkills: [...requiredSkills],
      matchingMethod: 'no-student-skills',
    };
  }

  const apiKey = (env.GEMINI_API_KEY || '').trim();
  if (!apiKey || PLACEHOLDER_KEYS.has(apiKey)) {
    return normalizedExactFallback(studentSkills, requiredSkills);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const studentEmbeddings = await Promise.all(
      studentSkills.map((s) => getEmbedding(ai, s))
    );
    const requiredEmbeddings = await Promise.all(
      requiredSkills.map((s) => getEmbedding(ai, s))
    );

    const threshold = env.SKILL_SIMILARITY_THRESHOLD ?? 0.75;
    const potentialThreshold = Math.max(0.5, threshold - 0.15);

    const matchingSkills = [];
    const potentialMatches = [];
    const missingSkills = [];

    for (let r = 0; r < requiredSkills.length; r += 1) {
      let bestSim = -1;
      let bestStudentSkill = null;

      for (let s = 0; s < studentSkills.length; s += 1) {
        const sim = cosineSimilarity(requiredEmbeddings[r], studentEmbeddings[s]);
        if (sim > bestSim) {
          bestSim = sim;
          bestStudentSkill = studentSkills[s];
        }
      }

      const roundedSim = Number(bestSim.toFixed(4));
      if (bestSim >= threshold && bestStudentSkill) {
        matchingSkills.push({
          requiredSkill: requiredSkills[r],
          matchedStudentSkill: bestStudentSkill,
          similarity: roundedSim,
        });
      } else if (bestSim >= potentialThreshold && bestStudentSkill) {
        potentialMatches.push({
          requiredSkill: requiredSkills[r],
          relatedStudentSkill: bestStudentSkill,
          similarity: roundedSim,
        });
      } else {
        missingSkills.push(requiredSkills[r]);
      }
    }

    return {
      matchingSkills,
      potentialMatches,
      missingSkills,
      matchingMethod: 'semantic-embeddings',
    };
  } catch {
    return normalizedExactFallback(studentSkills, requiredSkills);
  }
}

export function clearEmbeddingCache() {
  embeddingCache.clear();
}
