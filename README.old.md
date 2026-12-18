# Crazy Learners Platform 🚀

A mobile-first PWA for JEE/NEET foundation (Classes 9-12) that aggregates FREE, legally-compliant study resources under the "Crazy Learners" personal brand.

## Tech Stack
- **Frontend**: Next.js 16 (App Router) + Tailwind CSS + Framer Motion
- **Backend**: Supabase (Auth + Postgres + Storage)
- **AI**: Groq API (Llama-3) for doubt drafting (Planned)
- **Scraping**: Cheerio for real-time announcements & subscriber counts

## First Sprint Overview
- **Auth Flow**: Setup for Supabase Auth in progress.
- **PYQ Library & Notes**: Fully integrated UI with filter logic. "Last Verified" dates implemented for compliance.
- **Dynamic Scrapers**: 
   - `/api/notices` fetches live NTA/JEE updates.
   - `/api/telegram` fetches real-time subscriber counts for CrazyLearners Telegram groups.
- **Compliance**: DPDP banner integrated, all external links use `rel="noopener noreferrer"`.

## Setup
1. Clone the repository.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add your Supabase credentials.
4. Run `npm run dev` to start the development server.

## Deployment

Two hosts are supported from the same codebase:

- **Vercel** — `master` deploys automatically (`vercel.json`).
- **Cloudflare Workers** (OpenNext) — zero static bandwidth cost, commercial
  use allowed. See [`docs/CLOUDFLARE_DEPLOYMENT.md`](docs/CLOUDFLARE_DEPLOYMENT.md).

```bash
python scripts/export_pyqs.py   # generate data/*.json (once per dataset update)
npm run cf:preview              # build + run the real Workers runtime on :8787
npm run cf:deploy               # deploy the Worker
```

`data/meta.json` is committed; the large `data/*.json` banks are git-ignored
and copied to `public/pyq-data/` at build time.

## Supabase Schema
The database schema can be found in `db/schema.sql`. It includes tables for `users`, `pyqs`, `notes`, `doubts`, and `progress`.

## Scraping Guidelines
- Always respect `robots.txt` when adding new scraping routes.
- Next.js API routes cache external calls (`next: { revalidate: 3600 }`) to prevent IP bans and rate limits.
- Currently scraping NTA Archive and Telegram public channel preview pages.

**Compiled by Crazy Learners by Sachin Kumar**
