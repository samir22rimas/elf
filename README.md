# ELF — Every Little Feeling

An AI-powered Christmas gift finder where you write a short letter describing someone you care about, three workshop elves with opposing instincts (**Pip** — practical, **Noelle** — sentimental, **Jinx** — chaotic) debate gift candidates across two structured rounds, and **Santa** arbitrates one final pick with honest trade-offs and a backup option.

## Features

- **Landing & Recipient Quick-Start** (`src/features/landing/Landing.tsx`): Introduces the workshop council, lets visitors inspect a sample debate, and pre-fills a letter via quick-start inputs or starter templates.
- **Structured Workshop Letter** (`src/features/letter/LetterForm.tsx`): Validates recipient relationship, age range, interests/hobbies, 1–5 personality traits, budget & currency (`XAF`, `EUR`, `USD`), occasion, location, and optional notes via `shared/schemas.ts`.
- **Stage 1 — Gift Candidates** (`api/gifts.ts`, `src/features/gifts/GiftList.tsx`): Generates 3–5 budget-compliant ideas spanning at least 3 categories, including matched attributes, practicality notes, copyable search keywords, and 2 backup twists per idea.
- **Stage 2 — Three-Elf Debate** (`api/debate.ts`, `src/features/debate/Debate.tsx`): Moderates opening pitches, candidate-by-candidate scores (`1–10`), cross-talk rebuttals, closing clash, and a roundtable decision guide.
- **Stage 3 — Santa's Arbitration** (`api/debate.ts`, `src/features/verdict/Verdict.tsx`): Evaluates each elf's case (`adopted`, `partially_adopted`, `overruled`), resolves objections, checks budget/accessibility/safety compliance, and seals one primary pick + one backup.
- **Session Persistence & Resilience** (`src/App.tsx`, `server/http.ts`, `server/ai/generate.ts`): Persists progress in `sessionStorage`, retries malformed AI outputs once with explicit repair feedback, and protects API routes with Zod validation, payload limits, and per-IP rate limiting.

## Architecture

```text
├── api/
│   ├── gifts.ts              # POST /api/gifts — Stage 1 recommendation endpoint
│   └── debate.ts             # POST /api/debate — Stage 2 debate + Stage 3 Santa verdict
├── server/
│   ├── config.ts             # Zod-validated server env config
│   ├── errors.ts             # Safe client-facing error codes & HTTP statuses
│   ├── http.ts               # Request validation, size limits, rate limit, response envelope
│   └── ai/
│       ├── generate.ts       # Schema + business-rule check + 1-shot JSON repair loop
│       ├── gemini.ts         # @google/genai Interactions API client with fallback model
│       ├── checks.ts         # Budget, category, title, ID, and no-commerce-claims checks
│       ├── mock.ts           # Deterministic demo fixture provider (AI_MODE=mock)
│       ├── relax.ts          # Relaxes strict JSON schema constraints for Gemini
│       └── spec.generated.ts # Generated prompts, JSON schemas, and mock fixtures
├── shared/
│   ├── schemas.ts            # RecipientProfile Zod schema & form option lists
│   ├── ai.ts                 # Stage 1/2/3 AI response Zod schemas
│   ├── api.ts                # Request/response contracts & ErrorCode types
│   ├── personas.ts           # Pip, Noelle, and Jinx metadata
│   └── results.ts            # Frontend view-model types
├── src/
│   ├── App.tsx               # Stage router, AbortController guard, sessionStorage persistence
│   ├── components/           # Layout, Button, Field, Illustrations, ErrorBoundary
│   ├── features/             # landing, letter, gifts, debate, verdict, workshop (Loading/Error)
│   └── lib/                  # api.ts client & toView.ts mappers
├── scripts/
│   └── dev-api.ts            # Vite middleware serving api/*.ts locally
└── tests/                    # Vitest schema, unit, and API handler tests
```

## Local Setup

### Prerequisites

- **Node.js** `^20.19.0` or `>=22.12.0`
- **npm**

### Install & Run

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open the local URL printed by Vite (by default `http://localhost:5173`).

> By default, `.env.example` sets `AI_MODE=mock`, which runs the full UI and API routes offline using deterministic sample data (`server/ai/fixtures/tc09.*`). Switch `AI_MODE=live` and add `GEMINI_API_KEY` in `.env.local` for live AI generation.

## Environment Variables

| Variable                | Required          | Default                 | Description                                                             |
| ----------------------- | ----------------- | ----------------------- | ----------------------------------------------------------------------- |
| `AI_MODE`               | No                | `mock`                  | `mock` for deterministic fixture responses, `live` for Gemini API calls |
| `GEMINI_API_KEY`        | If `AI_MODE=live` | `""`                    | Server-only Google Gemini API key (never exposed to browser)            |
| `GEMINI_MODEL`          | No                | `gemini-3.8-flash`      | Primary Gemini model used by `server/ai/gemini.ts`                      |
| `GEMINI_FALLBACK_MODEL` | No                | `gemini-3.5-flash-lite` | Fallback model tried on HTTP `429` or `5xx`                             |
| `GEMINI_THINKING`       | No                | `low`                   | Thinking level (`minimal`, `low`, `medium`, `high`)                     |
| `AI_TIMEOUT_MS`         | No                | `90000`                 | Per-model request timeout in milliseconds                               |

## Scripts

- `npm run dev` — Start Vite dev server with local `/api/gifts` and `/api/debate` middleware
- `npm run build` — Type-check with `tsc` and build production bundle to `dist/`
- `npm run preview` — Preview the production `dist/` build locally
- `npm run lint` — Run ESLint across the repository
- `npm run format` — Format repository files with Prettier
- `npm run check` — Verify Prettier formatting, ESLint, and production build
- `npm test` — Run the Vitest test suite

## Deployment (Vercel)

1. Push the repository to GitHub/GitLab/Bitbucket and import it into Vercel.
2. Confirm `vercel.json` is present (`api/*.ts` `maxDuration: 300` and security headers).
3. In **Project Settings → Environment Variables**, configure:
   - `AI_MODE=live`
   - `GEMINI_API_KEY=<your-server-key>`
   - Optional overrides: `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL`, `GEMINI_THINKING`, `AI_TIMEOUT_MS`.
4. Deploy and run a smoke check on `POST /api/gifts` and `POST /api/debate` (or run `node scripts/gemini-smoke.mjs` locally with your key to verify model access beforehand).
