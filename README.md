# CrazyLearners

> Mobile-first PWA aggregating free, legally compliant JEE/NEET foundation study resources for Classes 9–12.

Next.js App Router PWA under the "Crazy Learners" personal brand that aggregates free, legally compliant study material for JEE/NEET foundation students (Classes 9–12): a PYQ library, notes, announcements and a daily blog. It uses Supabase for auth/Postgres/storage and optional AI drafting/summaries via NVIDIA, OpenRouter and Groq models, scrapes public announcements with Cheerio, and is configured to deploy on Cloudflare Workers through OpenNext. Project docs live in `docs/` (`PLAN.md`, `PRODUCT.md`, `PROGRESS.md`, `DESIGN.md`, `IMPLEMENTATION.md`, `AGENT.md` at root).

## Features

- PYQ library and notes browsing with subject/chapter filters and KaTeX math rendering
- Supabase Auth (SSR helpers) with server-side service-role access for privileged operations
- AI doubt drafting and summarization using configurable NVIDIA / OpenRouter / Groq models
- Daily blog generator (`npm run generate-blog`) and announcements scraping via Cheerio
- Recharts analytics, dark/light themes (next-themes) and Framer Motion transitions
- PWA/mobile-first responsive layout with Tailwind CSS
- Cloudflare Workers deployment via OpenNext (`cf:build`, `cf:preview`, `cf:deploy`) and Wrangler typegen
- GitHub Actions workflow, `prebuild` data preparation (`scripts/prepare-build-data.mjs`), SQL in `supabase/`

## Tech Stack

- Next.js 16 (App Router)
- React
- TypeScript
- Tailwind CSS
- Supabase
- Neon serverless Postgres
- Framer Motion
- KaTeX
- Recharts
- Cheerio
- next-themes
- OpenNext Cloudflare / Wrangler

## Project Structure

```text
.github/
  workflows/
New Materials/  (+13 more)
  2019 Compiled/
  Challenge 11_Rank Booster Questions Physics.pdf
  Challenge 13_Top 100 Graphical Questions.pdf
  Challenge 15_Top 50 Circuit Questions_Full Physics.pdf
  Challenge 1_All PYQs of JEE Main 2029.pdf
app/  (+14 more)
  (dashboard)/
  admin/
  api/
  auth/
  cbt/
components/
  CbtWindow.tsx
  PracticeVaultSection.tsx
  PyqExplorer.tsx
  RichContent.tsx
  StreakXpWidget.tsx
data/  (+1 more)
  practice/
  resources/
  chemistry.json
  mathematics.json
  meta.json
db/  (+6 more)
  notes/
  board-paper-links.json
  cbse-sample-papers.json
  chapter-mcqs.json
docs/  (+18 more)
  BOARDS_SCOPE_RESEARCH.md
  BOARD_PREV_KEYS_UPDATE.md
  BOARD_PREV_PAPER_PIPELINE.md
  BOARD_PYQ_PIPELINE.md
lib/  (+10 more)
  practice/
  supabase/
  auth-context.tsx
  blog-posts-data.ts
public/  (+10 more)
  images/
  pyq-data/
  sqp/
  Crazy Learners logo.png
scripts/  (+18 more)
  audit-pyq-images.mjs
  build-sqp-papers-2020.mjs
  build-sqp-papers-2021.mjs
  build-sqp-papers-2022.mjs
supabase/
  migrations/
.env.example
.gitignore
AGENT.md
AGENTS.md
CLAUDE.md
DESIGN.md
IMPLEMENTATION.md
PLAN.md
PRODUCT.md
PROGRESS.md
... +15 more files
```

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- A Supabase project (URL + keys)
- Postgres connection string (Neon/Supabase)
- Optional AI provider keys (NVIDIA, OpenRouter, Groq)

### Installation

```bash
npm install
copy .env.example .env.local   # then fill in values
```

### Run

```bash
npm run dev          # Next.js dev server (http://localhost:3000)
npm run build        # prebuild data prep + next build
npm run cf:preview   # build + preview on Cloudflare Workers
npm run cf:deploy    # build + deploy to Cloudflare
```

### Environment Variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public Supabase project URL and client keys |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase service role key (never expose to the client) |
| `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Canonical site URL and Plausible analytics domain |
| `DATABASE_URL` | Postgres connection string for server-side queries |
| `NVIDIA_API_KEY`, `NVIDIA_MODEL` | NVIDIA NIM API access and model ID for AI drafting |
| `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` | OpenRouter API access and model ID |
| `GROQ_API_KEY` | Groq API key for fast summarization/doubt drafting |

## Usage

- `npm run generate-blog` regenerates daily blog content; `scripts/prepare-build-data.mjs` runs automatically before builds.
- Schema/SQL files live in `supabase/`; apply them to your Supabase project before first run.
- Deployment: `npm run cf:deploy` (Workers) or standard Next.js hosting; keep non-public keys server-side.

## Notes

- Only `NEXT_PUBLIC_*` variables are shipped to the browser — keep service-role and AI keys unprefixed so they stay server-side.
- `.env.local` and `.dev.vars` exist for local dev; `.cache/`, `.next/`, `.open-next/` and `.wrangler/` are build caches.
- Docs moved to `docs/`; root agent/planning files (`AGENT.md`, `PLAN.md`, `PRODUCT.md`, `PROGRESS.md`, `DESIGN.md`, `IMPLEMENTATION.md`, `RULES.md`) stay at the root.
- The Slack/notification and scraping pieces depend on third-party endpoints that can change; keep Cheerio selectors updated.
- The original README is preserved as [`README.old.md`](./README.old.md).

## Links

- **Repository:** [https://github.com/mrtopr/CrazyLearners](https://github.com/mrtopr/CrazyLearners.git)
- **Category:** Web Apps
