import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockGenerateContent = vi.fn();
const mockEmbedContent = vi.fn();
const mockFindById = vi.fn();

vi.mock('@google/genai', () => ({
  GoogleGenAI: vi.fn().mockImplementation(() => ({
    models: {
      generateContent: mockGenerateContent,
      embedContent: mockEmbedContent,
    },
  })),
}));

vi.mock('../src/models/Announcement.js', () => ({
  Announcement: {
    findById: mockFindById,
  },
}));

const { env } = await import('../src/config/env.js');
const { createApp } = await import('../src/app.js');
const { analyzeRecruitmentProcess } = await import(
  '../src/modules/preparation/recruitment-analysis.service.js'
);
const { rankPreparationTopics } = await import(
  '../src/modules/preparation/preparation-ranking.service.js'
);
const { clearEmbeddingCache } = await import(
  '../src/modules/eligibility/skill-matching.service.js'
);

const app = createApp();

const SAMPLE_ANNOUNCEMENT = {
  _id: '507f1f77bcf86cd799439011',
  companyName: 'Acme Corp',
  jobRole: 'Full Stack Developer',
  jobDescription: 'Build React and Node.js applications with SQL.',
  applicationDeadline: '2026-12-30',
  recruitmentRounds: [
    { roundNumber: 1, roundName: 'Online Assessment', description: 'DSA and aptitude' },
    { roundNumber: 2, roundName: 'Technical Interview', description: 'System design and React' },
  ],
  requiredSkills: ['React.js', 'Node.js', 'SQL'],
};

const VALID_RECRUITMENT_JSON = {
  company: 'Acme Corp',
  role: 'Full Stack Developer',
  recruitmentRounds: [
    { roundNumber: 1, roundName: 'Online Assessment', description: 'DSA and aptitude', importance: 'HIGH' },
    { roundNumber: 2, roundName: 'Technical Interview', description: 'React and Node.js', importance: 'HIGH' },
  ],
  explicitTopics: [
    { topic: 'React.js', category: 'Frontend', relatedRound: 'Technical Interview' },
    { topic: 'SQL', category: 'Database', relatedRound: 'Technical Interview' },
  ],
  inferredTopics: [
    { topic: 'REST APIs', category: 'Backend', relatedRound: 'Technical Interview' },
  ],
  unknownInformation: [],
};

const VALID_PLAN_JSON = {
  tasks: [
    {
      taskTitle: 'Master SQL Joins & Indexing',
      description: 'Practice complex SQL queries.',
      category: 'Database',
      priority: 'HIGH',
      estimatedDuration: '4 hours',
      relatedSkill: 'SQL',
      relatedRound: 'Technical Interview',
    },
  ],
};

const VALID_QUESTIONS_JSON = {
  questions: [
    {
      questionText: 'Explain the difference between INNER JOIN and LEFT JOIN in SQL.',
      questionType: 'TECHNICAL',
      difficulty: 'MEDIUM',
      topic: 'SQL',
      relatedRound: 'Technical Interview',
      expectedAnswerPoints: ['INNER JOIN returns matching rows', 'LEFT JOIN preserves left table rows'],
      hints: ['Think about NULL values'],
    },
  ],
};

describe('Feature 3: Recruitment Analysis Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    env.GEMINI_API_KEY = 'test-key';
  });

  it('1. Extracts explicit and inferred topics and rounds from Gemini', async () => {
    mockGenerateContent.mockResolvedValue({
      text: JSON.stringify(VALID_RECRUITMENT_JSON),
    });

    const res = await analyzeRecruitmentProcess(SAMPLE_ANNOUNCEMENT);
    expect(res.analysisMethod).toBe('gemini-structured');
    expect(res.explicitTopics).toHaveLength(2);
    expect(res.inferredTopics).toHaveLength(1);
    expect(res.recruitmentRounds).toHaveLength(2);
  });

  it('2. Falls back deterministically on malformed Gemini JSON', async () => {
    mockGenerateContent.mockResolvedValue({ text: '{ bad json' });

    const res = await analyzeRecruitmentProcess(SAMPLE_ANNOUNCEMENT);
    expect(res.analysisMethod).toBe('deterministic-fallback');
    expect(res.explicitTopics.length).toBeGreaterThan(0);
  });
});

describe('Feature 3: Weighted Topic Ranking Engine', () => {
  it('3. Ranks missing explicit skills higher than matched skills', () => {
    const ranked = rankPreparationTopics({
      explicitTopics: [
        { topic: 'SQL', category: 'Database', relatedRound: 'Technical Interview' },
        { topic: 'React.js', category: 'Frontend', relatedRound: 'Technical Interview' },
      ],
      inferredTopics: [],
      recruitmentRounds: VALID_RECRUITMENT_JSON.recruitmentRounds,
      skillAnalysis: {
        missingSkills: ['SQL'],
        matchedSkills: [{ topic: 'React.js', similarity: 0.95 }],
        relatedSkills: [],
      },
      applicationDeadline: '2026-12-25',
    });

    expect(ranked[0].topic).toBe('SQL');
    expect(ranked[0].priorityScore).toBeGreaterThan(ranked[1].priorityScore);
    expect(ranked[0].priorityScore).toBeLessThanOrEqual(100);
    expect(ranked[0].priorityScore).toBeGreaterThanOrEqual(0);
  });

  it('4. Produces identical rankings for identical inputs', () => {
    const input = {
      explicitTopics: VALID_RECRUITMENT_JSON.explicitTopics,
      inferredTopics: VALID_RECRUITMENT_JSON.inferredTopics,
      recruitmentRounds: VALID_RECRUITMENT_JSON.recruitmentRounds,
      skillAnalysis: { missingSkills: ['SQL'], matchedSkills: [], relatedSkills: [] },
    };

    const run1 = rankPreparationTopics(input);
    const run2 = rankPreparationTopics(input);
    expect(run1).toEqual(run2);
  });

  it('5. Rejects invalid scoring weights that do not sum to 1.0', () => {
    expect(() =>
      rankPreparationTopics({
        explicitTopics: VALID_RECRUITMENT_JSON.explicitTopics,
        customWeights: {
          skillGap: 0.9,
          roleRelevance: 0.9,
          roundImportance: 0.1,
          semanticMatch: 0.1,
          urgency: 0.1,
        },
      })
    ).toThrow(/sum must equal 1\.0/i);
  });
});

describe('Feature 3: Preparation API Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearEmbeddingCache();
    env.GEMINI_API_KEY = 'test-key';
    mockFindById.mockReturnValue({
      lean: vi.fn().mockResolvedValue(SAMPLE_ANNOUNCEMENT),
    });
    mockEmbedContent.mockResolvedValue({
      embeddings: [{ values: [1, 0, 0] }],
    });
  });

  it('6. POST /api/preparation/generate returns full roadmap (200)', async () => {
    mockGenerateContent
      .mockResolvedValueOnce({ text: JSON.stringify(VALID_RECRUITMENT_JSON) })
      .mockResolvedValueOnce({ text: JSON.stringify(VALID_PLAN_JSON) });

    const res = await request(app)
      .post('/api/preparation/generate')
      .send({
        announcementId: SAMPLE_ANNOUNCEMENT._id,
        studentProfile: { branch: 'CS', cgpa: 8.5, skills: ['React.js'] },
        preparationDurationDays: 14,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.company).toBe('Acme Corp');
    expect(res.body.data.prioritizedTopics.length).toBeGreaterThan(0);
    expect(res.body.data.preparationPlan).toHaveLength(1);
    expect(res.body.data.resources.length).toBeGreaterThan(0);
  });

  it('7. POST /api/preparation/generate degrades gracefully on embedding & Gemini failures', async () => {
    mockEmbedContent.mockRejectedValue(new Error('Embedding down'));
    mockGenerateContent.mockRejectedValue(new Error('Gemini down'));

    const res = await request(app)
      .post('/api/preparation/generate')
      .send({
        announcementId: SAMPLE_ANNOUNCEMENT._id,
        studentProfile: { skills: ['React.js'] },
      });

    expect(res.status).toBe(200);
    expect(res.body.data.skillAnalysis.matchingMethod).toBe('normalized-exact-fallback');
    expect(res.body.data.preparationPlan.length).toBeGreaterThan(0);
  });

  it('8. POST /api/preparation/generate returns 400 for invalid announcementId', async () => {
    const res = await request(app)
      .post('/api/preparation/generate')
      .send({
        announcementId: 'invalid-id',
        studentProfile: { skills: [] },
      });

    expect(res.status).toBe(400);
  });

  it('9. POST /api/preparation/generate returns 404 when announcement not found', async () => {
    mockFindById.mockReturnValue({ lean: vi.fn().mockResolvedValue(null) });

    const res = await request(app)
      .post('/api/preparation/generate')
      .send({
        announcementId: '507f1f77bcf86cd799439099',
        studentProfile: { skills: [] },
      });

    expect(res.status).toBe(404);
  });

  it('10. POST /api/preparation/questions generates role-specific questions (200)', async () => {
    mockGenerateContent.mockResolvedValue({
      text: JSON.stringify(VALID_QUESTIONS_JSON),
    });

    const res = await request(app)
      .post('/api/preparation/questions')
      .send({
        announcementId: SAMPLE_ANNOUNCEMENT._id,
        topic: 'SQL',
        difficulty: 'MEDIUM',
        questionType: 'TECHNICAL',
        count: 1,
      });

    expect(res.status).toBe(200);
    expect(res.body.data.questions).toHaveLength(1);
    expect(res.body.data.questions[0].topic).toBe('SQL');
  });

  it('11. POST /api/preparation/questions returns 400 for invalid questionType', async () => {
    const res = await request(app)
      .post('/api/preparation/questions')
      .send({
        announcementId: SAMPLE_ANNOUNCEMENT._id,
        topic: 'SQL',
        questionType: 'INVALID_TYPE',
      });

    expect(res.status).toBe(400);
  });
});
