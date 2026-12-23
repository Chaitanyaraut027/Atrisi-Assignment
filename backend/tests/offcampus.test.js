import fs from 'node:fs/promises';
import path from 'node:path';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockGenerateContent = vi.fn();
const mockEmbedContent = vi.fn();
const mockPdfParse = vi.fn();
const mockRecognize = vi.fn();
const mockFindById = vi.fn();
const mockFind = vi.fn();
const mockCount = vi.fn();

vi.mock('@google/genai', () => ({
  GoogleGenAI: vi.fn().mockImplementation(() => ({
    models: {
      generateContent: mockGenerateContent,
      embedContent: mockEmbedContent,
    },
  })),
}));

vi.mock('pdf-parse/lib/pdf-parse.js', () => ({
  default: mockPdfParse,
}));

vi.mock('tesseract.js', () => ({
  createWorker: vi.fn().mockImplementation(async () => ({
    recognize: mockRecognize,
    terminate: vi.fn().mockResolvedValue(undefined),
  })),
}));

vi.mock('../src/models/OffCampusOpportunity.js', () => ({
  OffCampusOpportunity: {
    findById: mockFindById,
    find: mockFind,
    countDocuments: mockCount,
    create: vi.fn(),
  },
}));

const { env } = await import('../src/config/env.js');
const { createApp } = await import('../src/app.js');
const { evaluateJobCompatibility } = await import(
  '../src/modules/offcampus/job-compatibility.service.js'
);
const { clearEmbeddingCache } = await import(
  '../src/modules/eligibility/skill-matching.service.js'
);

const app = createApp();
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
const VALID_PDF_BUFFER = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n');

const VALID_JD_JSON = {
  companyName: 'CloudScale Inc',
  jobTitle: 'Backend Engineer',
  location: 'Remote',
  employmentType: 'full-time',
  experienceRequirement: '0-2 years',
  educationRequirement: 'B.Tech in CS/IT',
  eligibilityCriteria: {
    minCGPA: 7.0,
    allowedBranches: ['CS', 'IT'],
    backlogsAllowed: false,
  },
  requiredSkills: ['Node.js', 'PostgreSQL', 'Docker'],
  preferredSkills: ['AWS'],
  responsibilities: ['Design REST APIs'],
  softSkills: ['Communication'],
  applicationDeadline: '2026-12-30',
  applicationInstructions: 'Apply via careers portal.',
  missingInformation: [],
};

const STORED_OPPORTUNITY = {
  _id: '507f1f77bcf86cd799439022',
  ...VALID_JD_JSON,
};

const VALID_RESUME_JSON = {
  existingRelevantSkills: ['Node.js'],
  missingKeywords: ['PostgreSQL', 'Docker'],
  relevantProjectsOrExperience: ['Built REST APIs using Express and MongoDB'],
  suggestedImprovements: ['Highlight database design experience'],
  disclaimer: 'Suggestions are based solely on comparing your provided resume with the job description.',
};

function mockChain(result) {
  return {
    sort: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(result),
  };
}

describe('Feature 5: Job Description Analysis & Upload', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    env.GEMINI_API_KEY = 'test-key';
    mockGenerateContent.mockResolvedValue({ text: JSON.stringify(VALID_JD_JSON) });
  });

  afterEach(async () => {
    const files = await fs.readdir(UPLOAD_DIR).catch(() => []);
    await Promise.all(files.map((f) => fs.unlink(path.join(UPLOAD_DIR, f)).catch(() => {})));
  });

  it('1. POST /api/offcampus/analyze-text extracts JD fields (200)', async () => {
    const res = await request(app)
      .post('/api/offcampus/analyze-text')
      .send({ jobDescription: 'CloudScale Inc is hiring a Backend Engineer with Node.js and PostgreSQL.' });

    expect(res.status).toBe(200);
    expect(res.body.data.opportunity.companyName).toBe('CloudScale Inc');
    expect(res.body.data.opportunity.requiredSkills).toContain('PostgreSQL');
  });

  it('2. POST /api/offcampus/analyze-text rejects empty description (400)', async () => {
    const res = await request(app)
      .post('/api/offcampus/analyze-text')
      .send({ jobDescription: '' });

    expect(res.status).toBe(400);
  });

  it('3. POST /api/offcampus/analyze-upload processes PDF and cleans up temp file (200)', async () => {
    mockPdfParse.mockResolvedValue({
      text: 'CloudScale Inc Backend Engineer. Required: Node.js, PostgreSQL, Docker.',
    });

    const res = await request(app)
      .post('/api/offcampus/analyze-upload')
      .attach('file', VALID_PDF_BUFFER, { filename: 'jd.pdf', contentType: 'application/pdf' });

    expect(res.status).toBe(200);
    expect(res.body.data.sourceType).toBe('pdf');
    const remaining = await fs.readdir(UPLOAD_DIR).catch(() => []);
    expect(remaining).toHaveLength(0);
  });

  it('4. POST /api/offcampus/analyze-upload rejects unsupported file type (415)', async () => {
    const res = await request(app)
      .post('/api/offcampus/analyze-upload')
      .attach('file', Buffer.from('text'), { filename: 'jd.txt', contentType: 'text/plain' });

    expect(res.status).toBe(415);
  });
});

describe('Feature 5: Compatibility Scoring & Recommendations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearEmbeddingCache();
    env.GEMINI_API_KEY = 'test-key';
    mockFindById.mockReturnValue({ lean: vi.fn().mockResolvedValue(STORED_OPPORTUNITY) });
    mockEmbedContent.mockResolvedValue({ embeddings: [{ values: [1, 0, 0] }] });
  });

  it('5. Deterministic compatibility scoring returns HIGH_MATCH for strong eligible fit', () => {
    const result = evaluateJobCompatibility(
      STORED_OPPORTUNITY,
      { branch: 'CS', tenthPercentage: 85, twelfthPercentage: 85, cgpa: 8.5, activeBacklogs: 0, experienceYears: 1, skills: ['Node.js', 'PostgreSQL', 'Docker', 'AWS'] },
      {
        strongMatches: [
          { requiredSkill: 'Node.js', category: 'required' },
          { requiredSkill: 'PostgreSQL', category: 'required' },
          { requiredSkill: 'Docker', category: 'required' },
          { requiredSkill: 'AWS', category: 'preferred' },
        ],
      }
    );

    expect(result.status).toBe('HIGH_MATCH');
    expect(result.compatibilityScore).toBe(90);
  });

  it('6. Mandatory eligibility failure cannot be overridden by high skill match', () => {
    const result = evaluateJobCompatibility(
      STORED_OPPORTUNITY,
      { branch: 'MECH', cgpa: 5.0, activeBacklogs: 2, skills: ['Node.js', 'PostgreSQL', 'Docker'] },
      {
        strongMatches: [
          { requiredSkill: 'Node.js', category: 'required' },
          { requiredSkill: 'PostgreSQL', category: 'required' },
          { requiredSkill: 'Docker', category: 'required' },
        ],
      }
    );

    expect(result.status).toBe('NOT_ELIGIBLE');
  });

  it('7. POST /api/offcampus/:id/match returns compatibility and skillAnalysis (200)', async () => {
    const res = await request(app)
      .post(`/api/offcampus/${STORED_OPPORTUNITY._id}/match`)
      .send({
        studentProfile: {
          branch: 'CS',
          cgpa: 8.5,
          activeBacklogs: 0,
          skills: ['Node.js'],
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.data.compatibility).toBeDefined();
    expect(res.body.data.skillAnalysis).toBeDefined();
  });

  it('8. POST /api/offcampus/:id/recommendations degrades gracefully on Gemini failure (200)', async () => {
    mockGenerateContent.mockRejectedValue(new Error('Gemini down'));

    const res = await request(app)
      .post(`/api/offcampus/${STORED_OPPORTUNITY._id}/recommendations`)
      .send({ studentProfile: { skills: ['Node.js'] }, preparationDurationDays: 10 });

    expect(res.status).toBe(200);
    expect(res.body.data.recommendations.length).toBeGreaterThan(0);
  });
});

describe('Feature 5: Resume Analysis, Guidance & Retrieval', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    env.GEMINI_API_KEY = 'test-key';
    mockFindById.mockReturnValue({ lean: vi.fn().mockResolvedValue(STORED_OPPORTUNITY) });
    mockFind.mockReturnValue(mockChain([STORED_OPPORTUNITY]));
    mockCount.mockResolvedValue(1);
  });

  it('9. POST /api/offcampus/:id/resume-analysis returns structured suggestions (200)', async () => {
    mockGenerateContent.mockResolvedValue({ text: JSON.stringify(VALID_RESUME_JSON) });

    const res = await request(app)
      .post(`/api/offcampus/${STORED_OPPORTUNITY._id}/resume-analysis`)
      .send({ resumeText: 'Experienced in Node.js and Express.js backend development.' });

    expect(res.status).toBe(200);
    expect(res.body.data.existingRelevantSkills).toContain('Node.js');
    expect(res.body.data.disclaimer).toBeTruthy();
  });

  it('10. POST /api/offcampus/:id/application-guidance returns checklist (200)', async () => {
    mockGenerateContent.mockRejectedValue(new Error('Gemini down'));

    const res = await request(app).post(
      `/api/offcampus/${STORED_OPPORTUNITY._id}/application-guidance`
    );

    expect(res.status).toBe(200);
    expect(res.body.data.guidanceMethod).toBe('deterministic-fallback');
    expect(res.body.data.applicationChecklist.length).toBeGreaterThan(0);
  });

  it('11. GET /api/offcampus/:id returns 404 when not found', async () => {
    mockFindById.mockReturnValue({ lean: vi.fn().mockResolvedValue(null) });

    const res = await request(app).get('/api/offcampus/507f1f77bcf86cd799439099');
    expect(res.status).toBe(404);
  });

  it('12. GET /api/offcampus lists opportunities with pagination (200)', async () => {
    const res = await request(app)
      .get('/api/offcampus')
      .query({ company: 'CloudScale', page: 1, limit: 5 });

    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.pagination.total).toBe(1);
  });
});
