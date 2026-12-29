# PlacementAI — AI-Powered Placement Intelligence Platform

PlacementAI is a full-stack, hybrid AI/ML placement intelligence platform designed to help engineering students analyze placement notices, verify academic eligibility, generate personalized preparation roadmaps, explore campus opportunities, and evaluate off-campus job descriptions.

---

## Problem Statement

Engineering students receive placement notices across scattered PDFs, images, emails, and job portals, making it hard to track deadlines, verify academic eligibility (10th, 12th, CGPA, branch, backlogs), identify skill gaps, and prioritize preparation.

## What We Tried & Engineering Decisions

- **Deterministic Eligibility + AI Explanations:** Instead of letting an LLM decide academic eligibility (which risks hallucinated cutoffs), we implemented a 100% deterministic rule-based engine in Node.js and used Gemini solely for natural-language explanations.
- **Hybrid AI/ML Architecture:** We separated generative AI (Node.js + `@google/genai` for extraction, roadmaps, practice questions, and resume feedback) from traditional ML (Python FastAPI + Scikit-learn `TfidfVectorizer` + cosine similarity for skill matching).
- **Honest Classifier Approach:** Rather than training Scikit-learn classifiers on fabricated synthetic labels, we kept the `training/train_classifier.py` pipeline ready for real labelled datasets and backed `/api/v1/classify/*` with Gemini structured JSON classification.
- **Single-Container Deployment:** Deployed both Node.js (`0.0.0.0:$PORT`) and Python FastAPI (`127.0.0.1:8001`) inside one Docker container managed by `supervisord` on Render, with the React/Vite frontend on Netlify.

---

## Architecture

```text
React + TypeScript + Vite (Netlify)
        │
        ▼  (HTTPS / Credentialed CORS + HttpOnly Refresh Cookies)
Node.js + Express.js API Gateway (Render Docker Web Service :5000)
        ├──▶ MongoDB Atlas (Mongoose: Users, RefreshTokens, Announcements, PreparationPlans, OffCampusOpportunities)
        ├──▶ Google Gemini API (@google/genai: Extraction, Explanations, Roadmaps, Questions, Resume Analysis)
        └──▶ Python FastAPI ML Service (Internal 127.0.0.1:8001: TF-IDF Skill Matching & Gemini Classification)
```

---

## Core Features

1. **AI Placement Announcement Analyzer (`POST /api/announcements/analyze`)**
   - Extracts structured company, role, eligibility, rounds, skills, and deadlines from pasted text, digital PDFs (`pdf-parse`), scanned PDFs (Gemini multimodal), and images (`tesseract.js` OCR).
2. **Smart Eligibility Checker (`POST /api/eligibility/check`)**
   - Deterministic rule-based academic evaluation (`ELIGIBLE`, `NOT_ELIGIBLE`, `NEEDS_MORE_INFORMATION`) paired with Gemini embedding similarity (`text-embedding-004`), Python TF-IDF comparison, and AI explanations.
3. **Company-Specific Preparation Engine (`POST /api/preparation/*`)**
   - Generates prioritized preparation topics (deterministic weighted ranking), personalized study roadmaps, curated learning resources, and role-specific AI practice questions.
4. **Placement Intelligence Dashboard (`GET /api/dashboard/*`, `POST /api/dashboard/*`)**
   - Centralized overview statistics, MongoDB-backed filtering/sorting/pagination, natural-language semantic search, AI categorization, and personalized recommendations.
5. **Off-Campus Career Intelligence (`POST /api/offcampus/*`, `GET /api/offcampus/*`)**
   - Analyzes external job descriptions (text/PDF/image), computes compatibility scores, compares pasted resume text without fabricating experience, and generates application checklists.
6. **Authentication, RBAC & Admin Workspace (`/api/auth/*`, `/api/admin/*`)**
   - JWT access tokens (in-memory) + rotating HttpOnly refresh cookies, student registration, secure CLI admin provisioning, and role-protected Student & Admin workspaces.
7. **Campus Companies Directory (`GET /api/campus/companies`)**
   - Directory of 32 campus recruiting companies with `VISITED` / `UPCOMING` status, probable arrival dates, primary technology stacks, interview rounds, and packages.
8. **Peer Interview Experiences (`GET /api/experiences`, `POST /api/experiences`)**
   - Students can share interview experiences and search by company name to view rounds, tips, and author details.
9. **Live Public Off-Campus Jobs (`GET /api/offcampus/public-jobs`)**
   - Filterable public off-campus job feed with direct **Apply on Company Site** links.

---

## Repository Structure

```text
Atrisi/
├── backend/                 # Node.js + Express (ESM) API Gateway
│   ├── src/
│   │   ├── config/          # Environment & MongoDB connection
│   │   ├── middleware/      # Auth, RBAC, Multer upload, error handling
│   │   ├── models/          # Mongoose schemas
│   │   ├── modules/         # auth, admin, eligibility, preparation, dashboard, offcampus
│   │   ├── scripts/         # Admin provisioning CLI
│   │   └── services/        # Document/OCR, Gemini, ML client
│   └── tests/               # Vitest + Supertest suite (82 tests)
├── ml-service/              # Python FastAPI + Scikit-learn ML microservice
│   ├── app/                 # FastAPI routes, schemas, TF-IDF & Gemini services
│   └── tests/               # Pytest suite (13 tests)
├── frontend/                # React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── app/             # Router & App providers
│   │   ├── components/ui/   # Reusable UI primitives
│   │   ├── features/        # auth, admin, announcements, eligibility, preparation, dashboard, offcampus
│   │   └── test/            # Vitest + React Testing Library suite (17 tests)
│   └── netlify.toml         # Netlify SPA redirect & build config
├── Dockerfile               # Single-container Node.js + Python + Supervisor image
└── supervisord.conf         # Process manager for Node.js & Uvicorn
```

---

## Local Development Setup

### 1. Node.js Backend
```bash
cd backend
cp .env.example .env   # Configure MONGODB_URI, GEMINI_API_KEY, JWT secrets
npm install
npm run dev
```

### 2. Python ML Service
```bash
cd ml-service
cp .env.example .env   # Configure GEMINI_API_KEY
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8001 --reload
```

### 3. React Frontend
```bash
cd frontend
cp .env.example .env   # Set VITE_API_BASE_URL=http://localhost:5000
npm install
npm run dev
```

### 4. Provision Admin Account
```bash
cd backend
# Ensure ADMIN_NAME, ADMIN_EMAIL, ADMIN_INITIAL_PASSWORD, and MONGODB_URI are set
npm run provision:admin
```

---

## Automated Testing

| Layer | Command | Tests |
|---|---|---:|
| **Backend (Vitest + Supertest)** | `cd backend && npm test` | 82 passed |
| **Frontend (Vitest + RTL)** | `cd frontend && npm test` | 17 passed |
| **Python ML (Pytest)** | `cd ml-service && python -m pytest -v` | 13 passed |
| **Frontend Typecheck & Build** | `cd frontend && npm run typecheck && npm run build` | Passed |

---

## Deployment

### Backend (Single Render Docker Web Service)
- **Runtime:** `Docker` | **Root Directory:** `.` | **Dockerfile Path:** `./Dockerfile` | **Health Check:** `/api/health`
- Runs both Node.js (`0.0.0.0:$PORT`) and Python FastAPI (`127.0.0.1:8001`) via `supervisord`.

### Frontend (Netlify)
- **Base Directory:** `frontend` | **Build Command:** `npm run build` | **Publish Directory:** `dist`
- **Environment Variable:** `VITE_API_BASE_URL=https://atrisi-assignment.onrender.com`
- SPA routing (`/* -> /index.html 200`) is configured in `frontend/netlify.toml`.

---

## Known Limitations

- Academic eligibility & compatibility scores are deterministic rule-based calculations; semantic similarity measures conceptual closeness, not verified proficiency.
- Local roadmap and application checklist checkboxes are stored in session state.

---

## Screenshots

### 1. Overview
![PlacementAI Overview](docs/screenshots/01-overview.png)

### 2. AI Placement Announcement Analyzer
![AI Announcement Analyzer](docs/screenshots/02-announcements.png)

### 3. Smart Eligibility Checker
![Smart Eligibility Checker](docs/screenshots/03-eligibility.png)

### 4. Preparation Workspace
![Preparation Workspace](docs/screenshots/04-preparation.png)

### 5. Placement Intelligence Dashboard
![Placement Intelligence Dashboard](docs/screenshots/05-intelligence.png)

### 6. Off-Campus Career Intelligence
![Off-Campus Career Intelligence](docs/screenshots/06-off-campus.png)

### 7. Login
![Login](docs/screenshots/07-login.png)
