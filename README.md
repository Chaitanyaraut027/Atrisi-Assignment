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

- Authentication, database persistence, eligibility matching, and AI recommendations are not yet implemented (Feature 1 scope only).
- Scanned PDFs rely on Gemini multimodal processing, which requires a valid `GEMINI_API_KEY`.
- Image OCR quality depends on image resolution and clarity.
