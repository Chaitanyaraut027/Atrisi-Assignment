import fs from 'node:fs/promises';
import path from 'node:path';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockGenerateContent = vi.fn();
const mockRecognize = vi.fn();
const mockTerminate = vi.fn().mockResolvedValue(undefined);
const mockPdfParse = vi.fn();

vi.mock('@google/genai', () => ({
  GoogleGenAI: vi.fn().mockImplementation(() => ({
    models: {
      generateContent: mockGenerateContent,
    },
  })),
}));

vi.mock('tesseract.js', () => ({
  createWorker: vi.fn().mockImplementation(async () => ({
    recognize: mockRecognize,
    terminate: mockTerminate,
  })),
}));

vi.mock('pdf-parse/lib/pdf-parse.js', () => ({
  default: mockPdfParse,
}));

const { env } = await import('../src/config/env.js');
const { createApp } = await import('../src/app.js');

const app = createApp();
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

const VALID_EXTRACTED_JSON = {
  companyName: 'Acme Corp',
  jobRole: 'Software Development Engineer',
  jobDescription: 'Build scalable backend services.',
  jobType: 'campus',
  location: 'Bengaluru',
  eligibility: {
    minTenthPercentage: 75,
    minTwelfthPercentage: 75,
    minCGPA: 7.5,
    allowedBranches: ['CSE', 'IT'],
    backlogsAllowed: false,
    otherRequirements: [],
  },
  applicationDeadline: '2026-04-15',
  recruitmentRounds: [
    {
      roundNumber: 1,
      roundName: 'Online Assessment',
      description: 'DSA and aptitude',
      topics: ['Arrays', 'Graphs'],
    },
  ],
  requiredSkills: ['Node.js', 'SQL'],
  additionalInformation: [],
  missingInformation: [],
};

const VALID_PDF_BUFFER = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n');
const VALID_PNG_BUFFER = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00,
]);

async function getUploadFiles() {
  try {
    return await fs.readdir(UPLOAD_DIR);
  } catch {
    return [];
  }
}

describe('POST /api/announcements/analyze', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    env.GEMINI_API_KEY = 'test-valid-gemini-key';
    mockGenerateContent.mockResolvedValue({
      text: JSON.stringify(VALID_EXTRACTED_JSON),
    });
    const files = await getUploadFiles();
    await Promise.all(
      files.map((f) => fs.unlink(path.join(UPLOAD_DIR, f)).catch(() => {}))
    );
  });

  afterEach(async () => {
    const files = await getUploadFiles();
    await Promise.all(
      files.map((f) => fs.unlink(path.join(UPLOAD_DIR, f)).catch(() => {}))
    );
  });

  it('1. Successful pasted-text analysis', async () => {
    const res = await request(app)
      .post('/api/announcements/analyze')
      .send({
        text: 'Acme Corp is hiring SDEs. Min CGPA 7.5, CSE/IT only, deadline 2026-04-15.',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.sourceType).toBe('text');
    expect(res.body.data.extractionMethod).toBe('direct-text');
    expect(res.body.data.announcement.companyName).toBe('Acme Corp');
  });

  it('2. Successful PDF text extraction', async () => {
    mockPdfParse.mockResolvedValue({
      text: 'Acme Corp Campus Drive for Software Development Engineer. Minimum CGPA 7.5 required.',
    });

    const res = await request(app)
      .post('/api/announcements/analyze')
      .attach('file', VALID_PDF_BUFFER, {
        filename: 'notice.pdf',
        contentType: 'application/pdf',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.sourceType).toBe('pdf');
    expect(res.body.data.extractionMethod).toBe('pdf-text-extraction');
    expect(res.body.data.announcement.jobRole).toBe('Software Development Engineer');
  });

  it('3. Successful image OCR using mocked OCR output', async () => {
    mockRecognize.mockResolvedValue({
      data: { text: 'Acme Corp hiring SDE. Min CGPA 7.5. Apply before April 15.' },
    });

    const res = await request(app)
      .post('/api/announcements/analyze')
      .attach('file', VALID_PNG_BUFFER, {
        filename: 'notice.png',
        contentType: 'image/png',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.sourceType).toBe('image');
    expect(res.body.data.extractionMethod).toBe('image-ocr');
  });

  it('4. Scanned PDF fallback to Gemini multimodal', async () => {
    mockPdfParse.mockResolvedValue({ text: '   ' });

    const res = await request(app)
      .post('/api/announcements/analyze')
      .attach('file', VALID_PDF_BUFFER, {
        filename: 'scanned.pdf',
        contentType: 'application/pdf',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.sourceType).toBe('pdf');
    expect(res.body.data.extractionMethod).toBe('gemini-multimodal-pdf');
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
  });

  it('5. Invalid file extension returns 415', async () => {
    const res = await request(app)
      .post('/api/announcements/analyze')
      .attach('file', Buffer.from('hello world'), {
        filename: 'notice.txt',
        contentType: 'text/plain',
      });

    expect(res.status).toBe(415);
    expect(res.body.success).toBe(false);
  });

  it('6. Invalid file signature (spoofed PDF) returns 415', async () => {
    const res = await request(app)
      .post('/api/announcements/analyze')
      .attach('file', Buffer.from('NOT_A_REAL_PDF_CONTENT'), {
        filename: 'fake.pdf',
        contentType: 'application/pdf',
      });

    expect(res.status).toBe(415);
    expect(res.body.success).toBe(false);
  });

  it('7. File exceeding size limit returns 413', async () => {
    const oversized = Buffer.alloc(11 * 1024 * 1024, 0x25);

    const res = await request(app)
      .post('/api/announcements/analyze')
      .attach('file', oversized, {
        filename: 'large.pdf',
        contentType: 'application/pdf',
      });

    expect(res.status).toBe(413);
    expect(res.body.success).toBe(false);
  });

  it('8. Empty pasted text returns 400', async () => {
    const res = await request(app)
      .post('/api/announcements/analyze')
      .send({ text: '   ' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('9. Corrupted or unreadable PDF returns 422', async () => {
    mockPdfParse.mockRejectedValue(new Error('Invalid PDF structure'));

    const res = await request(app)
      .post('/api/announcements/analyze')
      .attach('file', VALID_PDF_BUFFER, {
        filename: 'corrupt.pdf',
        contentType: 'application/pdf',
      });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
  });

  it('10. Unreadable image (empty OCR output) returns 422', async () => {
    mockRecognize.mockResolvedValue({ data: { text: '   ' } });

    const res = await request(app)
      .post('/api/announcements/analyze')
      .attach('file', VALID_PNG_BUFFER, {
        filename: 'blank.png',
        contentType: 'image/png',
      });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
  });

  it('11. Gemini API failure returns 502', async () => {
    mockGenerateContent.mockRejectedValue(new Error('503 Service Unavailable'));

    const res = await request(app)
      .post('/api/announcements/analyze')
      .send({
        text: 'Acme Corp is hiring SDEs. Min CGPA 7.5, CSE/IT only, deadline 2026-04-15.',
      });

    expect(res.status).toBe(502);
    expect(res.body.success).toBe(false);
  });

  it('12. Gemini malformed JSON response returns 422', async () => {
    mockGenerateContent.mockResolvedValue({ text: '{ invalid json' });

    const res = await request(app)
      .post('/api/announcements/analyze')
      .send({
        text: 'Acme Corp is hiring SDEs. Min CGPA 7.5, CSE/IT only, deadline 2026-04-15.',
      });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
  });

  it('13. Zod validation failure (e.g., CGPA > 10) returns 422', async () => {
    mockGenerateContent.mockResolvedValue({
      text: JSON.stringify({
        ...VALID_EXTRACTED_JSON,
        eligibility: {
          ...VALID_EXTRACTED_JSON.eligibility,
          minCGPA: 15,
        },
      }),
    });

    const res = await request(app)
      .post('/api/announcements/analyze')
      .send({
        text: 'Acme Corp is hiring SDEs. Min CGPA 15, CSE/IT only, deadline 2026-04-15.',
      });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
  });

  it('14. Missing Gemini API key returns 500', async () => {
    env.GEMINI_API_KEY = '';

    const res = await request(app)
      .post('/api/announcements/analyze')
      .send({
        text: 'Acme Corp is hiring SDEs. Min CGPA 7.5, CSE/IT only, deadline 2026-04-15.',
      });

    expect(res.status).toBe(500);
    expect(res.body.message).toMatch(/Gemini API key/i);
  });

  it('15. Temporary file cleanup after successful processing', async () => {
    mockPdfParse.mockResolvedValue({
      text: 'Acme Corp Campus Drive for Software Development Engineer. Minimum CGPA 7.5 required.',
    });

    const res = await request(app)
      .post('/api/announcements/analyze')
      .attach('file', VALID_PDF_BUFFER, {
        filename: 'cleanup-ok.pdf',
        contentType: 'application/pdf',
      });

    expect(res.status).toBe(200);
    const remaining = await getUploadFiles();
    expect(remaining).toHaveLength(0);
  });

  it('16. Temporary file cleanup after failed processing', async () => {
    mockPdfParse.mockRejectedValue(new Error('Corrupt PDF'));

    const res = await request(app)
      .post('/api/announcements/analyze')
      .attach('file', VALID_PDF_BUFFER, {
        filename: 'cleanup-fail.pdf',
        contentType: 'application/pdf',
      });

    expect(res.status).toBe(422);
    const remaining = await getUploadFiles();
    expect(remaining).toHaveLength(0);
  });

  it('17. Multiple input sources submitted together returns 400', async () => {
    const res = await request(app)
      .post('/api/announcements/analyze')
      .field('text', 'Some pasted announcement text here.')
      .attach('file', VALID_PDF_BUFFER, {
        filename: 'both.pdf',
        contentType: 'application/pdf',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    const remaining = await getUploadFiles();
    expect(remaining).toHaveLength(0);
  });
});
