# ExamForge AI — System Architecture

## Overview

ExamForge AI is a full-stack personal examination studio structured as an npm workspace monorepo (`server/` + `client/`) backed by PostgreSQL via Prisma ORM.

```mermaid
flowchart LR
  subgraph Client["Frontend (React + Vite + TS + Tailwind)"]
    UI["Pages & Workspace UI"]
    AuthCtx["AuthContext (Cookie Credentials)"]
    API["Typed Fetch Client (/api)"]
  end

  subgraph Server["Backend (Node + Express + TS)"]
    MW["Helmet / CORS / RateLimit / JWT Auth / Zod"]
    Routes["REST Routes"]
    Services["Domain Services (Grading, Attempt, Tutor, Analytics, Revision)"]
    DocParser["Document Parser (PDF / DOCX / PPTX / TXT)"]
    AIService["Provider-Independent AI Facade"]
  end

  subgraph Providers["Configurable AI Providers"]
    OpenAI["OpenAI / OpenAI-Compatible"]
    Gemini["Google Gemini"]
    Anthropic["Anthropic Claude"]
    Ollama["Ollama (Local LLM)"]
    Fallback["Local Deterministic Engine"]
  end

  DB[("PostgreSQL 16/17 via Prisma ORM")]

  UI --> AuthCtx --> API --> MW --> Routes --> Services
  Services --> DB
  Services --> DocParser
  Services --> AIService
  AIService --> OpenAI
  AIService --> Gemini
  AIService --> Anthropic
  AIService --> Ollama
  AIService --> Fallback
```

## Database Schema

All 15 requested entities plus `DocumentQuestionDraft` (for persistent human-in-the-loop import review):

- **Identity**: `User`
- **Curriculum**: `Course` → `Chapter` → `Topic`
- **Question Bank**: `Question`, `QuestionOption`, `QuestionHint`
- **Document Import**: `UploadedDocument` → `DocumentQuestionDraft`
- **Examinations**: `Exam`, `ExamQuestion`, `ExamAttempt`, `StudentAnswer`, `ExamResult`
- **Revision & Progress**: `Flashcard`, `StudyProgress` (keyed by `[userId, bucketKey]` to avoid Postgres `NULL` uniqueness pitfalls)

## Security & Integrity Guarantees

1. **Authoritative Server Grading**: Every question type (`MCQ`, `TRUE_FALSE`, `SHORT_ANSWER`, `FILL_BLANK`, `MATCHING`, `NUMERICAL`, `ESSAY`) and negative marking calculation executes strictly on the backend.
2. **Simulation Mode Anti-Leak**: While an `EXAM_SIMULATION` attempt is `IN_PROGRESS`, the server strips `correctAnswer`, `option.isCorrect`, `option.explanation`, `explanation`, `explanationMetaJson`, `hints`, and `matchingPairs` answers before sending JSON responses. Matching right-hand options are deterministically shuffled per attempt.
3. **Server-Side Timer Enforcement**: `expiresAt` is persisted in PostgreSQL; reading or saving an expired attempt triggers authoritative server-side auto-submission.
4. **Provenance Tracking**: Extracted/generated questions distinguish `VERIFIED_SOURCE`, `MANUAL`, `AI_GENERATED_VERIFIED`, and `AI_GENERATED_UNVERIFIED`.
5. **No Exposed API Keys**: AI provider keys live exclusively in server environment variables; the frontend reads only `/api/settings/ai-status` (booleans & model names).
6. **File Upload Safety**: Multer enforces extension allowlist (`.pdf`, `.docx`, `.pptx`, `.txt`), MIME validation, 15 MB cap, UUID filenames stored outside public serving roots, and path-basename guards.
7. **Authentication**: `bcryptjs` (12 salt rounds), signed JWTs delivered via `httpOnly`, `SameSite=Lax` cookies (with `Bearer` header support for automated tests), plus rate limiting on `/api/auth`.

## Phase Implementation Status

- Phase 1: Project foundation & academic SaaS design system — Complete
- Phase 2: Database schema, seed data & backend REST APIs — Complete
- Phase 3: Course, chapter, topic & question bank management — Complete
- Phase 4: Document importer (PDF/DOCX/PPTX/TXT) & human review interface — Complete
- Phase 5: Exam creator (4 modes, difficulty weights, negative marking) — Complete
- Phase 6: Distraction-free 3-column workspace (auto-save, keyboard nav, timer) — Complete
- Phase 7: Progressive AI hints & structured explanations — Complete
- Phase 8: Server grading engine & detailed results analytics — Complete
- Phase 9: Learning analytics center & SM-2 revision center — Complete
- Phase 10: Testing, end-to-end verification & documentation — Complete
