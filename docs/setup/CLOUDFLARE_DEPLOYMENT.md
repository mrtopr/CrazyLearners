# Deploying CrazyLearners on Cloudflare Workers

This project runs on **Cloudflare Workers** through the official
[OpenNext adapter](https://opennext.js.org/cloudflare). The existing Vercel
deployment keeps working in parallel — nothing in the app is Vercel-specific,
so you can compare both before switching DNS.

**Pinned versions:** `next@16.2.12` + `@opennextjs/cloudflare@1.20.2`.
Do not downgrade the adapter below 1.20.2 when building on Windows: 1.20.1
and earlier generate an empty chunk map there, so every route returns
`ComponentMod.handler is not a function`. (OpenNext still recommends WSL for
the fastest, best-tested builds; Windows works with 1.20.2+.)

## Why Workers (and what it costs)

| | Cloudflare Workers | Vercel Hobby (current) |
|---|---|---|
| Static pages / bandwidth | **Unlimited, free** | 100 GB, then paused |
| Requests | 100k/day free, 10M/month on Paid | 1M CDN requests/month |
| Serverless CPU | 10 ms/request free, 30M CPU-ms/month on Paid | included |
| Commercial use | **Allowed** | Not allowed |
| Free URL | `crazy-learners.<account>.workers.dev` | `crazy-learners.vercel.app` |

This app is ~99% static (577 notes, 120+ blog posts, exam corners, home).
Only `app/api/*` and the dynamic 404/auth paths execute code.

- **Free plan** is enough for browsing notes/blogs/PYQs UI and most API routes.
  The one heavy route is `/api/questions`: it parses an ~8 MB question bank on
  the first request in each isolate, which can exceed the 10 ms free CPU
  budget. For production use, the **Workers Paid plan ($5/month)** is
  recommended — it lifts CPU to 30 s/request and the script limit to 10 MiB.
- Static assets are not billed as Worker requests/bandwidth.

## Prerequisites

1. A Cloudflare account (free).
2. Node.js 20+ and Python 3 (only to regenerate the PYQ dataset).
3. The project's environment values (`.env.local` locally).

## One-time local setup

```bash
# 1. Authenticate wrangler (opens your browser)
npx wrangler login

# 2. Generate the JEE PYQ dataset if data/ is empty
python scripts/export_pyqs.py
#    (scripts/prepare-build-data.mjs copies it to public/pyq-data/)

# 3. Local runtime secrets for `wrangler dev` (never committed)
#    Create .dev.vars with the same server-side keys as .env.local:
#    DATABASE_URL=...
#    SUPABASE_SERVICE_ROLE_KEY=...
#    NVIDIA_API_KEY=...
```

`.dev.vars`, `.open-next/`, `.wrangler/` and `public/pyq-data/` are
git-ignored.

## Preview locally (real Workers runtime)

```bash
npm run cf:preview
# -> http://localhost:8787
```

This runs `next build`, adapts it with OpenNext, and serves it in workerd.
Use it to verify API routes (NTA notices, Neon waitlist, Supabase auth)
before deploying.

## Deploy

```bash
npm run cf:deploy
```

First deploy creates the Worker `crazy-learners` and prints its
`*.workers.dev` URL. Then add runtime secrets:

```bash
# Use the same pooled Neon URL as .env.local / Vercel
npx wrangler secret put DATABASE_URL
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put NVIDIA_API_KEY
npx wrangler secret put NVIDIA_MODEL
# optional
npx wrangler secret put OPENROUTER_API_KEY
npx wrangler secret put OPENROUTER_MODEL
npx wrangler secret put GROQ_API_KEY
```

`NEXT_PUBLIC_*` values are inlined at build time (read from `.env.local`),
so they do not need to be Worker secrets.

### Neon via the Vercel integration

The waitlist API accepts `DATABASE_URL`, `POSTGRES_URL`, `NEON_DATABASE_URL`,
`*_DATABASE_URL` and `*_POSTGRES_URL`, so a plain `DATABASE_URL` secret is
sufficient on Cloudflare. Verify with:

```bash
curl https://<worker-url>/api/premium-waitlist
# {"configured":true,"count":N}
```

## Custom domain (`crazylearners.in`)

1. Cloudflare dashboard → **Workers & Pages → crazy-learners → Settings →
   Domains & Routes → Add custom domain**.
2. Add `crazylearners.in` and `www.crazylearners.in`.
3. If the domain is not yet on Cloudflare, add it as a zone and point the
   registrar's nameservers at Cloudflare. Cloudflare creates the DNS records.
4. Keep the Vercel deployment untouched until the Cloudflare URL has been
   smoke-tested. Switching back is just a DNS change.

## What changed in the app for Workers

| Area | Change |
|---|---|
| Filesystem at request time | Removed. Notes/blog/exam pages are fully static (`dynamicParams = false`); `data/meta.json` is bundled. |
| PYQ banks (~24 MB) | Served as static assets from `public/pyq-data/`; `lib/dataset.ts` reads disk locally and falls back to `fetch` on Workers. |
| `next/image` | `images.unoptimized = true` — avoids a paid Cloudflare Images binding (only the logo is an image). |
| ISR / cache | None needed (no `revalidate` pages), so no R2/KV bucket is required. |
| Middleware (Supabase session) | Runs on Workers via `nodejs_compat`. |

## Continuous deployment (optional)

`.github/workflows/deploy-cloudflare.yml` deploys on demand from GitHub
Actions (manual trigger). Add these repository secrets:

| Secret | Where to get it |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare → My Profile → API Tokens → *Edit Cloudflare Workers* template |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard URL / Workers overview |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` | Supabase project settings |
| `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NVIDIA_API_KEY` | Same values as Vercel |

Runtime secrets can also be set once with `wrangler secret put`; CI only needs
the build-time `NEXT_PUBLIC_*` values.

## Verification checklist

- `npm run cf:preview` → home, `/notes`, a Hindi chapter, `/pyqs`, `/cbt`,
  `/premium`, `/announcements`, `/blog`, `/flashcards`.
- `/api/notices` returns today's NTA circulars.
- `/api/premium-waitlist` returns `{"configured":true,...}`.
- `/api/questions?subject=physics&limit=5` returns questions.
- Supabase sign-in works (middleware + cookies).
- Mobile (360 px) and desktop layouts unchanged.
