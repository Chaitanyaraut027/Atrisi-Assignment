# PlacementAI — Feature 1: AI Placement Announcement Analyzer

An AI-powered placement announcement analyzer built with Node.js (ES Modules), Express.js, `@google/genai`, `pdf-parse`, `tesseract.js`, Multer, and Zod.

## Feature Overview

`POST /api/announcements/analyze` accepts **one** of:
- **PDF** placement announcements (digital text extraction via `pdf-parse`, with automatic Gemini multimodal fallback for scanned PDFs)
- **Images** (`JPG`, `JPEG`, `PNG`) via `tesseract.js` OCR
- **Pasted text** via JSON body

It extracts structured placement data (company, role, job type, eligibility criteria, deadline, recruitment rounds, required skills, and missing information) and validates the output with Zod.

## Installation

```bash
cd backend
npm install
```

## Environment Configuration

Copy `.env.example` to `.env` (or edit `backend/.env`) and configure:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
FRONTEND_URL=http://localhost:5173
MAX_FILE_SIZE_MB=10
```

> **Note:** `GEMINI_API_KEY` is required at runtime for AI extraction.

## Running the Server

```bash
cd backend
npm run dev
```

## API Endpoint & Request Examples

### `POST /api/announcements/analyze`

#### 1. Pasted Text (`application/json`)

```bash
curl -X POST http://localhost:5000/api/announcements/analyze \
  -H "Content-Type: application/json" \
  -d '{"text":"Acme Corp is hiring SDEs. Min CGPA 7.5, CSE/IT only, deadline 2026-04-15."}'
```

#### 2. PDF or Image Upload (`multipart/form-data`)

```bash
curl -X POST http://localhost:5000/api/announcements/analyze \
  -F "file=@/path/to/announcement.pdf"
```

### Response Structure (`200 OK`)

```json
{
  "success": true,
  "message": "Announcement analyzed successfully",
  "data": {
    "announcement": {
      "companyName": "Acme Corp",
      "jobRole": "Software Development Engineer",
      "jobDescription": "Build scalable backend services.",
      "jobType": "campus",
      "location": "Bengaluru",
      "eligibility": {
        "minTenthPercentage": 75,
        "minTwelfthPercentage": 75,
        "minCGPA": 7.5,
        "allowedBranches": ["CSE", "IT"],
        "backlogsAllowed": false,
        "otherRequirements": []
      },
      "applicationDeadline": "2026-04-15",
      "recruitmentRounds": [
        {
          "roundNumber": 1,
          "roundName": "Online Assessment",
          "description": "DSA and aptitude",
          "topics": ["Arrays", "Graphs"]
        }
      ],
      "requiredSkills": ["Node.js", "SQL"],
      "additionalInformation": [],
      "missingInformation": []
    },
    "sourceType": "pdf",
    "extractionMethod": "pdf-text-extraction"
  }
}
```

### Error Status Codes

- `400`: Invalid input (empty text, missing input, or both file and text provided)
- `413`: File exceeds `MAX_FILE_SIZE_MB` (10 MB)
- `415`: Unsupported file type or invalid file signature
- `422`: Unreadable/corrupted PDF, empty OCR output, malformed AI JSON, or Zod validation failure
- `429`: Rate limit exceeded
- `500`: Unexpected server error or missing `GEMINI_API_KEY`
- `502`: Gemini AI provider failure

## Running Tests

```bash
cd backend
npm test
```

## Known Limitations

- Authentication, user profile persistence, and AI preparation recommendations are not yet implemented (Features 1 & 2 scope only).
- Scanned PDFs rely on Gemini multimodal processing, which requires a valid `GEMINI_API_KEY`.
- Image OCR quality depends on image resolution and clarity.

---

## Feature 2: Smart Eligibility Checker

### Overview

`POST /api/eligibility/check` evaluates a student's academic profile against a stored announcement's eligibility criteria, performs semantic skill matching using Gemini embeddings + cosine similarity, and generates a concise AI explanation.

### Why Academic Eligibility Is Deterministic

Academic cutoffs (10th %, 12th %, CGPA, allowed branches, and active backlogs) are evaluated using **100% deterministic rule-based logic** in `eligibility.service.js`—never by an LLM. This guarantees:
- Reproducible, auditable `PASSED` / `FAILED` / `UNKNOWN` results per criterion.
- No hallucinated cutoffs or silent rounding.
- Clear distinction between `NOT_ELIGIBLE` (confirmed failure) and `NEEDS_MORE_INFORMATION` (missing data).

### Semantic Embedding-Based Skill Matching

`skill-matching.service.js` uses `@google/genai` (`text-embedding-004` by default) and cosine similarity to compare student skills against required skills:
- **Strong matches** (`similarity >= SKILL_SIMILARITY_THRESHOLD`, default `0.75`)
- **Potential matches** (`0.60 <= similarity < threshold`)
- **Missing skills** (`similarity < 0.60`)
- **Fallback:** If the embedding API is unavailable or `GEMINI_API_KEY` is missing, it falls back to `normalized-exact-fallback` and explicitly reports `matchingMethod`.

### Sample Request (`POST /api/eligibility/check`)

```json
{
  "announcementId": "507f1f77bcf86cd799439011",
  "studentProfile": {
    "branch": "CS",
    "tenthPercentage": 87.4,
    "twelfthPercentage": 76.17,
    "cgpa": 8.7,
    "cgpaScale": 10,
    "activeBacklogs": 0,
    "totalBacklogs": 0,
    "skills": ["JavaScript", "React", "Node.js", "MongoDB"],
    "graduationYear": 2027
  }
}
```

### Feature 2 Environment Variables

```env
GEMINI_EMBEDDING_MODEL=text-embedding-004
SKILL_SIMILARITY_THRESHOLD=0.75
CGPA_SCALE=10
```

### Limitations of Semantic Similarity

- Semantic similarity measures conceptual closeness between skill names, **not** actual proficiency or project depth.
- Fallback exact matching cannot detect synonyms (e.g., `React` vs `React.js`) when the embedding API is unavailable.

---

## Feature 3: AI-Powered Company Preparation & Personalized Recommendation Engine

### AI/ML Architecture

1. **Pretrained LLM Recruitment Analysis (`recruitment-analysis.service.js`)**: Uses Gemini (`gemini-2.5-flash`) with structured JSON + Zod validation to organize recruitment rounds and distinguish explicit vs. inferred topics (with deterministic fallback).
2. **Pretrained Semantic Embeddings (`preparation-matching.service.js`)**: Reuses Feature 2's `text-embedding-004` + cosine similarity + in-memory cache (with `normalized-exact-fallback`).
3. **Deterministic Weighted Ranking Engine (`preparation-ranking.service.js`)**: Scores topics 0–100 (`HIGH`/`MEDIUM`/`LOW`) using configurable weights:
   - 35% Skill Gap (`PREPARATION_WEIGHT_SKILL_GAP`)
   - 25% Role Relevance (`PREPARATION_WEIGHT_ROLE_RELEVANCE`)
   - 20% Round Importance (`PREPARATION_WEIGHT_ROUND_IMPORTANCE`)
   - 10% Semantic Match (`PREPARATION_WEIGHT_SEMANTIC_MATCH`)
   - 10% Deadline Urgency (`PREPARATION_WEIGHT_URGENCY`)
4. **Preparation Plan & Practice Questions (`preparation-plan.service.js`, `practice-question.service.js`)**: Generates tailored roadmaps and role-specific practice questions (`TECHNICAL`, `CODING`, `APTITUDE`, `SQL_DBMS`, `PROJECT`, `HR`).
5. **Learning Resources (`learning-resource.service.js`)**: Provides curated search queries and official platform references without inventing URLs.

### Endpoints

- `POST /api/preparation/generate` — Generate personalized preparation roadmap, ranked topics, and resources.
- `POST /api/preparation/questions` — Generate role-specific practice questions by topic, difficulty, and type.
- `GET /api/preparation/:id` — Retrieve a saved preparation plan by ID (when MongoDB is connected).

---

## Feature 4: AI-Powered Placement Intelligence Dashboard

### Architecture & Reused Services

- Reuses `Announcement` and `PreparationPlan` models (extended `Announcement` with optional `embedding` and `categorization` fields).
- Reuses `evaluateEligibility` (Feature 2) and `cosineSimilarity` / `matchSkills` (Feature 2).

### Endpoints

- `GET /api/dashboard/overview` — Consolidated statistics, upcoming/approaching deadlines, recent announcements, preparation summaries, and cached AI insights.
- `GET /api/dashboard/announcements` — MongoDB-backed filtering (`search`, `company`, `role`, `jobType`, `branch`, `minCGPA`, `deadlineFrom`, `deadlineTo`), sorting, and pagination.
- `POST /api/dashboard/search` — Natural-language semantic search using `text-embedding-004` + cosine similarity, deterministic numeric constraint extraction, and `keyword-fallback`.
- `POST /api/dashboard/recommendations` — Weighted deterministic + semantic opportunity recommendations (40% eligibility, 30% skill match, 20% role relevance, 10% deadline).
- `POST /api/dashboard/categorize/:announcementId` — Gemini structured categorization with SHA-256 `contentHash` caching.

---

## Feature 5: AI-Powered Off-Campus Opportunity Intelligence & Career Guidance

### Overview

Analyzes off-campus job descriptions (pasted text, PDF, or image), computes semantic job-skill matching, deterministic compatibility scoring, personalized skill-gap recommendations, resume improvement suggestions, and application guidance.

### Endpoints

- `POST /api/offcampus/analyze-text` — Analyze pasted job description text.
- `POST /api/offcampus/analyze-upload` — Analyze uploaded PDF/image job description (with automatic temp file cleanup).
- `POST /api/offcampus/:opportunityId/match` — Semantic skill matching + deterministic compatibility score (`HIGH_MATCH`, `MODERATE_MATCH`, `LOW_MATCH`, `NEEDS_MORE_INFORMATION`, `NOT_ELIGIBLE`).
- `POST /api/offcampus/:opportunityId/recommendations` — Ranked skill-gap learning recommendations.
- `POST /api/offcampus/:opportunityId/resume-analysis` — Compare pasted resume text against job requirements (without fabricating achievements).
- `POST /api/offcampus/:opportunityId/application-guidance` — Role-specific interview topics and application checklist.
- `GET /api/offcampus/:opportunityId` — Retrieve analyzed opportunity by ID.
- `GET /api/offcampus` — List analyzed opportunities with filtering and pagination.

---

## Single Render Web Service Deployment (Docker + Supervisor)

Both the **Node.js Express backend** (`0.0.0.0:$PORT`) and the **Python FastAPI ML service** (`127.0.0.1:8001`) run inside **one** Docker container managed by `supervisord`.

### Render Configuration

- **Runtime:** Docker
- **Root Directory:** `.` (repository root)
- **Dockerfile Path:** `./Dockerfile`
- **Health Check Path:** `/api/health`

### Required Render Environment Variables

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_EMBEDDING_MODEL=text-embedding-004
FRONTEND_URL=https://your-frontend-domain.vercel.app
ML_SERVICE_ENABLED=true
ML_SERVICE_URL=http://127.0.0.1:8001
ML_SERVICE_TIMEOUT_MS=5000
ML_SERVICE_API_KEY=optional_shared_internal_key
```

### Local Docker Build & Run

```bash
docker build -t placementai-backend .
docker run -p 5000:5000 --env-file backend/.env placementai-backend
```
