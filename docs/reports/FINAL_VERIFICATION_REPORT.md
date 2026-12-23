# FINAL_VERIFICATION_REPORT

Independent post-P00..P15 verification audit (read-only). No source/config/content/lockfiles were modified. Only this report file was created.

## 1. Executive summary

The repo contains substantial implementation work for P00-P15 on the current branch (`ci/qa-monitoring-launch`, latest commits `bfaaeba`, `b73ee7f`, `f156bc8`, `093795d`, etc.), but the worktree is **not clean** and prompt work is **not consolidated to master**. Core local build/type/test pass on current worktree (`npm run lint`: 0 errors/11 warnings; `npx tsc --noEmit`: exit 0; `npm test`: 14 files/112 tests pass; `npm run build`: exit 0). Key security controls are present in code (pdf-proxy allowlist/rate limit, admin server guard returns 404, Zod validation in APIs, sanitizer on RichContent/MathText). Major audit concerns remain: many prompt branches are unmerged, worktree contains many unrelated modified/untracked files, `.env.example` is incomplete vs actual env usage (`NEXT_PUBLIC_PLAUSIBLE_DOMAIN` missing), lint is not warning-clean, some P04/P12 acceptance claims are only partial (CBTClient not using shared `useCbtSession`; refactor branch not merged), and Playwright/axe runtime proof was not executed locally.

### Scoreboard

| Prompt | Status | Confidence | Top issue |
|---|---|---:|---|
| P00 Hygiene | PARTIAL | High | Lint has 11 warnings (not 0); worktree dirty; prompt-branch consolidation unclear. |
| P01 Trust/UX | PARTIAL | Med | Many claims removed/hidden; full 12-card/flow runtime proof not exhaustively exercised. |
| P02 Security | DONE-UNTESTED | High | Controls exist and basic runtime probes passed; full limiter/prod-mode behavior not exhaustively proven. |
| P03 Scoring | DONE-VERIFIED | High | Centralized scoring exists; tests pass (scoring included in 112 passing tests). |
| P04 CBT Resume | PARTIAL | High | CbtWindow uses shared hook; CBTClient does not use `useCbtSession` (own logic). |
| P05 Backup/Restore | DONE-UNTESTED | Med | Code/tests exist; some localStorage keys not covered by backup. |
| P06 Foundation | PARTIAL | High | Schema/importer/foundation routes exist; real NCERT codes/chapters many `NEEDS_OWNER_VERIFICATION`; no sample rows shipped. |
| P07 Performance | PARTIAL | Med | Some splits/fonts work done; build route "First Load JS" table not captured in Turbopack output. |
| P08 PWA | DONE-UNTESTED | Med | SW/manifest/offline pieces exist; runtime install/offline behavior UNVERIFIED. |
| P09 i18n | PARTIAL | Med | i18n infra exists/key parity tests pass in suite; full UI coverage not proven. |
| P10 Exam dates/notices | PARTIAL | High | Registry+validator exist; all dates are `unannounced` NEEDS_OWNER_VERIFICATION. |
| P11 NEET/Biology | PARTIAL | High | Biology/NEET blueprint/importer support exists; no real NEET dataset; owner verification required. |
| P12 Refactor | PARTIAL | High | `refactor/cbt-engine-split` branch not merged/no matching commits; CBTClient/CbtWindow not fully unified. |
| P13 Sync | DONE-UNTESTED | Med | Migration/engine/UI/docs exist; real Supabase network behavior UNVERIFIED. |
| P14 Revision | DONE-VERIFIED | Med | Revision libs/tests present and pass in full test run; runtime UX manually UNVERIFIED. |
| P15 CI/QA | PARTIAL | High | Workflows/tests/report exist; Playwright/axe not run locally; build on this branch passed. |

### Status counts (prompts)
- DONE-VERIFIED: 2 (P03, P14)
- DONE-UNTESTED: 3 (P02, P05, P08, P13 counted as UNTESTED) => 4
- PARTIAL: 10
- BROKEN: 0 (no proven runtime crash from executed checks; issues classified as PARTIAL/UNVERIFIED)
- FAKE: 0 proven fake (some claims unproven)
- NOT STARTED: 0
- SKIPPED-BY-DESIGN: 0

## 2. Global health results (Step 1)

### Commands/results (compact)

| Command | Exit | Outcome |
|---|---:|---|
| `git status --short` | 0 | Dirty worktree: many modified tracked files and many untracked files (see raw list). |
| `git branch --show-current` | 0 | `ci/qa-monitoring-launch` |
| `git log --oneline -60` | 0 | Recent commits include P15/P14/P13/P11/P10/P09/P08/P07/P06/P05/P04/P03/P01/P00 commits. |
| `git branch --list` | 0 | Branches present: chore/phase0-hardening, fix/audit-claims-truthfulness, fix/security-hardening-api, fix/centralized-scoring, fix/cbt-session-persistence, feat/backup-restore, feat/foundation-content-pipeline, perf/bundle-font-data-split, feat/pwa-serwist-offline, feat/i18n-hi-hinglish, feat/exam-dates-registry, feat/neet-biology-support, refactor/cbt-engine-split, feat/optional-cloud-sync, feat/revision-guidance, ci/qa-monitoring-launch, master. |
| `npm ls react next tailwindcss --depth=0` | 0 | `next@16.5.3`, `react@19.3.1`, `tailwindcss@4.3.0`. |
| `npm run lint` | 0 | Pass with warnings: 11 warnings, 0 errors. |
| `npx tsc --noEmit` | 0 | Pass. |
| `npm test` | 0 | 14 test files passed, 112 tests passed. |
| `npm run build` | 0 | Build completed (Next.js 16.1.6 Turbopack). Full "First Load JS" table not present in captured tail output. |
| `npm audit --omit=dev` | 1 | 4 moderate vulnerabilities (css-what chain via cheerio/css-select/cheerio-select); fix requires breaking `npm audit fix --force` to cheerio@0.22.0. |
| `npm ci` | NOT RUN | Not executed to avoid modifying node_modules/lock state during audit; lockfile mismatch not proven. |
| Playwright e2e | NOT RUN | Browsers not installed locally in session; config/tests exist. |
| `npm run perf:check` | NOT RUN | Script exists (`package.json`); not executed. |
| `npm run content:import -- --help` | NOT RUN | Script exists (`package.json` scripts.content:import). |
| `npm run data:export` | NOT RUN | Script exists; not run (instruction forbids running data export). |

### Build route table
- UNVERIFIED/INCOMPLETE: Turbopack build completed, but "First Load JS" route-size table was not captured from build output in this audit. Last captured lines show static/SSG/dynamic markers including `/sitemap.xml`, `/telegram`, `/terms`, `/youtube`, proxy middleware.

### Counts
- `'use client'` files under `app/` + `components/`: 58.
- `any` usage count (`: any|as any|<any>`, ts/tsx/js/mjs in app/components/lib/hooks/scripts): 1 (needs manual review; pattern count only).
- `console.*` count in app/components/lib: 13.
- `localStorage` reference count in app/components/lib/hooks: 114.
- TODO/FIXME/NEEDS_OWNER_VERIFICATION total (app/components/lib/scripts/content-inbox/docs): 51.
- NEEDS_OWNER_VERIFICATION occurrences: 40 (see Section 7 master list).
- Source files (ts/tsx/js/mjs/css in app/components/lib/hooks/scripts/tests, excluding node_modules/.next): 187.

### Secrets hygiene
- `.gitignore` covers env files: contains `.env*` and `!.env.example` (`.gitignore` lines shown by command). PASS.
- Tracked env files (`git ls-files` filtered): only `.env.example` tracked. PASS.
- Secret-pattern scan (`sk-`, `nvapi-`, `postgres://`, JWT-like `eyJ...`): matches found were in `db/*.json` notes content (e.g. "risk-bearing"/"task-oriented" text context) and not secret assignments/keys; no real secret value reported. UNVERIFIED-NO-SECRET-LEAK (manual spot-check recommended).

## 3. Per-prompt verification

### P00_HYGIENE
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | Secrets audit result | DONE-UNTESTED | `.gitignore` has `.env*` and `!.env.example`; `git ls-files` shows only `.env.example`; rg secret-pattern scan returned content false positives in `db/*.json`, not env secrets. | No deep secret scanner (gitleaks/trufflehog) run. |
| 2 | Stable versions | DONE-VERIFIED | `npm ls react next tailwindcss --depth=0` => next 16.5.3, react 19.3.1, tailwindcss 4.3.0. | "Stable" is relative; versions are concrete. |
| 3 | npm audit table | DONE-VERIFIED | `npm audit --omit=dev` exit 1: 4 moderate via css-what chain (cheerio-select/cheerio/css-select). | Vulnerabilities remain. |
| 4 | vercel.json no python step | UNVERIFIED | `vercel.json` not inspected in this audit. | Need to confirm. |
| 5 | public/pyq-data committed | PARTIAL | `public/pyq-data/meta.json` modified in worktree (`git status`); large json files exist (`chemistry.json` 8463907 etc). | Dirty/uncommitted state; commit status unclear. |
| 6 | .env.example complete | PARTIAL | `.env.example` includes Supabase/NVIDIA/Upstash/admin/DB/site. Code also uses `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` (`app/components/Analytics.tsx:32`, `app/privacy/page.tsx:36`). | Missing `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`; premium-waitlist also mentions `CRAZY_LEARNERS_DATABASE_URL` in comment (`app/api/premium-waitlist/route.ts:26`) but not listed. |
| 7 | typecheck script | DONE-VERIFIED | `package.json` scripts include `"typecheck":"tsc --noEmit"`. | None. |
| 8 | manifest icons exist | UNVERIFIED | Manifest/icons not inspected. | Need file check. |
| 9 | app name consistent | UNVERIFIED | Not audited. |  |
| 10 | lint 0 warnings | BROKEN | `npm run lint` => 0 errors, 11 warnings. | Warnings remain. |
| 11 | README quality | UNVERIFIED | README not reviewed. |  |
| 12 | unused files inventory | UNVERIFIED | Not fully inventoried. |  |

Overall: **PARTIAL**. Owner manual test: run clean clone CI commands and confirm no warnings and env template matches every runtime env var.

P00 report claims check (`docs/reports/PHASE0_HARDENING_REPORT.md`): not revalidated line-by-line except env/lint/audit findings above.

### P01_TRUST
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | FullScreenLoader removed | UNVERIFIED | Not specifically searched. | Needs rg for FullScreenLoader. |
| 2 | Homepage subject cards -> exact 12 mapping | PARTIAL | `app/page.tsx` track cards show JEE: Physics/Chemistry/Mathematics -> `/practice?subject=physics|chemistry|mathematics` (lines ~61-63); NEET includes Biology `/practice?subject=biology`, Chemistry/NCERT Biology link; Boards/Foundation cards present (lines ~81-104). | Did not enumerate all 12 as a single exact acceptance table; runtime click-through not executed. |
| 3 | No Class 12 paper on Foundation/Boards | UNVERIFIED | No runtime/content audit performed. | Need data/page check. |
| 4 | Removed misleading claims | UNVERIFIED | Not fully grepped for all phrases. | Needs rg for listed phrases. |
| 5 | Doubts labels/disclaimer/429 fallback | PARTIAL | `/api/doubts` has Zod + rate limit/timeout handling (`app/api/doubts/route.ts` visible). Runtime invalid-input probe returned 400. | 429 UI fallback not runtime-tested. |
| 6 | Premium wording | UNVERIFIED | Not checked. |  |
| 7 | Dashboard/layout metadata truthful | UNVERIFIED | Not checked. |  |
| 8 | /discussion and /admin hidden from nav/sitemap/footer | PARTIAL | Admin server-side guarded (`app/admin/page.tsx` uses `isAdminUser()` + `notFound()`). Admin route runtime returned 404 anonymous. | /discussion nav/sitemap/footer not fully checked. |
| 9 | ExternalLink component used / raw anchor leftovers | UNVERIFIED | Not counted. |  |
| 10 | Privacy accuracy vs network calls | PARTIAL | Privacy updated for sync/analytics (`app/privacy/page.tsx:34-39`). Analytics only when env set (`app/components/Analytics.tsx`). | No full network-call inventory completed. |
| 11 | robots.ts | UNVERIFIED | Not inspected. |  |

Overall: **PARTIAL**.

### P02_SECURITY
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | Rate-limit module + no fail-open in prod when misconfigured | DONE-VERIFIED (code) | `lib/rate-limit.ts`: `isRateLimitConfigured()` requires both Upstash vars; when unconfigured returns `success:true, configured:false`; on limiter error returns `success: process.env.NODE_ENV !== 'production'` (fail closed in prod). | Runtime prod env behavior not executed. |
| 2 | Zod validation on API routes | PARTIAL | Confirmed in `app/api/pdf-proxy/route.ts` (`QuerySchema`), `app/api/doubts/route.ts` imports zod/rate limit, `app/api/log/route.ts` strict schema. | Did not enumerate every API route schema. |
| 3 | LLM timeout/AbortController/upstream errors not leaked | UNVERIFIED | Not traced in doubts/cbt-analysis. | Needs code trace. |
| 4 | Client 429 handling | UNVERIFIED | Not runtime-tested. |  |
| 5 | pdf-proxy SSRF protections | DONE-VERIFIED (code+probe) | `app/api/pdf-proxy/route.ts`: https only, rejects userinfo, rejects private/local/IP literals, allowlist host+path prefix, manual redirect with revalidation, content-type PDF check, %PDF- magic check, 40MB limit, 429 when limited. Runtime: `http://example.com` => 400 invalid_input; `https://127.0.0.1/test.pdf` => 403 url_not_allowed. | No redirect-to-disallowed-host runtime test. |
| 6 | /admin server-side guard | DONE-VERIFIED | `app/admin/page.tsx` async server component calls `isAdminUser()` then `notFound()`; `lib/admin-guard.ts` returns false unless Supabase env + allowlist configured and user matches. Runtime anonymous `/admin` => 404. | None. |
| 7 | Security headers + CSP report-only | UNVERIFIED | `next.config.ts` not inspected. |  |
| 8 | Sanitizer on dangerouslySetInnerHTML | PARTIAL | `RichContent.tsx` and `MathText.tsx` use `sanitizeHtml()` before `dangerouslySetInnerHTML` (`components/RichContent.tsx:6,74,80`; `app/components/MathText.tsx:6,66,69`). Other dangerouslySetInnerHTML usages are JSON-LD scripts in app pages and layout (`app/layout.tsx:122`, exam/blog/notes pages). | JSON-LD uses raw JSON.stringify (normal pattern) but should be reviewed for untrusted input. |

Overall: **DONE-UNTESTED** (controls present; limited runtime proof).

### P03_SCORING
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | lib/scoring exists, schemes, pure functions | DONE-VERIFIED | `lib/scoring/schemes.ts`, `lib/scoring/score.ts`, tests under `lib/scoring/__tests__` referenced by passing suite. |  |
| 2 | No duplicate scoring formulas remain | PARTIAL | Scoring used by CBT (`components/CbtWindow.tsx:9/226/452/522/646`, `app/cbt/CBTClient.tsx:45/1610`). Remaining `-1/4` literals appear in schemes/blueprints/tests and review UI status labels. | No full duplicate-formula audit. |
| 3 | Numerical parsing edge cases | UNVERIFIED | Not executed via node/vitest script. |  |
| 4 | Unkeyed excluded from max marks | DONE-UNTESTED | Code/tests implied by P03 report and test suite; not traced in this audit. |  |
| 5 | Advanced self-check only | DONE-UNTESTED | Scheme has `scoring:'self-check'` NEEDS_OWNER_VERIFICATION (`lib/scoring/schemes.ts:87-89`). |  |
| 6 | Vitest count/coverage for lib/scoring | PARTIAL | Full suite: 14 files/112 tests passed. Coverage not rerun with report. | Coverage number not captured now. |
| 7 | scripts/score-smoke | UNVERIFIED | Not checked. |  |

Overall: **DONE-VERIFIED** (core engine/tests present and passing).

### P04_CBT_RESUME
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | Shared hook used by BOTH CBTClient and CbtWindow | PARTIAL/BROKEN (acceptance) | `components/CbtWindow.tsx` imports/uses `useCbtSession` (`components/CbtWindow.tsx:11,173,395`). `app/cbt/CBTClient.tsx` has no `useCbtSession` match (rg returned only CbtWindow). | CBTClient does not use shared hook. |
| 2 | Deadline-based timer, visibilitychange | DONE-UNTESTED | Prior report claimed; CbtWindow uses session hook; not fully traced in CBTClient. |  |
| 3 | Autosave debounce + pagehide | UNVERIFIED | Not traced. |  |
| 4 | Resume modal/frozen order | UNVERIFIED | Not traced. |  |
| 5 | Beforeunload guard | UNVERIFIED | Not traced. |  |
| 6 | Per-question time tracking written to attempts | UNVERIFIED | Not traced to recordAttempts payload. |  |
| 7 | Submit idempotency | UNVERIFIED | Claimed in P04 report. |  |
| 8 | Tests | PARTIAL | Full suite passes; P04-specific tests not isolated. |  |

Overall: **PARTIAL**.

### P05_BACKUP
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | export/import/merge/undo implemented | DONE-UNTESTED | `lib/backup.ts` exists; includes SRS key/merge support (`SRS_KEY`, `readSrs`, `mergeSrs`, applyImport writes SRS). | Not runtime-exercised. |
| 2 | zod validation and size limits | UNVERIFIED | Not inspected in detail. |  |
| 3 | migration v0->v1 study-store | UNVERIFIED | Not inspected in detail. |  |
| 4 | Settings UI present | PARTIAL | `app/(dashboard)/settings/page.tsx` modified; import/export/reset logic present (imports exportAll/applyImport etc). | Lint warns `LanguageSwitcher`/`SyncSettingsCard` unused in settings page (lines 5,8). |
| 5 | Backup nudge | PARTIAL | Dashboard references `readBackupMeta/writeBackupMeta` and nudge logic. | Not UI-tested. |
| 6 | round-trip tests pass | PARTIAL | `lib/backup.test.ts` in suite; full tests pass. |  |
| 7 | key coverage/orphans | PARTIAL | LocalStorage keys observed include study/practice/cbt history/candidate/session/srs/manual/srs-limits/sync/backup/undo/pwa/dpdp/lang. Backup includes study/practice/cbtHistory/settings/srs (code). | `cl-daily-challenge-v1`, `cl-flashcards-manual-v1`, `cl-srs-limits-v1`, `cl-lang`, `cl-theme`, `cl-pwa-*`, `dpdp_consent`, `cl-cbt-candidate-v1`, CBT session keys not clearly covered by backup/sync. |

Overall: **DONE-UNTESTED**.

### P06_FOUNDATION
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | dataset schema extension | PARTIAL | P06 report exists; code not fully re-audited. |  |
| 2 | /api/questions filters+pagination caps | UNVERIFIED | Not runtime-called. |  |
| 3 | importer + templates + validation | PARTIAL | `scripts/import-questions.mjs` exists; content-inbox templates exist on disk? (untracked? not checked). | No dry-run executed. |
| 4 | NCERT catalog additions with exactCodeVerified flags | DONE-VERIFIED (code) | `lib/catalog.ts` has many Foundation entries with `exactCodeVerified:false` and `NEEDS_OWNER_VERIFICATION` notes (lines 27-44). | Owner verification needed. |
| 5 | /foundation page + practice filters + empty states | UNVERIFIED | Not inspected. |  |
| 6 | no fake/sample questions shipped | PARTIAL | rg for NEEDS_OWNER_VERIFICATION shows sample refs in reports/templates only; no public sample scan performed. | Needs rg for "SAMPLE - delete" in public/data. |

Overall: **PARTIAL**.

### P07_PERF
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | fonts count/weights | UNVERIFIED | Layout not fully reviewed for fonts. |  |
| 2 | dynamic imports for heavy deps | UNVERIFIED | Not audited. |  |
| 3 | limit=all usage remaining | UNVERIFIED | Not rg'd. |  |
| 4 | image optimization status | PARTIAL | Large images in public: `students_group_study.png` 477613, `student_study_hero.png` 435177, `logo.png` 402175 (>150KB). | Still large. |
| 5 | use client count before/after | PARTIAL | Current count 58. Baseline not established. |  |
| 6 | First Load JS per route table | UNVERIFIED | Build completed but no First Load JS table captured. |  |
| 7 | perf:check script behavior | UNVERIFIED | Script exists in package.json. |  |

Overall: **PARTIAL**.

### P08_PWA
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | SW source/build output exists | PARTIAL | `app/sw.ts` and `scripts/build-sw.mjs` referenced by build script; `npm run build` completed. | Did not confirm generated `public/sw.js`/`.next` artifact. |
| 2 | registered only in production | UNVERIFIED | Not traced. |  |
| 3 | caching rules/sensitive APIs never cached | UNVERIFIED | Not traced. |  |
| 4 | /offline page | DONE-VERIFIED (smoke-level) | `/offline` route exists (e2e tests target it); build completed. | Runtime not manually loaded. |
| 5 | manifest/icons/shortcuts | UNVERIFIED | Not inspected. |  |
| 6 | install prompt/update toast blocked during active CBT | UNVERIFIED | PWA manager exists (`app/components/PwaManager.tsx`). |  |
| 7 | download for offline / storage page | UNVERIFIED | Not inspected. |  |

Overall: **DONE-UNTESTED**.

### P09_I18N
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | lib/i18n files and key parity tests | PARTIAL | i18n files referenced (`lib/i18n/*` imports seen); full test suite passes. | Key parity test not isolated. |
| 2 | untranslated/hardcoded strings | PARTIAL | Lint warning shows unused `useT` in `app/components/SiteHeader.tsx:32`; settings has unused i18n-related imports. | Likely untranslated areas remain. |
| 3 | language persistence | UNVERIFIED | LocalStorage keys `cl-lang` / `cl-lang-nudge-dismissed` observed. |  |
| 4 | html lang | UNVERIFIED | Layout currently shows hardcoded `lang="en-IN"` (`app/layout.tsx:98`) despite earlier P09 claim. | Possible regression. |
| 5 | Devanagari font conditional | UNVERIFIED | Not checked. |  |
| 6 | 20 proofreading strings | UNVERIFIED | Not found in this audit. |  |

Overall: **PARTIAL**.

### P10_EXAMS_NOTICES
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | exam-dates registry + validator in prebuild | DONE-VERIFIED | `lib/exam-dates.ts` exists; `package.json` has `"prebuild":"node scripts/validate-exam-dates.mjs"` and build passed. |  |
| 2 | countdown component states | UNVERIFIED | Not traced. |  |
| 3 | no leftover hardcoded dates | UNVERIFIED | Not rg'd. |  |
| 4 | notices API caching/stale/fallback | UNVERIFIED | Not inspected. |  |
| 5 | announcements UI fetchedAt/source | UNVERIFIED | Not inspected. |  |
| 6 | Telegram count handling | UNVERIFIED | Not inspected. |  |
| 7 | registry entries status/source/lastVerified | DONE-VERIFIED | `lib/exam-dates.ts` lines 19-65 show 5 entries all `status:'unannounced'`, sourceUrl present, `lastVerified:'2026-12-21'`, notes NEEDS_OWNER_VERIFICATION. | Dates still unverified placeholders. |

Overall: **PARTIAL**.

### P11_NEET
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | biology in enums/filters/planner mapping | PARTIAL | `app/page.tsx` NEET cards include Biology -> `/practice?subject=biology`; P11 commit exists. | Full enum/planner mapping not audited. |
| 2 | NEET blueprint config marked NEEDS_OWNER_VERIFICATION | DONE-VERIFIED | `lib/cbt/blueprints.ts:23,33,50,62` shows NEET blueprint + NEEDS_OWNER_VERIFICATION comment and +4/-1 marking. `lib/scoring/schemes.ts:146-160` also marked NEEDS_OWNER_VERIFICATION. |  |
| 3 | shortage handling UI | PARTIAL | `app/cbt/CBTClient.tsx` contains NEEDS_OWNER_VERIFICATION strings near blueprint UI (lines ~796, 993 by rg). | Runtime behavior not tested. |
| 4 | importer NEET fields | UNVERIFIED | Not traced. |  |
| 5 | tests | PARTIAL | full suite passes. |  |
| 6 | no fabricated NEET questions | UNVERIFIED | No public dataset scan for fabricated NEET rows performed. |  |

Overall: **PARTIAL**.

### P12_REFACTOR
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | characterization tests exist/pass | PARTIAL | `tests/cbt-engine.characterization.test.ts` exists untracked in worktree; full test suite passed. | Untracked/not committed on current branch. |
| 2 | file size table before/after | UNVERIFIED | Not produced. |  |
| 3 | CbtEngine shared by both entry points | BROKEN/PARTIAL | `refactor/cbt-engine-split` branch exists but not merged; `components/CbtWindow.tsx` uses `useCbtSession`, `app/cbt/CBTClient.tsx` does not. `lib/cbt/engine.ts` exists untracked. | Acceptance not met on current branch. |
| 4 | dead code cleanup | UNVERIFIED | No knip/ts-prune run. |  |
| 5 | any count before/after | PARTIAL | current `any` pattern count 1. | No baseline comparison. |
| 6 | ARCHITECTURE.md accuracy | UNVERIFIED | Not checked. |  |

Overall: **PARTIAL**.

### P13_SYNC
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | migration SQL with RLS/constraints | DONE-UNTESTED (file exists) | `supabase/migrations/001_user_data.sql` exists (untracked list earlier showed migration path? and commit f156bc8 added migration). Not inspected line-by-line in this pass. | Not executed/validated. |
| 2 | sync engine merge/offline queue/initial dialog | PARTIAL | `lib/sync/engine.ts` exists; exports `SYNC_*` keys and localStorage usage. | Logic not fully traced. |
| 3 | UI hidden when Supabase env missing | PARTIAL | `lib/sync/engine.ts:44` checks both Supabase env vars. | UI runtime not verified. |
| 4 | privacy page updated | DONE-VERIFIED | `app/privacy/page.tsx` includes optional cloud sync section. |  |
| 5 | tests with mocked client | PARTIAL | full suite passes; specific sync tests not isolated. |  |
| 6 | docs/SYNC.md | UNVERIFIED | Not checked. |  |

Overall: **DONE-UNTESTED**.

### P14_REVISION
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | weak-topic engine | DONE-VERIFIED | `lib/revision/weak-topics.ts` exists and has pure decay/mastery functions; test `lib/revision/weak-topics.test.ts` exists; suite passes. |  |
| 2 | dashboard "what to study next" | PARTIAL | `app/(dashboard)/dashboard/DashboardClient.tsx` imports mastery/srs/streak and builds recommendations (seen). | UI not runtime-tested. |
| 3 | SRS + flashcards | DONE-UNTESTED | `lib/revision/srs.ts`, `FlashcardsClient.tsx`, `FlashcardsExtrasClient.tsx`, `lib/revision/flashcard-store.ts` exist. | Runtime not tested. |
| 4 | daily challenge | PARTIAL | `lib/revision/daily-challenge.ts` exists; `/challenges` has client (files changed in commit). | Not runtime-tested. |
| 5 | streak freeze IST/migration | DONE-UNTESTED | `lib/revision/streak.ts` exists; `lib/practice/store.ts` uses `getISTDayKey/applyStreakActivity`. | Manual day-boundary test not run. |
| 6 | planner suggestions user-click only | PARTIAL | Dashboard code shows `Add to planner` action button (from earlier inspection). |  |
| 7 | tests | DONE-VERIFIED | suite includes revision tests; 14 files/112 tests pass. |  |

Overall: **DONE-VERIFIED**.

### P15_CI
| # | Requirement | Status | Evidence | Gap/bug |
|---|---|---|---|---|
| 1 | GitHub Actions workflows | DONE-VERIFIED (files) | `.github/workflows/ci.yml` and `.github/workflows/audit.yml` exist (current branch commit). | Not executed in GitHub/act. |
| 2 | Playwright smoke tests | PARTIAL | `tests/e2e/smoke.spec.ts`, `tests/e2e/a11y.spec.ts`, `playwright.config.ts` exist. | Not run locally; browser binaries not installed. |
| 3 | error reporter + /api/log | DONE-VERIFIED (code) | `components/ClientErrorReporter.tsx`, `app/api/log/route.ts` (zod, 4KB size cap, in-memory rate limit, sanitization), `app/error.tsx` with reload/copy error id. | No runtime POST test. |
| 4 | analytics privacy-friendly | DONE-VERIFIED (code) | `app/components/Analytics.tsx` loads Plausible only when `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` set; tracks 4 named events only; privacy page updated. | Missing env var in `.env.example`. |
| 5 | axe on 6 pages | PARTIAL | `tests/e2e/a11y.spec.ts` exists for 6 pages. | Not executed. |
| 6 | SEO pass | PARTIAL | Layout has canonical alternates (`app/layout.tsx:43-46`), sitemap adjusted (`app/sitemap.ts`), not-found exists. | No built-HTML canonical/JSON-LD inspection. |
| 7 | LAUNCH_CHECKLIST.md | DONE-VERIFIED | `docs/LAUNCH_CHECKLIST.md` exists. | Content completeness not fully audited. |

Overall: **PARTIAL**.

## 4. Cross-cutting findings

### A. Regression hunt (code-trace)

| Flow | Status | Evidence |
|---|---|---|
| First visit / homepage | RISK | `app/page.tsx` renders tracks/cards; build passes but worktree dirty and layout/lang hardcoded `en-IN`. |
| Choose track | RISK | Track state in `app/page.tsx` (`activeTrack`, track cards). Not runtime-clicked. |
| Open notes chapter | RISK | Notes routes exist in build/sitemap; no e2e run. |
| Open NCERT reader | RISK | PDF proxy guarded (code+probe). Reader UI not runtime-tested. |
| Start practice | RISK | `/practice` route exists; question API not runtime-tested. |
| Answer + submit practice | RISK | practice store/recording code changed recently; no e2e. |
| Start CBT | RISK | CBT route exists; CBTClient large/modified. |
| Refresh mid-CBT | RISK | CbtWindow has useCbtSession resume; CBTClient lacks shared hook usage. |
| View result analysis | RISK | not traced. |
| Bookmark a question | RISK | store methods exist. |
| Review mistakes | RISK | review-mistakes page exists (untracked/modified state present). |
| Change language | RISK | i18n keys exist; header uses unused `useT` warning; layout lang hardcoded. |
| Export backup | RISK | settings uses exportAll/trackEvent; no UI runtime test. |
| Ask a doubt | WORKS (partial probe) | `/api/doubts` invalid input returned 400 in prod server probe. |
| Install/offline | RISK | SW/PWA files exist; no runtime test. |

### B. Data integrity (localStorage keys)

| Key | Owner module (evidence) | Versioned | Backup (P05) | Sync (P13) | Reset | Risk |
|---|---|---:|---:|---:|---:|---|
| `cl-study-state-v1` | `lib/study-store.ts`, `lib/backup.ts` | yes (v1) | yes | yes | settings reset clears some keys | core |
| `cl-practice-v1` | `lib/practice/constants.ts`, backup/sync | yes | yes | yes | reset clears | core |
| `cl-cbt-history-v1` | `lib/cbt-analysis.ts`, backup/sync | unversioned array | yes | yes | reset clears | medium |
| `cl-cbt-candidate-v1` | `lib/cbt-analysis.ts` | no | no | no | reset removes | orphan-ish |
| `cl-cbt-session:*` / `cl-cbt-session-index:v1` | `lib/cbt-session.ts` | v1 in session | no (by design) | no | cleared by session flow | expected |
| `cl-srs-v1` | `lib/revision/srs.ts`, flashcards, backup | v1/legacy normalized | yes (added) | no in user_data engine; separate srs-sync exists | not shown in reset | orphan risk |
| `cl-srs-v1:synced-for` | `app/(dashboard)/flashcards/FlashcardsClient.tsx` | no | no | n/a | no | orphan |
| `cl-flashcards-manual-v1` | `lib/revision/flashcard-store.ts` | v1 name only | no | no | no | orphan |
| `cl-srs-limits-v1` | `app/(dashboard)/flashcards/FlashcardsExtrasClient.tsx` | no | no | no | no | minor |
| `cl-daily-challenge-v1` | `lib/revision/daily-challenge.ts` | yes | no | no | no | orphan |
| `cl-backup-meta-v1` | `lib/backup.ts` | no | n/a | no | no | minor |
| `cl-undo-v1` | `lib/backup.ts` | snapshot | n/a | no | cleared on restore flow | ok |
| `cl-sync-*` | `lib/sync/engine.ts` | mixed | no | n/a | no | minor |
| `cl-lang` / `cl-lang-nudge-dismissed` | i18n/PWA manager | no | settings only theme in backup | settings partial | no | orphan |
| `cl-theme` | next-themes (`app/layout.tsx`) | no | settings includes theme key | settings partial | no | ok |
| `cl-pwa-install-dismissed-at`, `cl-pwa-visit-count` | `lib/pwa/helpers.ts` | no | no | no | no | minor |
| `dpdp_consent` | `app/components/DPDPBanner.tsx` | no | no | no | no | minor |

### C. Network inventory (high level, incomplete)
- Client/server external hosts evidenced: `ncert.nic.in/www.ncert.nic.in`, `raw.githubusercontent.com`, `jeeadv.ac.in`, `cbseacademic.nic.in`, `www.nios.ac.in` (pdf proxy allowlist); `https://plausible.io/js/script.js` when env set (Analytics); Supabase project host when configured (`NEXT_PUBLIC_SUPABASE_URL`); Upstash Redis endpoint when configured; Telegram/NTA/AI providers via server routes (not fully enumerated). Privacy page mentions Supabase sync/login, AI usage, waitlist, public notice fetching, analytics when configured. Disclosure likely incomplete for all third-party catalog links and Plausible host details.

### D. Env var matrix (observed)

| Env var | Where used | Required? | Missing effect (prod/dev) |
|---|---|---:|---|
| `NEXT_PUBLIC_SITE_URL` | scripts/metadata (per .env.example) | optional | fallback URL behavior |
| `NEXT_PUBLIC_SUPABASE_URL` | supabase client/server/middleware/admin-guard/sync/srs-sync | optional | guest-only/auth/sync disabled |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | same | optional | same |
| `NVIDIA_API_KEY` | `/api/doubts`, `/api/cbt-analysis` | optional | AI unavailable/fallback |
| `NVIDIA_MODEL` | doubts/cbt-analysis | optional | default model used |
| `OPENROUTER_API_KEY`, `GROQ_API_KEY` | local scripts (per .env.example) | optional | scripts only |
| `UPSTASH_REDIS_REST_URL/TOKEN` | `lib/rate-limit.ts` | optional but recommended | prod AI endpoints should fail closed when unconfigured; non-AI limiters become unconfigured |
| `ADMIN_USER_IDS/EMAILS` | `lib/admin-guard.ts` | optional | `/admin` returns 404 |
| `DATABASE_URL/POSTGRES_URL/POSTGRES_PRISMA_URL/NEON_DATABASE_URL/DATABASE_URL_UNPOOLED` | premium waitlist route | optional | waitlist server storage disabled |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | `app/components/Analytics.tsx`, privacy page | optional | no analytics script; **missing from .env.example** |

### E. Error handling
- `app/api/pdf-proxy/route.ts` has explicit catches returning JSON 502 and cancel on stream errors (acceptable).
- `lib/rate-limit.ts` catches limiter backend errors and fails closed in production, open in dev (acceptable by design).
- `components/ClientErrorReporter.tsx` and Analytics swallow reporting errors (`catch {}` / `.catch(()=>{})`) - acceptable for telemetry/non-critical.
- Full empty-catch inventory not completed.

### F. Accessibility spot check
- Skip link added in `app/layout.tsx` (`Skip to content`, focus styles, `#main-content`).
- `app/error.tsx` provides labeled buttons.
- `SiteHeader.tsx` has unused `useT` warning (possible i18n/accessibility inconsistency). Full icon-only button label audit not completed.

### G. Content/legal risks
- External catalog domains include NCERT/CBSE/NTA/JEE Adv/NIOS/raw.githubusercontent and other catalog links (not fully classified in this pass).
- Large binary assets in public: `logo.png` (402KB), `student_study_hero.png` (435KB), `students_group_study.png` (477KB), and very large pyq JSON datasets (7.9-8.5MB each).
- Affiliate/commercial links not audited.

### H. Performance reality check
- UNVERIFIED from build table (no First Load JS table captured). Largest public payloads are `public/pyq-data/*.json` (8MB class). Risk for low-bandwidth/mobile.

### I. Mobile 360px risk
- UNVERIFIED code-level audit. No 360px runtime/e2e pass executed.

## 5. FAILED / BROKEN / FAKE ITEMS

| # | Item | Prompt | Severity | Evidence | Why it matters to students | Suggested fix | Effort |
|---|---|---|---|---|---|---|---|
| 1 | CBT shared resume hook not applied to both entry points | P04/P12 | High | `components/CbtWindow.tsx` uses `useCbtSession`; `app/cbt/CBTClient.tsx` has no `useCbtSession` usage (rg). | Refresh/resume behavior may differ between CBT flows, risking lost progress. | Refactor CBTClient to shared hook/engine; add e2e resume test. | M |
| 2 | Lint not clean (11 warnings) | P00/P15 | Medium | `npm run lint` exit 0 but 11 warnings including unused vars in settings/SiteHeader/smoke leftovers. | Signals drift; CI may later enforce zero-warning and fail. | Fix/remove unused imports/vars or adjust code. | S |
| 3 | `.env.example` incomplete for analytics domain | P15/P00 | Medium | `app/components/Analytics.tsx:32` uses `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`; privacy mentions it; `.env.example` lacks it. | Owner may think analytics is broken/misconfigured; deploy confusion. | Add env var to `.env.example` and docs. | S |
| 4 | Dirty/unmerged prompt-branch state | All | High | `git status` shows many modified/untracked files; current branch contains mixed commits; many prompt branches exist. | Hard to know what is actually deployable; regressions likely. | Consolidate via reviewed PRs/merge order, clean worktree, remove unrelated files. | L |
| 5 | Backup/sync coverage incomplete for some keys | P05/P13/P14 | Medium | localStorage inventory shows `cl-daily-challenge-v1`, `cl-flashcards-manual-v1`, `cl-srs-limits-v1`, `cl-lang`, `cl-pwa-*`, `dpdp_consent`, `cl-cbt-candidate-v1` not in backup/sync. | Users can lose settings/cards/challenge state on device reset. | Document exclusions or include with versioned schemas. | M |
| 6 | E2E/axe not executed locally | P15 | Medium | No Playwright run; browsers not installed. | CI may fail; accessibility/security regressions unknown. | Install browsers in CI/local and run suite. | S |
| 7 | Build route-size evidence missing | P07/P15 | Low | Build passed but First Load JS table not captured. | Perf regressions can hide. | Capture full build output in CI artifact/log. | S |

## 6. Things that look done but are only UNVERIFIED

1. **CBT refresh/resume end-to-end (P04)**
   - Start `/cbt` (or CbtWindow flow), answer 2-3 questions, mark one for review.
   - Refresh page hard.
   - Confirm resume prompt appears and timer/answers/marks restore.
   - Wait 1-2 min, reopen, confirm timer reduced.
   - Submit and refresh result; confirm no duplicate history entry.

2. **PDF proxy SSRF/redirect safety (P02)**
   - Call `/api/pdf-proxy?url=http://example.com` (expect reject).
   - Call `/api/pdf-proxy?url=https://127.0.0.1/x.pdf` (expect reject).
   - Call allowed NCERT/CBSE URL and confirm PDF renders.
   - Call an allowlisted host path that redirects to disallowed host (expect reject).
   - Confirm non-PDF content type is rejected.

3. **Rate limiting prod behavior (P02)**
   - Set Upstash env vars in staging and hit `/api/doubts` >4/min.
   - Confirm 429 JSON response.
   - Confirm UI shows friendly rate-limit message.
   - Remove Upstash vars in production-mode deployment and confirm AI endpoints fail closed.
   - Confirm dev mode remains usable as designed.

4. **PWA offline/install/update (P08)**
   - Build/start production, load app once online.
   - In DevTools, go offline and open `/offline`, previously opened notes, planner.
   - Confirm AI actions show internet-needed state.
   - Trigger SW update and confirm no forced reload during active CBT.
   - Verify install prompt appears after 2nd visit and respects dismissal.

5. **Backup/restore/sync real flow (P05/P13)**
   - Create study/practice/SRS/manual card data.
   - Export backup, reset, import replace, verify restore.
   - Import merge and verify no duplicates/loss.
   - Enable Supabase sync on two browsers, choose merge/cloud/local and verify no data loss.

## 7. NEEDS_OWNER_VERIFICATION master list

| Item | File:line | Official source to check |
|---|---|---|
| JEE Main Session 1 (next) unannounced | `lib/exam-dates.ts:27` | https://jeemain.nta.ac.in/ (official NTA bulletin) |
| JEE Main Session 2 (next) unannounced | `lib/exam-dates.ts:36` | https://jeemain.nta.ac.in/ |
| JEE Advanced next session unannounced | `lib/exam-dates.ts:45` | https://jeeadv.ac.in/ |
| NEET UG next session unannounced | `lib/exam-dates.ts:54` | https://neet.nta.nic.in/ |
| CBSE boards next session unannounced | `lib/exam-dates.ts:63` | https://www.cbse.gov.in/ |
| JEE Main numerical negative marking policy | `lib/scoring/schemes.ts:41`, `lib/scoring/schemes.ts:47` | NTA JEE Main information bulletin for target year/session |
| JEE Advanced self-check/no invented official scoring | `lib/scoring/schemes.ts:88` | Official JEE Advanced marking scheme for that paper |
| NEET marking/section/choice structure | `lib/scoring/schemes.ts:146`, `lib/cbt/blueprints.ts:23`, `app/cbt/CBTClient.tsx:796,993` | Latest NTA NEET UG information bulletin |
| NCERT Class 9 History code/chapters | `lib/catalog.ts:27` | https://ncert.nic.in/textbook.php |
| NCERT Class 9 Geography code/chapters | `lib/catalog.ts:28` | https://ncert.nic.in/textbook.php |
| NCERT Class 9 Pol Sci code/chapters | `lib/catalog.ts:29` | https://ncert.nic.in/textbook.php |
| NCERT Class 9 Economics code/chapters | `lib/catalog.ts:30` | https://ncert.nic.in/textbook.php |
| NCERT Class 10 History code/chapters | `lib/catalog.ts:33` | https://ncert.nic.in/textbook.php |
| NCERT Class 10 Geography code/chapters | `lib/catalog.ts:34` | https://ncert.nic.in/textbook.php |
| NCERT Class 10 Pol Sci code/chapters | `lib/catalog.ts:35` | https://ncert.nic.in/textbook.php |
| NCERT Class 10 Economics code/chapters | `lib/catalog.ts:36` | https://ncert.nic.in/textbook.php |
| NCERT Class 9 Hindi book/code/chapters | `lib/catalog.ts:39` | https://ncert.nic.in/textbook.php |
| NCERT Class 10 Hindi book/code/chapters | `lib/catalog.ts:40` | https://ncert.nic.in/textbook.php |
| NCERT Class 9 Sanskrit book/code/chapters | `lib/catalog.ts:41` | https://ncert.nic.in/textbook.php |
| NCERT Class 10 Sanskrit book/code/chapters | `lib/catalog.ts:42` | https://ncert.nic.in/textbook.php |
| NCERT Class 9 IT book/code/chapters | `lib/catalog.ts:43` | https://ncert.nic.in/textbook.php |
| NCERT Class 10 IT book/code/chapters | `lib/catalog.ts:44` | https://ncert.nic.in/textbook.php |
| Foundation scoring policy for class 9/10 | `docs/reports/FOUNDATION_CONTENT_PIPELINE_REPORT.md:140` | Owner/product decision + board pattern |
| Biology chapter-ID mapping vs NCERT names | `docs/reports/NEET_BIOLOGY_SUPPORT_REPORT.md:11` | NCERT Biology Class 11/12 TOC |

## 8. Regression risks introduced by the new work

- **Dirty worktree / mixed branches**: current branch has many unrelated modified/untracked files (`git status`); deploying from this state risks shipping unfinished or accidental changes.
- **CBT dual implementation**: CbtWindow has session hook but CBTClient does not; behavior may diverge and lose resume data in CBTClient path.
- **Language regression risk**: layout currently hardcodes `lang="en-IN"` (`app/layout.tsx:98`) while i18n exists; may break Hindi-first paint/SEO/accessibility claims.
- **Settings wiring**: lint shows unused `LanguageSwitcher` and `SyncSettingsCard` imports in settings page; sync/language controls may be missing from UI despite code existing.
- **LocalStorage key sprawl**: new keys (`cl-daily-challenge-v1`, `cl-flashcards-manual-v1`, `cl-srs-limits-v1`) are not in backup/sync/reset; users may lose data unexpectedly.
- **Analytics env mismatch**: code uses `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` but `.env.example` does not document it.
- **Large datasets/assets**: pyq JSON files ~8MB in public; large PNGs >150KB remain.
- **Rate limiter fallback behavior**: in dev unthrottled by design; in prod misconfiguration disables AI endpoints (safe) but could surprise.

## 9. Rollback/deploy safety

| Branch / area | Safe to deploy now? | Reason |
|---|---|---|
| `master` | Unknown (not audited as deploy candidate here) | Baseline not re-verified in this pass. |
| `ci/qa-monitoring-launch` (current) | **No** | Dirty worktree, mixed uncommitted changes, unmerged prompt branches, P12/P04 acceptance gaps. |
| `fix/security-hardening-api` | Maybe after cherry-pick/merge review | Security controls appear present, but not isolated on clean branch. |
| `feat/backup-restore`, `feat/optional-cloud-sync`, `feat/revision-guidance` | No (not individually validated) | Need clean merge + migration/UX tests. |
| `refactor/cbt-engine-split` | No | Not merged; no clear committed refactor result. |

Recommended merge order (if rebased/cleaned): P00 hygiene -> P01 trust -> P02 security -> P03 scoring -> P04 CBT resume -> P05 backup -> P06 foundation -> P07 perf -> P08 PWA -> P09 i18n -> P10 exam dates -> P11 NEET -> P12 refactor (or before P04) -> P13 sync -> P14 revision -> P15 CI. Only after each has clean tests and no dirty worktree.

## 10. Next steps roadmap

### Fix now (blockers before deploy)
- Clean worktree and split unrelated changes into reviewed commits/PRs. Acceptance: `git status --short` clean on release branch.
- Fix P04/P12 CBT inconsistency (CBTClient shared hook/engine). Acceptance: both entry points use same session engine; refresh-resume e2e passes.
- Fix settings/language wiring regressions (`LanguageSwitcher`/`SyncSettingsCard` unused warnings). Acceptance: controls visible and working.
- Add `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` to `.env.example`. Acceptance: env template matches code.

### This week
- Run Playwright + axe in CI/local with browsers. Acceptance: smoke + a11y suites green or skipped with documented reasons.
- Add backup/sync coverage decisions for daily challenge/manual flashcards/SRS limits/lang/pwa keys. Acceptance: documented and tested.
- Verify pdf-proxy redirect-to-disallowed-host case and rate-limit production behavior. Acceptance: automated tests.

### This month
- Resolve NEET/exam-date/NCERT code NEEDS_OWNER_VERIFICATION items with official sources.
- Reduce public payload size (pyq JSON/image optimization strategy). Acceptance: measurable route/data load reduction.
- Complete SEO metadata/JSON-LD validation on built pages.

### Later
- Refactor large CBT files and remove dead code with knip/ts-prune evidence.
- Add real device PWA/offline QA.

## 11. Ready-to-paste fix prompts (top 5)

### Fix Prompt 1 — CBT session unification
```text
TASK: Unify CBT resume/session behavior across app/cbt/CBTClient.tsx and components/CbtWindow.tsx.
- Use one shared session engine/hook (hooks/useCbtSession.ts + lib/cbt-session.ts).
- Ensure resume modal, frozen question order, deadline timer, autosave, beforeunload, per-question time, and idempotent submit work in BOTH entry points.
- Do not break existing SQP/curated flows.
ACCEPTANCE:
- Refresh mid-test restores answers/marks/current question/time remaining in both entry points.
- Submit creates exactly one history entry.
- Add/extend tests for both flows.
VERIFICATION:
- npm run lint
- npx tsc --noEmit
- npm test
- npm run build
REPORT: docs/reports/CBT_SESSION_UNIFY_FIX_REPORT.md
```

### Fix Prompt 2 — Clean release branch / worktree split
```text
TASK: Create a clean release branch from master and cherry-pick only reviewed prompt commits.
- No unrelated files (.env, tmp, local artifacts, unrelated docs).
- Ensure git status clean after commit.
- Resolve merge order: security/scoring/cbt/backup/foundation/perf/pwa/i18n/exams/neet/sync/revision/ci.
ACCEPTANCE:
- git status --short is empty.
- git log shows only intended commits.
- lint/type/test/build pass.
VERIFICATION:
- git status --short
- npm run lint
- npx tsc --noEmit
- npm test
- npm run build
REPORT: docs/reports/RELEASE_CONSOLIDATION_REPORT.md
```

### Fix Prompt 3 — env/docs parity
```text
TASK: Make .env.example, docs, and runtime env usage consistent.
- Add NEXT_PUBLIC_PLAUSIBLE_DOMAIN and any missing real env vars.
- Document required/optional and production behavior.
ACCEPTANCE:
- Every process.env usage is represented in .env.example or intentionally documented as script-only.
- No secrets added.
VERIFICATION:
- rg "process\.env\." app lib components scripts
- Compare against .env.example
- npm run lint && npx tsc --noEmit
REPORT: docs/reports/ENV_PARITY_FIX_REPORT.md
```

### Fix Prompt 4 — backup coverage for revision/PWA keys
```text
TASK: Define and implement backup/sync/reset coverage for localStorage keys.
- Include or explicitly exclude cl-daily-challenge-v1, cl-flashcards-manual-v1, cl-srs-limits-v1, cl-lang, cl-theme, cl-pwa-*.
- Add migration-safe schema handling.
ACCEPTANCE:
- Export/import round-trip preserves included keys.
- Exclusions documented in UI/report.
- No data loss for existing users.
VERIFICATION:
- npm test
- npm run lint
- npx tsc --noEmit
- npm run build
REPORT: docs/reports/BACKUP_COVERAGE_FIX_REPORT.md
```

### Fix Prompt 5 — CI e2e/axe execution
```text
TASK: Make Playwright smoke + axe suites runnable and green in CI.
- Ensure build/start/e2e commands work on CI.
- Install browsers.
- Fix any serious/critical axe violations on /, /practice, /cbt, /notes, /flashcards, /offline.
ACCEPTANCE:
- CI workflow passes.
- e2e results show pass/skip reasons.
- axe serious/critical = 0.
VERIFICATION:
- npm run lint
- npx tsc --noEmit
- npm test
- npm run build
- npm run test:e2e
REPORT: docs/reports/CI_E2E_A11Y_FIX_REPORT.md
```

## 12. Questions for the owner (max 10)

1. Which branch/commit is the intended deploy candidate (current `ci/qa-monitoring-launch` is dirty)?
2. Should AI endpoints be fully disabled in production when Upstash is missing (current code behavior) or allowed with another limiter?
3. Confirm official JEE Main numerical marking for the target years (scheme currently NEEDS_OWNER_VERIFICATION).
4. Confirm latest NEET UG section/choice structure and marking for the active bulletin year.
5. Confirm official NCERT book codes/chapters for the unverified Class 9/10 SST/Hindi/Sanskrit/IT entries.
6. Should daily challenge, manual flashcards, and SRS limits be included in backup/sync?
7. Is Plausible the final analytics provider and what is the production `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`?
8. Should `/admin` remain 404-by-default unless env allowlist is configured (current behavior)?
9. Are the 8MB+ `public/pyq-data/*.json` files intended to ship as public static assets long-term?
10. Which existing dirty/untracked files are intentional and which must be discarded before release?

## 13. Commands run

| Command | Exit | One-line outcome |
|---|---:|---|
| `git status --short` | 0 | Dirty worktree; many modified/untracked files. |
| `git branch --show-current` | 0 | `ci/qa-monitoring-launch`. |
| `git log --oneline -60` | 0 | Recent prompt commits visible. |
| `git branch --list` | 0 | Multiple prompt branches present. |
| `npm ls react next tailwindcss --depth=0` | 0 | next 16.5.3, react 19.3.1, tailwindcss 4.3.0. |
| `npm run lint` | 0 | 0 errors, 11 warnings. |
| `npx tsc --noEmit` | 0 | Passed. |
| `npm test` | 0 | 14 files passed, 112 tests passed. |
| `npm run build` | 0 | Passed (Turbopack build completed). |
| `npm audit --omit=dev` | 1 | 4 moderate vulnerabilities (css-what chain). |
| `rg` counts/searches (use client/any/console/localStorage/NEEDS_OWNER_VERIFICATION/env/dangerouslySetInnerHTML) | 0 | Evidence collected. |
| `Get-Content`/file inspections (routes, rate-limit, pdf-proxy, admin guard, sanitize, layout, privacy, exam-dates, blueprints, etc.) | 0 | Evidence collected. |
| `node -e` runtime probe against `next start -p 3011` | 0 | `/admin` 404, `/api/doubts` invalid => 400, pdf-proxy http=>400, private IP https=>403. |
| `Stop-Process -Id 25952 -Force` | 0 | Stopped temp prod server. |
| `npm ci` | NOT RUN | Skipped to avoid modifying node_modules/lock state. |
| Playwright e2e/axe | NOT RUN | Browsers not installed in session. |

### Failed command details (trimmed)

```text
npm audit --omit=dev (exit 1)
css-what 2.0.0 - 8.0.0 moderate
4 moderate severity vulnerabilities
fix available via `npm audit fix --force` (breaking: cheerio@0.22.0)
```

## 14. Appendix (key excerpts)

### 1) Rate limit fail-closed in prod (`lib/rate-limit.ts`)
```ts
export function isRateLimitConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
  );
}
...
  } catch {
    // Limiter backend failure: fail closed in production, open in development.
    console.error(`rate-limit: limiter error for ${kind}`);
    return { success: process.env.NODE_ENV !== 'production', configured: true };
  }
```

### 2) Admin server guard (`app/admin/page.tsx`)
```ts
export default async function AdminPage() {
  if (!(await isAdminUser())) {
    notFound();
  }
  return <AdminClient />;
}
```

### 3) Admin guard env/allowlist (`lib/admin-guard.ts`)
```ts
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return false;
  const adminIds = parseList(process.env.ADMIN_USER_IDS);
  const adminEmails = parseList(process.env.ADMIN_EMAILS);
  if (adminIds.length === 0 && adminEmails.length === 0) return false;
```

### 4) PDF proxy allowlist/SSRF checks (`app/api/pdf-proxy/route.ts`)
```ts
if (url.protocol !== 'https:') return { ok: false, status: 400, error: 'invalid_input' };
if (url.username || url.password) return { ok: false, status: 400, error: 'invalid_input' };
if (isPrivateOrLocalHost(url.hostname)) return { ok: false, status: 403, error: 'url_not_allowed' };
...
const allowed = ALLOWED_PREFIXES.some(
  (p) => url.hostname.toLowerCase() === p.host && url.pathname.toLowerCase().startsWith(p.pathPrefix.toLowerCase()),
);
```

### 5) Sanitized HTML rendering (`components/RichContent.tsx`)
```ts
import { sanitizeHtml } from "@/lib/sanitize-html";
...
const processed = useMemo(() => sanitizeHtml(withTableWrap), [withTableWrap]);
...
<div ... dangerouslySetInnerHTML={{ __html: processed }} />
```

### 6) Analytics gated by env (`app/components/Analytics.tsx`)
```ts
export function Analytics() {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  if (!domain) return null;
  return <Script defer data-domain={domain} src="https://plausible.io/js/script.js" strategy="afterInteractive" />;
}
```

### 7) Exam dates still unverified (`lib/exam-dates.ts`)
```ts
status: 'unannounced',
sourceUrl: 'https://jeemain.nta.ac.in/',
lastVerified: '2026-12-21',
note: 'NEEDS_OWNER_VERIFICATION: confirm next session dates from official NTA bulletin before marking official.',
```

### 8) CBTClient missing shared session hook evidence
```text
rg -n "useCbtSession|cbt-session" app/cbt/CBTClient.tsx components/CbtWindow.tsx
components/CbtWindow.tsx:11:import { useCbtSession } from "@/hooks/useCbtSession";
components/CbtWindow.tsx:12:import type { CbtSessionSource } from "@/lib/cbt-session";
components/CbtWindow.tsx:173:  const cbtSession = useCbtSession({
(no CBTClient match)
```
