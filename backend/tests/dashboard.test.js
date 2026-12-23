import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockGenerateContent = vi.fn();
const mockEmbedContent = vi.fn();
const mockAnnFind = vi.fn();
const mockAnnFindById = vi.fn();
const mockAnnCount = vi.fn();
const mockPrepFind = vi.fn();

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
    find: mockAnnFind,
    findById: mockAnnFindById,
    countDocuments: mockAnnCount,
    findByIdAndUpdate: vi.fn(),
  },
}));

vi.mock('../src/models/PreparationPlan.js', () => ({
  PreparationPlan: {
    find: mockPrepFind,
  },
}));

const { env } = await import('../src/config/env.js');
const { createApp } = await import('../src/app.js');
const { clearInsightsCache } = await import(
  '../src/modules/dashboard/dashboard-insights.service.js'
);
const { clearSearchCache } = await import(
  '../src/modules/dashboard/semantic-search.service.js'
);
const {
  categorizeAnnouncement,
  computeAnnouncementContentHash,
} = await import(
  '../src/modules/dashboard/announcement-categorization.service.js'
);

const app = createApp();

const SAMPLE_ANNOUNCEMENTS = [
  {
    _id: '507f1f77bcf86cd799439011',
    companyName: 'Acme Corp',
    jobRole: 'React Developer',
    jobDescription: 'Build frontend apps with React and TypeScript.',
    jobType: 'campus',
    eligibility: {
      minTenthPercentage: 60,
      minTwelfthPercentage: 60,
      minCGPA: 7.0,
      allowedBranches: ['CS', 'IT'],
      backlogsAllowed: false,
    },
    applicationDeadline: '2027-01-15',
    requiredSkills: ['React', 'JavaScript'],
    embedding: [1, 0, 0],
    createdAt: '2026-12-20T10:00:00Z',
  },
  {
    _id: '507f1f77bcf86cd799439012',
    companyName: 'Beta Systems',
    jobRole: 'Backend Engineer',
    jobDescription: 'Java and Spring Boot microservices.',
    jobType: 'offCampus',
    eligibility: {
      minTenthPercentage: 70,
      minTwelfthPercentage: 70,
      minCGPA: 8.5,
      allowedBranches: ['CS'],
      backlogsAllowed: false,
    },
    applicationDeadline: '2025-01-01',
    requiredSkills: ['Java', 'SQL'],
    embedding: [0, 1, 0],
    createdAt: '2026-12-19T10:00:00Z',
  },
];

function mockChain(result) {
  return {
    select: vi.fn().mockReturnThis(),
    sort: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(result),
  };
}

describe('Feature 4: Dashboard Overview & Listing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearInsightsCache();
    clearSearchCache();
    env.GEMINI_API_KEY = 'test-key';
    mockAnnFind.mockReturnValue(mockChain(SAMPLE_ANNOUNCEMENTS));
    mockPrepFind.mockReturnValue(mockChain([]));
    mockAnnCount.mockResolvedValue(SAMPLE_ANNOUNCEMENTS.length);
    mockGenerateContent.mockResolvedValue({
      text: 'Dashboard summary: 2 total announcements.',
    });
  });

  it('1. GET /api/dashboard/overview returns statistics and insights', async () => {
    const res = await request(app).get('/api/dashboard/overview');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.statistics.totalAnnouncements).toBe(2);
    expect(res.body.data.statistics.personalizedEligibilityEvaluated).toBe(false);
    expect(res.body.data.insights.summary).toBeTruthy();
  });

  it('2. GET /api/dashboard/overview handles empty database', async () => {
    mockAnnFind.mockReturnValue(mockChain([]));
    const res = await request(app).get('/api/dashboard/overview');
    expect(res.status).toBe(200);
    expect(res.body.data.statistics.totalAnnouncements).toBe(0);
  });

  it('3. GET /api/dashboard/announcements supports pagination and filtering', async () => {
    const res = await request(app)
      .get('/api/dashboard/announcements')
      .query({ company: 'Acme', page: 1, limit: 5, sortBy: 'companyName' });

    expect(res.status).toBe(200);
    expect(res.body.data.pagination.page).toBe(1);
    expect(res.body.data.pagination.limit).toBe(5);
  });

  it('4. GET /api/dashboard/announcements rejects invalid query params (400)', async () => {
    const res = await request(app)
      .get('/api/dashboard/announcements')
      .query({ page: -1, minCGPA: 15 });

    expect(res.status).toBe(400);
  });
});

describe('Feature 4: Semantic Search & Categorization', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearSearchCache();
    env.GEMINI_API_KEY = 'test-key';
    mockAnnFind.mockReturnValue(mockChain(SAMPLE_ANNOUNCEMENTS));
  });

  it('5. POST /api/dashboard/search returns ranked semantic results', async () => {
    mockEmbedContent.mockResolvedValue({ embeddings: [{ values: [1, 0, 0] }] });

    const res = await request(app)
      .post('/api/dashboard/search')
      .send({ query: 'Companies hiring React developers', limit: 10 });

    expect(res.status).toBe(200);
    expect(res.body.data.matchingMethod).toBe('semantic-embeddings');
    expect(res.body.data.results).toHaveLength(1);
    expect(res.body.data.results[0].announcement.companyName).toBe('Acme Corp');
  });

  it('6. POST /api/dashboard/search falls back to keyword-fallback on embedding failure', async () => {
    mockEmbedContent.mockRejectedValue(new Error('Embedding API down'));

    const res = await request(app)
      .post('/api/dashboard/search')
      .send({ query: 'React developers' });

    expect(res.status).toBe(200);
    expect(res.body.data.matchingMethod).toBe('keyword-fallback');
    expect(res.body.data.results.length).toBeGreaterThan(0);
  });

  it('7. POST /api/dashboard/search rejects empty query (400)', async () => {
    const res = await request(app)
      .post('/api/dashboard/search')
      .send({ query: '' });

    expect(res.status).toBe(400);
  });

  it('8. Categorization reuses cached result when contentHash is unchanged', async () => {
    const hash = computeAnnouncementContentHash(SAMPLE_ANNOUNCEMENTS[0]);
    const cachedAnn = {
      ...SAMPLE_ANNOUNCEMENTS[0],
      categorization: {
        category: 'Frontend Development',
        employmentType: 'Full-Time',
        contentHash: hash,
      },
    };

    const res = await categorizeAnnouncement(cachedAnn);
    expect(res.categorizationMethod).toBe('cached');
    expect(res.category).toBe('Frontend Development');
    expect(mockGenerateContent).not.toHaveBeenCalled();
  });

  it('9. POST /api/dashboard/categorize/:id returns 404 when not found', async () => {
    mockAnnFindById.mockReturnValue({ lean: vi.fn().mockResolvedValue(null) });

    const res = await request(app).post(
      '/api/dashboard/categorize/507f1f77bcf86cd799439099'
    );
    expect(res.status).toBe(404);
  });
});

describe('Feature 4: Personalized Recommendations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    env.GEMINI_API_KEY = 'test-key';
    mockAnnFind.mockReturnValue(mockChain(SAMPLE_ANNOUNCEMENTS));
    mockEmbedContent.mockResolvedValue({ embeddings: [{ values: [1, 0, 0] }] });
  });

  it('10. POST /api/dashboard/recommendations ranks eligible above ineligible', async () => {
    const res = await request(app)
      .post('/api/dashboard/recommendations')
      .send({
        studentProfile: {
          branch: 'CS',
          tenthPercentage: 80,
          twelfthPercentage: 80,
          cgpa: 7.5,
          activeBacklogs: 0,
          skills: ['React', 'JavaScript'],
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.data.personalized).toBe(true);
    expect(res.body.data.recommendations[0].eligibilityStatus).toBe('ELIGIBLE');
    expect(res.body.data.recommendations[1].eligibilityStatus).toBe('NOT_ELIGIBLE');
    expect(res.body.data.recommendations[1].eligibilityWarning).toBe(true);
  });

  it('11. POST /api/dashboard/recommendations without profile returns general opportunities', async () => {
    const res = await request(app)
      .post('/api/dashboard/recommendations')
      .send({});

    expect(res.status).toBe(200);
    expect(res.body.data.personalized).toBe(false);
    expect(res.body.data.recommendations[0].relevanceScore).toBeNull();
  });
});
