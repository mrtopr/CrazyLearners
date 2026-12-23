# JEE Advanced 2023 + 2024 — official answer-key hunt + extraction update

*Probed 2026-12-10. Companion docs: `docs/JEE_ADVANCED_PIPELINE.md`,
`docs/JEE_ADVANCED_EXTRACTION.md`. Question PDFs in `.cache/jeeadv2324/`
(gitignored scratch). This task: find **official** 2023/2024 answer-key PDFs
(official domains only: `jeeadv.ac.in`, `iitg.ac.in`, `iitmadras.ac.in` /
`iitm.ac.in`, `iitkanpur.ac.in` / `iitk.ac.in`, other `*.iit.ac.in`);
extract **only if** keys are found on those domains and pairing validates.
`lib/catalog.ts` untouched.*

## TL;DR verdict

- **Keys found: NO for 2023, NO for 2024** (live official domains, probed
  2026-12-10 by Code-Mode `fetch` HEAD/GET and cross-checked with
  `node scripts/probe-jeeadv-papers.mjs` from this machine).
- **Papers written to `public/sqp/`: NONE.** No `adv2023p*.json` /
  `adv2024p*.json` written, and no `scripts/sqp-adv2324-catalog-lines.txt`
  created — the promotion gate (official keys + validated pairing) fails
  for all four papers. Fabricating keys from coaching/news mirrors was
  explicitly out of bounds and was not done.
- **Blocker: domain rotation.** The historical official key URLs
  (found via news articles quoting them — leads only, never used as a
  source) all return **404** today. `jeeadv.ac.in` is now the 2027 site
  (IIT Delhi) and its `documents/` folder serves the 2026 cycle only.
  The organising-IIT hosts are dead ends too: `jeeadv.iitm.ac.in` now
  meta-refreshes to UG Admissions, `jeeadv.iitg.ac.in` is a wildcard
  alias of the IIT Guwahati main site, and the `www.`/guessed
  subdomains do not resolve. The surviving official copies
  (`past_qps/2023_*`, `past_qps/2024_*`, English **and** Hindi) are
  **question-only** — 0 `Answer:` events in every file (verified §3).
- **False-positive guard:** `documents/p1_solutions_final.pdf` /
  `p2_solutions_final.pdf` on `jeeadv.ac.in` return 200 PDF, but they
  are the **2026** final keys (sizes 2,360,177 / 2,519,342 B — identical
  to `past_qps/2026_1_English.pdf` / `2026_2_English.pdf`). They must
  never be paired with 2023/2024 questions.

## 1. What was probed

### 1.1 Official listing pages (GET, hrefs extracted)

| URL | Status | Finding |
|---|---|---|
| `https://jeeadv.ac.in/archive.html` | 200 HTML (50,243 chars) | 73 unique hrefs; **only** `past_qps/*.pdf` (2007–2026) + AAT. **Zero** key/solution/`documents/` links. |
| `https://jeeadv.ac.in/` | 200 HTML | 2027 cycle home (IIT Delhi). |
| `https://jeeadv.ac.in/navbar.html` | 200 HTML | 20 menu links (`index`, `imp_dates`, `eligibility`, `foreign`, `syllabus`, `scribe`, `registration`, `regfee`, `aat_syllabus`, `aat_centre_list`, `certformats`, `information_brochure`, `press_releases`, `resources`, `admission_criteria`, `archive`, `reports`, `faq`, `contact` + `#`). No answer-key page. |
| `https://jeeadv.ac.in/imp_dates.html` | 200 HTML | Stale 2026 date table; no key links. |
| `https://jeeadv.ac.in/archives/past-question-papers.html` | **404** HTML | Search-index stale URL; not on today's host. |
| `https://jeeadv.ac.in/archives/jee-reports.html` | **404** HTML | Same. |
| `https://jeeadv.iitm.ac.in/` | 200 HTML (1,176 chars) | Meta-refresh → `https://ugadmissions.iitm.ac.in` (IIT Madras UG Admissions). The 2024 JEE site is gone. |
| `https://jeeadv.iitm.ac.in/archive.html` | **404** | — |
| `https://jeeadv.iitg.ac.in/` | 200 HTML (172,399 chars) | Returns the **IIT Guwahati main homepage** (title "Indian Institute of Technology Guwahati", wildcard alias — also identical at `https://iitg.ac.in/` and `https://www.iitg.ac.in/`). No JEE documents. One href `http://www.jeeadv.ac.in/` (dead, see below). |
| `https://jeeadv.iitg.ac.in/archive.html` | **404** | — |
| `https://www.iitm.ac.in/` | 200 HTML | IIT Madras main site; `site:` search found no 2024 key PDF on it. |
| `https://ugadmissions.iitm.ac.in/` | 200 HTML (34,346 chars) | Redirect target above; admissions, not keys. |

### 1.2 Candidate key/solution PDFs — HEAD probes (status + content-type + size)

Historical official filenames came from search leads (news articles
quoting the live-at-the-time `jeeadv.ac.in/documents/…` URLs):
2023 provisional `Paper1_Provisional_Answer_Keys.pdf` (+Paper2),
2023 final `Paper1_Final_Answer_Keys.pdf` (+Paper2, Hindustan
Times / Livemint direct links), 2023 papers
`JEEAdv2023_Paper1.pdf` (+Paper2), 2024
`Paper1_English_2024_With_Keys.pdf` (+Paper2, released 1–2 Jun 2024),
2024 final `Paper1_English_2024_With_Final_Keys.pdf` (+Paper2 by
symmetry; Paper 1 quoted verbatim by govnokri from the official site).
Every one was then probed directly. **All 404.**

**`https://jeeadv.ac.in/documents/…` (HEAD):**

| URL | Status | Content-Type | Size |
|---|---|---|---|
| `Paper1_Final_Answer_Keys.pdf` | 404 | text/html | – |
| `Paper2_Final_Answer_Keys.pdf` | 404 | text/html | – |
| `Paper1_Provisional_Answer_Keys.pdf` | 404 | text/html | – |
| `Paper2_Provisional_Answer_Keys.pdf` | 404 | text/html | – |
| `Paper1_English_2024_With_Keys.pdf` | 404 | text/html | – |
| `Paper2_English_2024_With_Keys.pdf` | 404 | text/html | – |
| `paper1_english_2024_with_keys.pdf` | 404 | text/html | – |
| `paper2_english_2024_with_keys.pdf` | 404 | text/html | – |
| `Paper1_English_2024_With_Final_Keys.pdf` | 404 | text/html | – |
| `Paper2_English_2024_With_Final_Keys.pdf` | 404 | text/html | – |
| `paper1_english_2024_with_final_keys.pdf` | 404 | text/html | – |
| `Paper1_English_2023_With_Keys.pdf` | 404 | text/html | – |
| `Paper2_English_2023_With_Keys.pdf` | 404 | text/html | – |
| `Paper1_English_2023_With_Final_Keys.pdf` | 404 | text/html | – |
| `Paper2_English_2023_With_Final_Keys.pdf` | 404 | text/html | – |
| `Paper1_Hindi_2024_With_Keys.pdf` | 404 | text/html | – |
| `Paper1_Hindi_2023_With_Keys.pdf` | 404 | text/html | – |
| `JEEAdv2023_Paper1.pdf` | 404 | text/html | – |
| `JEEAdv2023_Paper2.pdf` | 404 | text/html | – |
| `JEEAdv2024_Paper1.pdf` | 404 | text/html | – |
| `JEEAdv2024_Paper2.pdf` | 404 | text/html | – |
| `p1_solutions.pdf` | 404 | text/html | – |
| `p2_solutions.pdf` | 404 | text/html | – |
| `p1_solutions_provisional.pdf` | 404 | text/html | – |
| `p2_solutions_provisional.pdf` | 404 | text/html | – |
| `Paper-1_English_2024_With_Keys.pdf` | 404 | text/html | – |
| `Paper_1_English_2024_With_Keys.pdf` | 404 | text/html | – |
| `IB-2023-English.pdf` | 404 | text/html | – |
| `jee-advanced-2023-syllabus.pdf` | 404 | text/html | – |
| `jee-advanced-2024-syllabus.pdf` | 404 | text/html | – |
| `2023_1_English.pdf` | 404 | text/html | – |
| `2024_1_English.pdf` | 404 | text/html | – |
| `p1_solutions_final.pdf` | **200** | application/pdf | 2,360,177 — **2026 cycle, NOT 2023/24** |
| `p2_solutions_final.pdf` | **200** | application/pdf | 2,519,342 — **2026 cycle, NOT 2023/24** |
| `p1_english.pdf` | **200** | application/pdf | 3,245,288 — 2026 documents/ paper (control) |
| `p2_english.pdf` | **200** | application/pdf | 2,679,043 — 2026 documents/ paper (control) |

`http://jeeadv.ac.in/documents/Paper1_Final_Answer_Keys.pdf`,
`…/Paper1_English_2024_With_Keys.pdf`,
`…/Paper1_English_2024_With_Final_Keys.pdf` — all 404 (https final URL).

**`https://jeeadv.ac.in/past_qps/…` variants (HEAD):**
`2023_1_English_with_keys.pdf` 404 · `2024_1_English_with_keys.pdf` 404 ·
`2023_1_solutions.pdf` 404 · `2024_1_solutions.pdf` 404.
Controls 200: `2023_1_English.pdf`, `2025_1_English.pdf` (5,260,166 B),
`2026_1_English.pdf` (2,360,177 B).

**Other `jeeadv.ac.in` guesses (HEAD):**
`https://jeeadv.ac.in/answer_key.html` 404 ·
`https://jeeadv.ac.in/documents.html` 404 ·
`https://jeeadv.ac.in/answerkey.html` 404.

**`https://jeeadv.iitm.ac.in/documents/…` (HEAD, all 404 text/html):**
`Paper1_English_2024_With_Final_Keys.pdf` · `Paper2_English_2024_With_Final_Keys.pdf` ·
`Paper1_English_2024_With_Keys.pdf` · `Paper2_English_2024_With_Keys.pdf` ·
`Paper1_Final_Answer_Keys.pdf` · `p1_solutions.pdf` ·
`p1_solutions_final.pdf` · `p2_solutions_final.pdf` ·
`paper1_english_2024_with_final_keys.pdf`; plus `…/documents/` itself 404.

**`https://jeeadv.iitg.ac.in/documents/…` (HEAD, all 404 text/html):**
`Paper1_Final_Answer_Keys.pdf` · `Paper2_Final_Answer_Keys.pdf` ·
`Paper1_Provisional_Answer_Keys.pdf` · `JEEAdv2023_Paper1.pdf` ·
`JEEAdv2023_Paper2.pdf` · `p1_solutions.pdf` · `p1_solutions_final.pdf` ·
`p2_solutions_final.pdf` · `Paper1_English_2023_With_Final_Keys.pdf` ·
`Paper2_English_2023_With_Final_Keys.pdf` · `Paper1_English_2023_With_Keys.pdf` ·
`Paper2_English_2023_With_Keys.pdf`.

**`https://www.iitm.ac.in/documents/…` (HEAD, all 404 text/html):**
`Paper1_English_2024_With_Final_Keys.pdf` · `Paper2_English_2024_With_Final_Keys.pdf` ·
`Paper1_English_2024_With_Keys.pdf` · `Paper2_English_2024_With_Keys.pdf`.

**DNS ENOTFOUND (host does not resolve — Code-Mode fetch; `www.jeeadv.ac.in`
also ENOTFOUND from the local Node probe):**

- `https://www.jeeadv.ac.in/` · `…/documents/Paper1_Final_Answer_Keys.pdf` ·
  `…/documents/Paper1_English_2024_With_Keys.pdf` · `…/past_qps/2023_1_English.pdf`
- `https://www.jeeadv.iitg.ac.in/documents/{Paper1_Final_Answer_Keys,Paper2_Final_Answer_Keys,Paper1_Provisional_Answer_Keys,JEEAdv2023_Paper1,p1_solutions,p1_solutions_final,p2_solutions_final}.pdf`
- `https://jeeadv.iitmadras.ac.in/` + `…/documents/{Paper1_English_2024_With_Keys,Paper2_English_2024_With_Keys,Paper1_Final_Answer_Keys,p1_solutions,p1_solutions_final,p2_solutions_final}.pdf`
  — note: `iitmadras.ac.in` is not IIT Madras's domain; the real host is
  `iitm.ac.in` (probed above). Bare `iitm.ac.in` also ENOTFOUND; `www.iitm.ac.in` works.
- `https://www.jeeadv.iitmadras.ac.in/documents/{same six}.pdf`
- `https://jeeadv.iitk.ac.in/` · `https://jeeadv.iitkanpur.ac.in/` (2025-pattern controls)
- `https://iitm.ac.in/documents/{Paper1_English_2024_With_Final_Keys,Paper2_English_2024_With_Final_Keys,Paper1_English_2024_With_Keys,Paper2_English_2024_With_Keys}.pdf`
- `https://iitmadras.ac.in/` · `https://www.iitmadras.ac.in/`
- `https://jeeadv.iitb.ac.in/` — fetch error: certificate has expired.

**Cross-check:** `node scripts/probe-jeeadv-papers.mjs` (+ 8 extra URLs:
the six `jeeadv.ac.in`/`jeeadv.iitm.ac.in`/`jeeadv.iitg.ac.in` key paths
above + `www.jeeadv.ac.in/documents/Paper1_Final_Answer_Keys.pdf`) run
locally 2026-12-10: 53 probed, 33 HTTP 2xx (22 PDF, 11 HTML), all
2023/2024-key extras 404/ENOTFOUND — agrees with the Code-Mode probes.

**Search leads used (never as a source):** news/articles quoting the
historical official URLs — Hindustan Times & Livemint (2023 final
direct links), News9 (2023 provisional links), ABP Tamil (2023 Paper 2
final), Telegram/Facebook/Reddit posts (2024 `With_Keys` links,
1–2 Jun 2024), govnokri (2024 `With_Final_Keys` link). `site:jeeadv.ac.in/documents/`
today indexes only 2026-cycle files (syllabus, brochure, poster,
`p1/p2_english|hindi`, `p1/p2_solutions_final`). Coaching mirrors of the
2024 files (collegedekho, tv9telugu, resultbharat, …) and 2023
third-party solution PDFs exist but are **excluded by the
official-domains-only rule** and were not downloaded or used.

## 2. Keys found per year

| Year (organising IIT) | Provisional key PDF (official, live) | Final key PDF (official, live) | With-key paper (official, live) | Verdict |
|---|---|---|---|---|
| 2023 (IIT Guwahati) | **NO** — `Paper*_Provisional_Answer_Keys.pdf` 404 on `jeeadv.ac.in` + `jeeadv.iitg.ac.in` | **NO** — `Paper*_Final_Answer_Keys.pdf` 404 everywhere probed | **NO** — `past_qps/2023_*_English.pdf` + `…_Hindi.pdf` are question-only (§3) | **FAIL — no official key source** |
| 2024 (IIT Madras) | **NO** — `Paper*_English_2024_With_Keys.pdf` 404 on `jeeadv.ac.in`, `jeeadv.iitm.ac.in`, `www.iitm.ac.in` | **NO** — `Paper*_English_2024_With_Final_Keys.pdf` 404 everywhere probed | **NO** — `past_qps/2024_*_English.pdf` + `…_Hindi.pdf` are question-only (§3) | **FAIL — no official key source** |

## 3. Extraction validation (question PDFs only — keys absent)

Local files `.cache/jeeadv2324/` (English pre-existing, Hindi downloaded
this session via `curl.exe -L` from `past_qps/`; sizes match the
pipeline probe exactly). PyMuPDF `get_text(sort=True)` counts +
word-coordinate `Q.<n>` events (same method as
`scripts/extract-jeeadv.py`), 2026-12-10. Raw outputs:
`.cache/jeeadv2324/verify2324.json`, `verify_hindi2324.json`,
`sections2324.json`, `sectiontypes2324.json`, plus the prior session's
`adv202{3,4}p{1,2}.report.json` (2025 script, `valid:false` on all four).

| Paper | File (bytes, SHA-256…) | pp. | Questions (coordinate `Q.`) | `Answer:` events | Keyed | Pairing validation | Verdict |
|---|---|---|---|---|---|---|---|
| 2023 P1 | `2023_1_English.pdf` (2,570,592; `7823ad45…be`) | 30 | 51 (17×3 subjects) | **0** | **0/51** | n/a — no answers to pair | **FAIL (no keys)** |
| 2023 P2 | `2023_2_English.pdf` (2,021,375; `cef4c09d…10`) | 31 | 51 | **0** | **0/51** | n/a | **FAIL (no keys)** |
| 2024 P1 | `2024_1_English.pdf` (1,835,204; `d0f3ffd7…25`) | 30 | 51 | **0** | **0/51** | n/a | **FAIL (no keys)** |
| 2024 P2 | `2024_2_English.pdf` (5,807,895; `2f01767b…6b`) | 26 | 51 | **0** | **0/51** | n/a | **FAIL (no keys)** |
| 2023 P1 Hindi | `2023_1_Hindi.pdf` (2,798,360; `ac5916f0…63`) | 31 | — | **0** | 0 | n/a | question-only |
| 2023 P2 Hindi | `2023_2_Hindi.pdf` (2,489,112; `ca8bcf4c…df`) | 32 | — | **0** | 0 | n/a | question-only |
| 2024 P1 Hindi | `2024_1_Hindi.pdf` (4,713,952; `495ee320…96`) | 34 | — | **0** | 0 | n/a | question-only |
| 2024 P2 Hindi | `2024_2_Hindi.pdf` (8,437,372; `ca399e4f…ac`) | 26 | — | **0** | 0 | n/a | question-only |

Also 0× `MARKS TO ALL`, 0× `Final Answer Key` in all eight files.
`MARKS TO ALL`/bonus existence in 2023/2024 is therefore **unknown**
(no key file to read) — any filtered count below is pattern-derived
expectation, not an extraction result.

### Spot-checks

Answer-pairing spot-checks (≥6/paper) **could not be performed** —
there are no answer events to check. Instead, question-side
spot-checks against the PDFs' own printed instructions (all pass):

- Coordinate `Q.` sequence is `1…17` restarting per subject in all
  four English papers (51 events each); 12 `SECTION` headers each.
- Printed section patterns (first subject; identical ×3 subjects):
  2023P1 §1 3 multi / §2 4 single / §3 6 non-neg-integer / §4 4 matching
  (single-choice) = 17 · 2023P2 §1 4 single / §2 3 multi / §3 6 integer /
  §4 2 paragraphs × 2 **numerical** = 17 · 2024P1 §1 4 single / §2 3 multi /
  §3 6 integer / §4 4 matching = 17 · 2024P2 §1 4 single / §2 3 multi /
  §3 6 integer / §4 2 paragraphs × 2 numerical = 17.
- **2025-script traps found (must fix before any future extraction):**
  (a) `scripts/extract-jeeadv.py` hardcodes §1→`mcq`, §2→`mcqm`,
  §4→`mcq` — wrong for 2023P1 (§1 is multi, §2 is single) and both
  P2s (§4 is paragraph-numerical with no options, shared paragraph
  stems). Type must come from each paper's printed instructions.
  (b) `sort=True` line-start `Q.` chunking finds only 49/51 questions
  in the 2023 papers (2023P1 misses Maths Q16, Chemistry Q10;
  2023P2 misses Maths Q4/Q8/Q12 — prior-session reports) vs 51/51
  coordinate events; 2024 papers chunk 51/51. Default `--expect 48`
  is also wrong (51/paper).
- If official keys are ever re-hosted, expected filtered
  (mcq+numerical, mcqm excluded, before bonus adjustment):
  2023P1 24+18=**42** · 2023P2 12+30=**42** · 2024P1 24+18=**42** ·
  2024P2 12+30=**42**. (2025P1 for reference shipped 39 = 21+18.)

## 4. What was NOT written (by the gate)

- `public/sqp/adv2023p1.json`, `adv2023p2.json`, `adv2024p1.json`,
  `adv2024p2.json` — **not created** (verified absent; only
  `adv2025p1.json`/`adv2025p2.json` exist).
- `scripts/sqp-adv2324-catalog-lines.txt` — **not created** (no paper
  passed; honest titles would be e.g. `JEE Advanced 2023 — Paper 1
  (42 Qs: MCQ+Numerical; multi-correct excluded)` *iff* keys validate).
- No `scripts/extract-jeeadv-keys.py` — adaptation is conditional on
  keys being found; see §5 for what it must handle when they are.
- `lib/catalog.ts` — untouched by this task (pre-existing unrelated
  working-tree modification left alone).

## 5. Blocker + next steps

**Blocker:** the official 2023/2024 key PDFs rotated off every live
official host when `jeeadv.ac.in` changed hands (2024 IIT Madras →
2025 IIT Kanpur → 2026 IIT Roorkee → 2027 IIT Delhi). `past_qps/`
survived (question-only copies); `documents/…` did not. Copies
elsewhere are coaching/news mirrors (excluded) or web-archive
captures (not an official domain under this task's rule) — neither
was used.

To unblock, one of (maintainer's call):

1. Ask the organising IITs / JAB (IIT Guwahati for 2023, IIT Madras
   `orgjee@iitm.ac.in` for 2024) to re-host the final key PDFs under
   `past_qps/` or a stable `documents/` name; then re-probe, download,
   hash-pin (SHA-256), and extract.
2. Explicitly widen the provenance policy to accept faithful web-archive
   captures of the historical official URLs (with capture URL +
   timestamp + hash recorded) — a policy decision, not an extraction
   shortcut. Do **not** substitute coaching-site re-uploads.
3. Leave 2023/2024 as link-outs to the official archive page
   (`https://jeeadv.ac.in/archive.html`, verified live) until 1 or 2.

Future extraction (when keys exist) must, per paper: read section→type
from the printed instructions (2023P1 swap; P2 §4 paragraph-numerical
with shared stems), use coordinate pairing (2023 sorted-text chunking
misses 2 Qs/paper), `--expect 51`, filter to `mcq`+`numerical`
(exclude `mcqm` + any `MARKS TO ALL`/null-key row, renumber
`question_number` 1..N), match `public/sqp/adv2025p1.json` schema
exactly (six fields/row; numerical `correct_answer` as printed
string), and spot-check ≥6 pairings/paper against raw text
(coordinate containment + section-shape) before writing to `public/`.

## 6. Reproduce

```powershell
# Listing + hrefs (73 past_qps links, no key links):
curl.exe -s https://jeeadv.ac.in/archive.html

# Live localhost probe (HEAD, status/content-type/size):
node scripts/probe-jeeadv-papers.mjs `
  https://jeeadv.ac.in/documents/Paper1_Final_Answer_Keys.pdf `
  https://jeeadv.ac.in/documents/Paper1_English_2024_With_Final_Keys.pdf `
  https://jeeadv.iitm.ac.in/documents/Paper1_English_2024_With_Final_Keys.pdf `
  https://jeeadv.iitg.ac.in/documents/Paper1_Final_Answer_Keys.pdf

# Question-only verification (0 Answer: in all 8 past_qps files):
py -c "import pymupdf; from pathlib import Path; [print(p.name, len(pymupdf.open(p)), sum(pg.get_text(sort=True).count('Answer:') for pg in pymupdf.open(p))) for p in sorted(Path('.cache/jeeadv2324').glob('*_English.pdf'))]"
```
