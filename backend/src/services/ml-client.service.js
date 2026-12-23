import { env } from '../config/env.js';

async function postToMlService(path, payload) {
  if (!env.ML_SERVICE_ENABLED) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    env.ML_SERVICE_TIMEOUT_MS || 5000
  );

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (env.ML_SERVICE_API_KEY) {
      headers['X-API-Key'] = env.ML_SERVICE_API_KEY;
    }

    const res = await fetch(`${env.ML_SERVICE_URL}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!res.ok) {
      return null;
    }

    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function classifyJobWithML({ text, company, role }) {
  return postToMlService('/api/v1/classify/job', { text, company, role });
}

export async function matchSkillsWithML({
  studentSkills = [],
  requiredSkills = [],
  preferredSkills = [],
}) {
  return postToMlService('/api/v1/matching/skills', {
    student_skills: studentSkills,
    required_skills: requiredSkills,
    preferred_skills: preferredSkills,
  });
}

export async function checkMlServiceHealth() {
  if (!env.ML_SERVICE_ENABLED) {
    return { enabled: false, available: false };
  }

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    env.ML_SERVICE_TIMEOUT_MS || 5000
  );

  try {
    const res = await fetch(`${env.ML_SERVICE_URL}/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    return { enabled: true, available: res.ok };
  } catch {
    return { enabled: true, available: false };
  } finally {
    clearTimeout(timeout);
  }
}
