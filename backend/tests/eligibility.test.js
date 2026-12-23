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
const { evaluateEligibility } = await import(
  '../src/modules/eligibility/eligibility.service.js'
);
const {
  cosineSimilarity,
  matchSkills,
  clearEmbeddingCache,
} = await import('../src/modules/eligibility/skill-matching.service.js');

const app = createApp();

const SAMPLE_ANNOUNCEMENT = {
  _id: '507f1f77bcf86cd799439011',
  companyName: 'Acme Corp',
  jobRole: 'Software Engineer',
  eligibility: {
    minTenthPercentage: 60,
    minTwelfthPercentage: 65,
    minCGPA: 7.0,
    allowedBranches: ['CS', 'IT', 'ENTC'],
    backlogsAllowed: false,
  },
  requiredSkills: ['JavaScript', 'React.js', 'SQL'],
};

const VALID_STUDENT = {
  fullName: 'Aarav Sharma',
  branch: 'CS',
  tenthPercentage: 87.4,
  twelfthPercentage: 76.17,
  cgpa: 8.7,
  cgpaScale: 10,
  activeBacklogs: 0,
  totalBacklogs: 0,
  skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
  graduationYear: 2027,
};

describe('Feature 2: Deterministic Eligibility Engine', () => {
  it('1. All academic requirements passed -> ELIGIBLE', () => {
    const result = evaluateEligibility(SAMPLE_ANNOUNCEMENT.eligibility, VALID_STUDENT);
    expect(result.status).toBe('ELIGIBLE');
    expect(result.passedCount).toBe(5);
    expect(result.failedCount).toBe(0);
    expect(result.unknownCount).toBe(0);
  });

  it('2. 10th percentage below cutoff -> NOT_ELIGIBLE', () => {
    const result = evaluateEligibility(SAMPLE_ANNOUNCEMENT.eligibility, {
      ...VALID_STUDENT,
      tenthPercentage: 55,
    });
    expect(result.status).toBe('NOT_ELIGIBLE');
    expect(result.failedCount).toBe(1);
  });

  it('3. 12th percentage below cutoff -> NOT_ELIGIBLE', () => {
    const result = evaluateEligibility(SAMPLE_ANNOUNCEMENT.eligibility, {
      ...VALID_STUDENT,
      twelfthPercentage: 60,
    });
    expect(result.status).toBe('NOT_ELIGIBLE');
    expect(result.failedCount).toBe(1);
  });

  it('4. CGPA below cutoff -> NOT_ELIGIBLE', () => {
    const result = evaluateEligibility(SAMPLE_ANNOUNCEMENT.eligibility, {
      ...VALID_STUDENT,
      cgpa: 6.5,
    });
    expect(result.status).toBe('NOT_ELIGIBLE');
    expect(result.failedCount).toBe(1);
  });

  it('5. Branch not allowed (e.g. CSBS vs CS/IT/ENTC) -> NOT_ELIGIBLE', () => {
    const result = evaluateEligibility(SAMPLE_ANNOUNCEMENT.eligibility, {
      ...VALID_STUDENT,
      branch: 'CSBS',
    });
    expect(result.status).toBe('NOT_ELIGIBLE');
    expect(result.failedCount).toBe(1);
  });

  it('6. Active backlogs not allowed -> NOT_ELIGIBLE', () => {
    const result = evaluateEligibility(SAMPLE_ANNOUNCEMENT.eligibility, {
      ...VALID_STUDENT,
      activeBacklogs: 1,
    });
    expect(result.status).toBe('NOT_ELIGIBLE');
    expect(result.failedCount).toBe(1);
  });

  it('7. Missing academic information -> NEEDS_MORE_INFORMATION', () => {
    const result = evaluateEligibility(SAMPLE_ANNOUNCEMENT.eligibility, {
      ...VALID_STUDENT,
      cgpa: null,
    });
    expect(result.status).toBe('NEEDS_MORE_INFORMATION');
    expect(result.unknownCount).toBe(1);
  });

  it('8. Missing eligibility criteria in announcement -> NEEDS_MORE_INFORMATION', () => {
    const result = evaluateEligibility(
      { ...SAMPLE_ANNOUNCEMENT.eligibility, minCGPA: null },
      VALID_STUDENT
    );
    expect(result.status).toBe('NEEDS_MORE_INFORMATION');
    expect(result.unknownCount).toBe(1);
  });

  it('9. Multiple failed conditions -> NOT_ELIGIBLE with accurate failedCount', () => {
    const result = evaluateEligibility(SAMPLE_ANNOUNCEMENT.eligibility, {
      ...VALID_STUDENT,
      tenthPercentage: 50,
      cgpa: 6.0,
      activeBacklogs: 2,
    });
    expect(result.status).toBe('NOT_ELIGIBLE');
    expect(result.failedCount).toBe(3);
  });

  it('10. Unknown criteria combined with failed criterion -> NOT_ELIGIBLE', () => {
    const result = evaluateEligibility(SAMPLE_ANNOUNCEMENT.eligibility, {
      ...VALID_STUDENT,
      tenthPercentage: null,
      cgpa: 5.5,
    });
    expect(result.status).toBe('NOT_ELIGIBLE');
    expect(result.failedCount).toBe(1);
    expect(result.unknownCount).toBe(1);
  });
});

describe('Feature 2: Cosine Similarity & Semantic Skill Matching', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearEmbeddingCache();
    env.GEMINI_API_KEY = 'test-valid-key';
  });

  it('11. Exact skill matches via embeddings', async () => {
    mockEmbedContent.mockResolvedValue({
      embeddings: [{ values: [1, 0, 0] }],
    });

    const result = await matchSkills(['JavaScript'], ['JavaScript']);
    expect(result.matchingMethod).toBe('semantic-embeddings');
    expect(result.matchingSkills).toHaveLength(1);
    expect(result.missingSkills).toHaveLength(0);
  });

  it('12. Semantically related skills in potentialMatches band', async () => {
    mockEmbedContent.mockImplementation(async ({ contents }) => {
      if (contents === 'Node.js') return { embeddings: [{ values: [1, 0] }] };
      if (contents === 'REST API') return { embeddings: [{ values: [0.65, 0.76] }] };
      return { embeddings: [{ values: [0, 1] }] };
    });

    const result = await matchSkills(['Node.js'], ['REST API']);
    expect(result.matchingMethod).toBe('semantic-embeddings');
    expect(result.potentialMatches).toHaveLength(1);
  });

  it('13. Missing required skills when similarity is low', async () => {
    mockEmbedContent.mockImplementation(async ({ contents }) => {
      if (contents === 'JavaScript') return { embeddings: [{ values: [1, 0] }] };
      return { embeddings: [{ values: [0, 1] }] };
    });

    const result = await matchSkills(['JavaScript'], ['SQL']);
    expect(result.missingSkills).toEqual(['SQL']);
  });

  it('14. Empty student skill list', async () => {
    const result = await matchSkills([], ['JavaScript', 'SQL']);
    expect(result.matchingMethod).toBe('no-student-skills');
    expect(result.missingSkills).toEqual(['JavaScript', 'SQL']);
  });

  it('15. Empty required skill list', async () => {
    const result = await matchSkills(['JavaScript'], []);
    expect(result.matchingMethod).toBe('none-required');
    expect(result.missingSkills).toEqual([]);
  });

  it('16. Embedding API failure triggers normalized-exact-fallback', async () => {
    mockEmbedContent.mockRejectedValue(new Error('Embedding service down'));

    const result = await matchSkills(['JavaScript', 'MongoDB'], ['javascript', 'SQL']);
    expect(result.matchingMethod).toBe('normalized-exact-fallback');
    expect(result.matchingSkills).toHaveLength(1);
    expect(result.missingSkills).toEqual(['SQL']);
  });

  it('17. Invalid embedding dimensions triggers normalized-exact-fallback', async () => {
    mockEmbedContent.mockResolvedValue({ embeddings: [{ values: [] }] });

    const result = await matchSkills(['JavaScript'], ['JavaScript']);
    expect(result.matchingMethod).toBe('normalized-exact-fallback');
  });

  it('18. Cosine similarity edge cases (zero vectors, mismatched lengths)', () => {
    expect(cosineSimilarity([0, 0], [1, 0])).toBe(0);
    expect(cosineSimilarity([1, 2], [1])).toBe(0);
    expect(cosineSimilarity([1, 0], [1, 0])).toBeCloseTo(1);
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0);
  });
});

describe('Feature 2: POST /api/eligibility/check Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearEmbeddingCache();
    env.GEMINI_API_KEY = 'test-valid-key';
    mockFindById.mockReturnValue({
      lean: vi.fn().mockResolvedValue(SAMPLE_ANNOUNCEMENT),
    });
    mockEmbedContent.mockResolvedValue({
      embeddings: [{ values: [1, 0, 0] }],
    });
    mockGenerateContent.mockResolvedValue({
      text: 'You are eligible for Acme Corp based on your academic profile.',
    });
  });

  it('19. Valid announcement ID returns 200 with structured eligibility & skillAnalysis', async () => {
    const res = await request(app)
      .post('/api/eligibility/check')
      .send({
        announcementId: SAMPLE_ANNOUNCEMENT._id,
        studentProfile: VALID_STUDENT,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.eligibility.status).toBe('ELIGIBLE');
    expect(res.body.data.skillAnalysis).toBeDefined();
    expect(res.body.data.explanation).toContain('eligible');
  });

  it('20. Invalid announcement ID format returns 400', async () => {
    const res = await request(app)
      .post('/api/eligibility/check')
      .send({
        announcementId: 'not-a-valid-id',
        studentProfile: VALID_STUDENT,
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('21. Announcement not found returns 404', async () => {
    mockFindById.mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    });

    const res = await request(app)
      .post('/api/eligibility/check')
      .send({
        announcementId: '507f1f77bcf86cd799439099',
        studentProfile: VALID_STUDENT,
      });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('22. Invalid request body (negative backlogs) returns 400', async () => {
    const res = await request(app)
      .post('/api/eligibility/check')
      .send({
        announcementId: SAMPLE_ANNOUNCEMENT._id,
        studentProfile: { ...VALID_STUDENT, activeBacklogs: -1 },
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('23. Missing student profile fields returns 200 with NEEDS_MORE_INFORMATION', async () => {
    const res = await request(app)
      .post('/api/eligibility/check')
      .send({
        announcementId: SAMPLE_ANNOUNCEMENT._id,
        studentProfile: { branch: 'CS', skills: ['JavaScript'] },
      });

    expect(res.status).toBe(200);
    expect(res.body.data.eligibility.status).toBe('NEEDS_MORE_INFORMATION');
  });

  it('24. Gemini explanation failure still returns 200 with fallback explanation', async () => {
    mockGenerateContent.mockRejectedValue(new Error('Gemini quota exceeded'));

    const res = await request(app)
      .post('/api/eligibility/check')
      .send({
        announcementId: SAMPLE_ANNOUNCEMENT._id,
        studentProfile: VALID_STUDENT,
      });

    expect(res.status).toBe(200);
    expect(res.body.data.eligibility.status).toBe('ELIGIBLE');
    expect(res.body.data.explanation).toBeTruthy();
  });

  it('25. No API key configured uses fallback for both skill matching and explanation', async () => {
    env.GEMINI_API_KEY = '';

    const res = await request(app)
      .post('/api/eligibility/check')
      .send({
        announcementId: SAMPLE_ANNOUNCEMENT._id,
        studentProfile: VALID_STUDENT,
      });

    expect(res.status).toBe(200);
    expect(res.body.data.skillAnalysis.matchingMethod).toBe('normalized-exact-fallback');
    expect(res.body.data.explanation).toBeTruthy();
  });

  it('26. AI explanation cannot override deterministic NOT_ELIGIBLE status', async () => {
    mockGenerateContent.mockResolvedValue({
      text: 'You are completely eligible!',
    });

    const res = await request(app)
      .post('/api/eligibility/check')
      .send({
        announcementId: SAMPLE_ANNOUNCEMENT._id,
        studentProfile: { ...VALID_STUDENT, cgpa: 5.0 },
      });

    expect(res.status).toBe(200);
    expect(res.body.data.eligibility.status).toBe('NOT_ELIGIBLE');
  });
});
