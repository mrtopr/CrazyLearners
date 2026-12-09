# Daily blog — setup & required secrets

The scheduled job is `.github/workflows/daily-blog.yml`. Daily at 02:00 UTC
(07:30 IST), or on a manual **Actions → Automated Daily Study Blog → Run
workflow**, it runs `node scripts/generate-daily-blog.mjs` (Node 20), which
asks an AI provider for one study article, validates it, prepends it to
`db/generated-blogs.json` (the file `lib/blog-store.ts` reads —
`ExtendedBlogPost[]`), and commits **only if that file actually changed**.

## Required GitHub secrets

At least **one** provider key must be set, otherwise the run fails fast
(red X, clear `::error::` log naming the missing secrets) and **nothing is
committed**:

| Secret | Role | Where to get it |
| --- | --- | --- |
| `NVIDIA_API_KEY` | **Recommended / primary.** Tried first (`nvidia/nemotron-3.5-bolt-e4b` by default). | https://build.nvidia.com |
| `OPENROUTER_API_KEY` | Fallback 2 (live-discovered `:free` models). | https://openrouter.ai/keys |
| `GROQ_API_KEY` | Fallback 3 (`llama-3.3-70b-versatile`). | https://console.groq.com/keys |

Set them under **repo → Settings → Secrets and variables → Actions → New
repository secret**. Never commit keys to the repo.

Optional secrets (workflow passes them through; safe to leave unset):

| Secret | Effect |
| --- | --- |
| `NVIDIA_MODEL` | Override the primary NVIDIA model id. Empty/unset = built-in default list. |
| `NEXT_PUBLIC_SITE_URL` | Sent as `HTTP-Referer` to OpenRouter; empty/unset falls back to `https://crazylearners.in`. |

Locally the same names go in `.env.local` at the repo root (see
`.env.example`). Keys already present in the environment win over
`.env.local`; the generator only ever logs which *names* are configured,
never the values.

## Failure behaviour (by design)

- **No key configured** → exit 1 before any network call or file write.
- **`db/generated-blogs.json` corrupt / non-array / empty** → exit 1 before
  spending API quota; the file is never overwritten. (Previously a parse
  failure silently replaced the whole store with just the new post.)
- **All providers fail / model output fails validation** (title missing,
  <3 real sections, empty slug…) → exit 1, nothing written.
- **Success** → the article is prepended (store capped at 120 posts),
  written atomically (temp file + rename, so a killed run can't leave a
  truncated JSON), and the workflow commits just that one file with
  `chore(blog): publish daily trending study guide`.
- **No change** (shouldn't normally happen — a post is written per run) →
  the commit step logs "No new post written — nothing to commit" and exits 0.

## Troubleshooting

- *Run is red with "No AI provider key configured"* → a secret above is
  missing or empty in repo secrets (check for stray whitespace / wrong
  environment if you use GitHub Environments).
- *Run is red with a provider error* → key revoked/quota/rate-limit/model
  retired. The generator already falls through NVIDIA → OpenRouter → Groq;
  if all are configured and all fail, fix the key(s) then re-run the
  workflow manually (`workflow_dispatch`) — don't hand-edit the JSON.
- *Push rejected* → the commit step rebases onto the latest branch tip
  before pushing and a `concurrency` group prevents parallel blog runs;
  if you see this, a human pushed mid-run — just re-run.
