# CareerElevate AI

A unified fullstack placement and career preparation platform combining **Career Elevate** and **PrepMate AI** into a single cohesive application backed by **FastAPI**, **MongoDB**, and **React + TypeScript**.

![Architecture](docs/architecture.png)

---

## What's Combined

### From PrepMate AI
- **JWT Accounts & Auth** (`/register`, `/login`, `/api/auth/*`) — bcrypt hashing, session persistence, daily AI quota with refund on failure
- **Multi-Provider LLM Fallback Chain** — Groq → OpenRouter → Gemini with automatic cooldown & MongoDB 7-day response caching
- **Resume Analyzer & 7-Day Prep Guide** (`/dashboard`, `/preparation-guide`, `/prep-history`) — PDF parsing, skill gaps, tech/HR questions, 7-day resource timeline, progress checkboxes, PDF export
- **ATS Resume Tailoring** — keyword gap detection, tailored summary, and up to 5 rewritten bullets (strictly no hallucination)
- **One-Click Application Kit** — tailored cover letter, LinkedIn/recruiter message, and ready answers to common application questions
- **Live Job Finder with Match Scores** (`/jobs`) — JSearch (RapidAPI) + instant rule-based 100+ skill extractor & scorer
- **Daily Job Alerts & Auto-Shortlisting** (`backend/job_alerts.py`) — up to 3 saved alerts per user with Brevo email digests
- **Application Tracker Board** (`/applied-jobs`) — Shortlisted → Applied → Online test → Interview → Offer → Rejected with notes, interview dates, and follow-up email reminders (`backend/reminders.py`)
- **Resumable Scored Mock Interviews** (`/mock-interview`) — voice or text answers scored out of 10 with strengths, improvements, and model answers

### From Career Elevate
- **Multi-Mode AI Interview Suite** (`/ai-interview-prep`) — Technical, Behavioral, HR, System Design, Coding, Debugging, and Code Review with Monaco editor, speech recognition, strict rubrics, follow-up questions, and session summaries
- **Live AI Career Coach** (`/ai-interview-prep/ai-coach`) — upgraded from mock replies to real resume-aware backend AI coaching with voice input
- **Curated Question Bank** (`/ai-interview-prep/question-bank`)
- **Company-Wise Prep** (`/company-prep`) — company directory, hiring process & salary profiles, side-by-side company comparison, mock tests, category practice, daily challenges, and progress tracking
- **Coding Practice Lab** (`/company-prep/coding-practice`) — Monaco editor supporting C++, Java, and Python 3 with:
  - Server-side **JDoodle** code execution (`POST /api/code/execute`)
  - **AI Validate** fallback (`POST /api/code/validate`) — works even without JDoodle credentials
  - MongoDB submission & solved-problem persistence when logged in
- **Learning Resources Library** (`/learning-resources`) — searchable, categorized docs, guides, and tutorials with detail views
- **Unified Profile & Analytics** (`/profile`) — upgraded from hardcoded stats to real MongoDB-aggregated metrics across guides, applications, interviews, coding problems, and recent activity

### Key Architectural & Security Upgrades
- **Zero exposed browser AI keys:** Career Elevate's client-side `VITE_GEMINI_API_KEY` calls were moved entirely behind FastAPI `/api/interview/*` using PrepMate's multi-provider fallback chain and quota system.
- **No Vercel-only serverless dependency:** `api/jdoodle/execute.js` was replaced by FastAPI `POST /api/code/execute` so local dev and any host work identically.
- **Unified monochrome editorial design system:** Bricolage Grotesque + Geist Variable typography, crisp pill/12px/20px shape tokens, and shared Radix/shadcn semantic variables.

---

## Project Structure

```text
Combined/
├── backend/
│   ├── main.py              # FastAPI app, CORS, GZip, /api/health with capability flags
│   ├── config.py            # Environment config (AI chain, JDoodle, RapidAPI, Brevo, CORS)
│   ├── database.py          # Async MongoDB (Motor) collections & indexes
│   ├── deps.py              # JWT auth, optional auth, ObjectId helper, daily AI quota
│   ├── auth.py              # bcrypt + JWT helpers
│   ├── models.py            # Unified Pydantic schemas
│   ├── llm_service.py       # All prompts (PrepMate + Career Elevate) + fallback chain
│   ├── matching.py          # Rule-based 100+ skill extractor & match scoring
│   ├── jobs.py              # JSearch RapidAPI client
│   ├── pdf_reader.py        # pypdf text extractor
│   ├── mailer.py            # Brevo email helper
│   ├── job_alerts.py        # Daily job alert runner
│   ├── reminders.py         # Daily interview & follow-up reminder runner
│   ├── routers/
│   │   ├── auth.py          # /api/auth/register, /login, /me (GET/PATCH), /stats
│   │   ├── resume.py        # /api/resume/upload, /history, /tailor, /application-kit
│   │   ├── jobs.py          # /api/jobs/search, /applied (CRUD), /alerts (CRUD)
│   │   ├── interview.py     # /api/interview/* (classic + multi-mode + coach)
│   │   └── code_and_prep.py # /api/code/execute, /validate, /submissions, /api/prep/progress
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx          # Unified router with AuthContext & route guards
│   │   ├── main.tsx         # Providers (BrowserRouter, AuthProvider, ToastProvider, SmoothScroll)
│   │   ├── api.ts           # Axios client with JWT interceptor
│   │   ├── api/jdoodleApi.ts
│   │   ├── services/geminiAIService.ts # Drop-in backend-backed AI service
│   │   ├── contexts/AuthContext.tsx
│   │   ├── components/      # Unified Nav, modals, Toast, Reveal, SmoothScroll
│   │   ├── pages/           # Home, Dashboard, Profile, Jobs, AppliedJobs, MockInterview, PrepGuide, PrepHistory, Auth, Info
│   │   ├── features/        # ai-interview-prep, company-prep (+ coding-practice), learning-resources
│   │   └── shared/          # Radix UI primitives, Footer, Particles, data JSONs
│   ├── public/              # Combined static assets & icons
│   ├── vite.config.ts       # Includes /api proxy to http://localhost:8000
│   └── package.json
└── docs/
    ├── architecture.png
    └── architecture.svg
```

---

## Running Locally

### 1. Backend (FastAPI + MongoDB)

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
copy .env.example .env         # macOS/Linux: cp .env.example .env
# Fill in MONGO_URL, SECRET_KEY, and at least one AI key (GROQ_API_KEY recommended)
uvicorn main:app --reload      # http://localhost:8000  (docs at /docs)
```

### 2. Frontend (React + Vite + TypeScript)

```bash
cd frontend
npm install
npm run dev                    # http://localhost:5173 (proxies /api -> localhost:8000)
```

---

## Key Environment Variables (`backend/.env`)

| Variable | Required | Purpose |
|---|---|---|
| `MONGO_URL` | Yes | MongoDB Atlas or local connection string |
| `MONGO_DB_NAME` | Optional | Default `career_elevate_ai` |
| `SECRET_KEY` | Yes | JWT signing secret (`python -c "import secrets; print(secrets.token_urlsafe(48))"`) |
| `GROQ_API_KEY` | At least 1 AI key | Fastest free-tier LLM provider |
| `OPENROUTER_API_KEY` | Optional | Free fallback models |
| `GEMINI_API_KEY` | Optional | Google Gemini fallback model |
| `RAPIDAPI_KEY` | For live job search | JSearch API on RapidAPI |
| `JDOODLE_CLIENT_ID` / `JDOODLE_CLIENT_SECRET` | Optional | Code execution (if unset, Coding Practice uses **AI Validate**) |
| `BREVO_API_KEY` / `BREVO_SENDER_EMAIL` | Optional | Email digests and interview reminders |
| `CORS_ORIGINS` | Optional | Comma-separated allowed frontend origins |

---

## Deployment

- **Backend (Render / Railway / Fly.io):** `uvicorn main:app --host 0.0.0.0 --port $PORT` with the env vars above.
- **Frontend (Vercel / Netlify):** build command `npm run build`, output directory `dist`, set `VITE_API_URL` to your deployed backend URL ending in `/api`.
- **Daily jobs (GitHub Actions):** configure repository secrets in `backend/.github/workflows/reminders.yml`.
