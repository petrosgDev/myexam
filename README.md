# ExamForge AI — Personal Intelligent Examination Platform

A full-stack, personal AI-powered examination studio built with **React, TypeScript, Vite, Tailwind CSS, Express, PostgreSQL, and Prisma ORM**.

## Features

- **Dashboard**: Real database-backed KPIs, study streak, performance trend & subject bar charts, weakest topics, recommended next session, and recent activity.
- **Course Management**: CRUD for courses, chapters, and topics with per-chapter question counts and course exam history.
- **Question Bank**: All 7 question types (`MCQ`, `TRUE_FALSE`, `SHORT_ANSWER`, `FILL_BLANK`, `MATCHING`, `NUMERICAL`, `ESSAY`), tags, difficulty, marks, hints, explanations, search/multi-filter, random pick, preview, and bulk JSON import.
- **AI Document Importer**: Upload `.pdf`, `.docx`, `.pptx`, or `.txt` files. Extracted drafts enter a mandatory **Human-in-the-Loop Review Queue** flagging unverified/AI-suggested answers before saving to the Question Bank.
- **Exam Creator**: Four modes — **Exam Simulation**, **Learning Mode**, **Practice Mode**, and **Weakness Mode** — with chapter/type filtering, difficulty weights, randomization, negative marking, passing score, and resume support.
- **Examination Workspace**: Distraction-free 3-column layout with question palette, keyboard navigation (`←`/`→`, `1–4`, `M`), auto-save, countdown timer with auto-submit, and progressive 3-level AI hints & immediate feedback (when allowed by mode).
- **Results & Authoritative Grading**: Server-side grading for all 7 types, chapter/difficulty breakdown charts, detailed question-by-question review, step-by-step calculation explanations, retry incorrect, generate similar exam, practice weak topics, and one-click conversion to flashcards.
- **Analytics & Progress**: Score improvement trend, time pacing, difficulty accuracy, strongest/weakest topics, frequently missed concepts, and actionable study recommendations.
- **Revision Center**: Wrong answers collection, SM-2 spaced repetition flashcard deck, saved difficult questions, and topic-based quick revision sessions.

## Quick Start

### 1. Environment Configuration

Copy `.env.example` to `.env` (already generated for local development with a strong random `JWT_SECRET`):

```bash
cp .env.example .env
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start PostgreSQL

**Option A — Zero-setup local embedded PostgreSQL (no Docker/sudo required):**
```bash
npm run db:start
```

**Option B — Docker Compose:**
```bash
docker compose up -d
```

**Option C — Existing PostgreSQL instance:** Update `DATABASE_URL` in `.env`.

### 4. Push Schema & Seed Demo Data

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

Seeded demo account:
- **Email:** `student@examforge.local`
- **Password:** `ExamForge2026!`

### 5. Run Development Servers

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000/api/health

### 6. Build & Test

```bash
npm run test
npm run build
```

## AI Provider Configuration

Set `AI_PROVIDER` in `.env` (never expose keys to `client/`):

| `AI_PROVIDER` | Required Env Vars | Notes |
| --- | --- | --- |
| `auto` (default) | First key found (`OPENAI_API_KEY` → `GEMINI_API_KEY` → `ANTHROPIC_API_KEY`) | Falls back to built-in local deterministic engine if no key is set |
| `openai` | `OPENAI_API_KEY`, `OPENAI_MODEL`, optional `AI_BASE_URL` | Works with OpenAI, Groq, OpenRouter, DeepSeek, LM Studio |
| `gemini` | `GEMINI_API_KEY`, `GEMINI_MODEL` | Google Gemini structured JSON output |
| `anthropic` | `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` | Anthropic Messages API |
| `ollama` | `OLLAMA_BASE_URL`, `OLLAMA_MODEL` | Local Ollama instance |
| `local-fallback` | None | Deterministic regex/heuristic extractor, rubric grader & tutor |

## API Overview

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/me`
- `GET/POST/PATCH/DELETE /api/courses`, chapters & topics endpoints
- `GET/POST/PATCH/DELETE /api/questions`, `POST /api/questions/bulk`, `GET /api/questions/random`, `POST /api/questions/:id/generate-tutor`
- `GET/POST/DELETE /api/documents`, `POST /api/documents/upload`, draft review/approve/reject/approve-all endpoints
- `GET/POST/DELETE /api/exams`, `POST /api/exams/:id/start`, `POST /api/exams/:id/similar`
- `GET /api/attempts/in-progress`, `GET /api/attempts/:id`, `PUT /api/attempts/:id/answer`, `POST /api/attempts/:id/hint`, `POST /api/attempts/:id/check`, `POST /api/attempts/:id/submit`, `GET /api/attempts/:id/results`, `POST /api/attempts/:id/retry-incorrect`
- `GET /api/dashboard`, `GET /api/analytics`
- `GET /api/revision/wrong-answers`, `GET /api/revision/difficult`, `GET /api/revision/topics`, CRUD + SM-2 review `/api/revision/flashcards`
- `GET /api/settings/ai-status`
# myexam
