# JEE (Advanced) PYQ Pipeline — Official-Source Research Report

*Probed 2026-12-10. Companion tool: `scripts/probe-jeeadv-papers.mjs` (re-run before any ingest).*
*Rule for this pipeline (per `docs/EXPANSION_PLAN.md`): official sources only — no
unverified/HF/Kaggle scraped datasets, no fabricated questions. Search-engine
results were used only as leads; every URL below was verified by direct fetch
from this machine on 2026-12-10 (execute-fetch probes + the node probe script;
PDF contents additionally by PyMuPDF text extraction for the one sample).*

## TL;DR verdict

- **Question papers (2023/2024/2025): solved — unlike NEET.** `jeeadv.ac.in/archive.html`
  (today's official site = JEE Advanced 2027, IIT Delhi) lists `past_qps/…` PDFs for
  every year 2007–2026. All 12 files for 2023/2024/2025 (Paper 1/2 × English/Hindi)
  return **HTTP 200 `application/pdf`**. The 2025 Paper 1 English sample is
  **born-digital text** (31 pp, 37,916 chars) **with inline `Answer:` entries** —
  i.e. the `past_qps/` copies are the with-key versions, not bare papers (see §4).
- **Separate answer-key PDFs for 2023–2025: rotated away.** The per-cycle
  `documents/…With_Keys.pdf` / `…_solutions.pdf` paths from the IIT Madras (2024) and
  IIT Kanpur (2025) sites now return **404** on the current host, guessed organising-IIT
  subdomains do not resolve, and `documents/` today serves the 2026 cycle. Keys must
  therefore be read out of the `past_qps/` with-key PDFs — which raises the
  provisional-vs-final question in §5 (the past_qps file alone does not say which).
- **Syllabus/pattern source identified:** `documents/jee-advanced-2026-syllabus.pdf`
  (200, states "remains the same as JEE Advanced 2025"). Note `syllabus.html` is *not*
  the syllabus — its body is scribe-services text (stale 2026 copy), and the
  Information Brochure page is still "Coming soon".
- **Licence: gating item.** Every page footer reads "© Copyright JEE (Advanced) …
  All Rights Reserved"; no terms/reuse-permission page was found. Public posting
  ≠ open licence — permission/provenance first, as with NEET (§2).
- Probe run 2026-12-10: **45 candidates → 33 HTTP 2xx (22 PDFs, 11 HTML)**;
  12 non-2xx (9×404, 3× DNS ENOTFOUND).

---

## 1. Verified official locations

Host in play: `jeeadv.ac.in` — a single domain re-issued each year by that year's
organising IIT (2027 = IIT Delhi today; 2026 = IIT Roorkee; 2025 = IIT Kanpur;
2024 = IIT Madras; 2023 = IIT Guwahati, per JIC reports). Past papers survive the
rotation under `past_qps/`; most `documents/…` paths do not. Status/content-type/size
below are from `node scripts/probe-jeeadv-papers.mjs` (HEAD, Range-GET fallback)
run 2026-12-10; the 2025 Paper 1 sample was additionally downloaded and parsed (§4).

### 1.1 Listing pages on jeeadv.ac.in (all 200 text/html; HEAD sends no content-length)

| Page | What is actually there |
|---|---|
| `https://jeeadv.ac.in/` and `/index.html` | 2027 cycle home (IIT Delhi, exam 23 May 2027); announcements/eligibility |
| `…/archive.html` | **THE listing: "Past Question Papers"** — Paper 1/2 links for 2007–2026 (English-only 2007–2018; English+Hindi 2019+) plus AAT 2016–2025. 73 unique hrefs extracted |
| `…/navbar.html` | Menu fragment injected into every page (20 links; no terms/copyright page exists in the menu) |
| `…/syllabus.html` | **Misnamed:** body is scribe/amanuensis services for PwD/dyslexic candidates, still referencing JEE Advanced **2026** (stale copy on the 2027 site); links `documents/IBEnglish_2026.pdf`, which now 404s |
| `…/information_brochure.html` | "Coming soon … updated shortly" — no brochure PDF linked yet |
| `…/imp_dates.html` | Mixed/stale: 2027 framing but the date table still lists **2026** activities (exam 17 May 2026, provisional keys 25 May 2026, final key + results 01 Jun 2026) |
| `…/eligibility.html`, `…/faq.html`, `…/resources.html` | 2027 eligibility criteria; FAQ; resources (2026 practice tests) |
| `…/reports.html` | JIC committee reports 2011–2026 (`reports/<year>.pdf`) |

### 1.2 Question-paper PDFs 2023/2024/2025 — all live (past_qps/, linked from archive.html)

| Year Paper1 English | Paper2 English | Paper1 Hindi | Paper2 Hindi |
|---|---|---|---|
| 2023: `past_qps/2023_1_English.pdf` 2,570,592 B | 2023_2_English.pdf 2,021,375 B | 2023_1_Hindi.pdf 2,798,360 B | 2023_2_Hindi.pdf 2,489,112 B |
| 2024: `past_qps/2024_1_English.pdf` 1,835,204 B | 2024_2_English.pdf 5,807,895 B | 2024_1_Hindi.pdf 4,713,952 B | 2024_2_Hindi.pdf 8,437,372 B |
| 2025: `past_qps/2025_1_English.pdf` 5,260,166 B | 2025_2_English.pdf 4,138,409 B | 2025_1_Hindi.pdf 4,900,829 B | 2025_2_Hindi.pdf 2,072,664 B |

All 12: **200 `application/pdf`**, no redirect, no bot gate observed. Only the
2025 Paper 1 English file was downloaded/parsed (§4) — per-file text-layer and
with-key checks are still required for the other 11 before ingest (§3.1 gates);
do not assume the filename tells you whether keys are embedded.

Evidence that `past_qps/` = with-key versions (not bare papers): for the current
cycle, `past_qps/2026_1_English.pdf` and `documents/p1_solutions_final.pdf` have
**identical Content-Length (2,360,177 B)**, likewise Paper 2 (2,519,342 B) — the
archive copy is byte-size-identical to the final-key solutions file. The 2025
Paper 1 sample confirms the pattern directly: 48 inline `Answer:` entries, one
per question (§4).

### 1.3 Answer-key / with-key solution PDFs by cycle

| Cycle path | Today on jeeadv.ac.in | Note |
|---|---|---|
| 2026: `documents/p1_solutions_final.pdf` (2,360,177 B), `documents/p2_solutions_final.pdf` (2,519,342 B) | **200 PDF** | Current-cycle final keys (pattern reference). Size-identical to `past_qps/2026_*_English.pdf` |
| 2026: `documents/p1_english.pdf` (3,245,288 B), `documents/p2_english.pdf` (2,679,043 B) | **200 PDF** | Current-cycle `documents/` papers; sizes *differ* from the past_qps copies — contents (plain vs with-key) must be verified per file, never by name |
| 2025: `documents/p1_solutions.pdf`, `documents/p2_solutions.pdf` (provisional-era paths on the IIT Kanpur site; final variants were `…_solutions_final.pdf`) | **404** | Rotated away when the 2026 site took over the domain |
| 2024: `documents/Paper1_English_2024_With_Keys.pdf`, `…Paper2…pdf` (IIT Madras site) | **404** | Same rotation; the files were the provisional-with-keys release (02 Jun 2024; finals + results 09 Jun 2024 per contemporary reports — none of that is verifiable from today's host) |

So for 2023–2025 there is **no separate official key PDF reachable today**; the
only official key-bearing copies found are the `past_qps/` PDFs themselves.
Whether each embeds the *provisional* or *final* key cannot be told from the
filename — for 2025 Paper 1 the PDF metadata `modDate` is 2025-06-01 (results/
final-key day was 02 Jun 2025), which is suggestive but **not proof**. Treat
every past_qps key mapping as "with-key, finality unverified" until checked
against an organising-IIT source (see §5.2).

### 1.4 Syllabus, pattern and reports

- **Syllabus PDF (verified):** `https://jeeadv.ac.in/documents/jee-advanced-2026-syllabus.pdf`
  — 200 `application/pdf`, 165,910 B. Opening note: "The syllabus for JEE Advanced
  2026 remains the same as JEE Advanced 2025." This is the citable syllabus source
  for 2025/2026 content; there is no `jee-advanced-2027-syllabus.pdf` (404) and no
  2025-named syllabus PDF (404) on today's host. The syllabus text itself (Chemistry
  units, Mathematics units, Physics units) is born-digital and chapter-mappable.
- **Information Brochure:** page is a placeholder (§1.1); the brochure PDF linked
  from the stale syllabus page (`documents/IBEnglish_2026.pdf`) 404s. Per the JIC
  reports, brochure + syllabus + papers live in the (confidential) Volume II
  internally — the public Vol-I is:

  - `reports/2023.pdf` 16,736,820 B · `reports/2024.pdf` 24,481,605 B ·
    `reports/2025.pdf` 17,813,049 B — all **200 PDF**. Useful for organising-IIT
    attribution and exam-integrity context; they do **not** contain keys/papers.

- **Pattern (printed in each paper's own instructions — parse it per year, never
  hardcode).** Verified from the 2025 Paper 1 sample (§4): two compulsory papers,
  3 hours each, Physics/Chemistry/Mathematics, **question numbers restart per
  subject** (Q.1–Q.16 in 2025 Paper 1). Per subject in 2025 Paper 1:
  Section 1 — 4 single-correct (**+3 / 0 / −1**);
  Section 2 — 3 multiple-correct with partial marking (**+4** all correct;
  **+3** if all four options are correct but three chosen; **+2** for two correct
  chosen of ≥3 correct; **+1** for one correct chosen of ≥2 correct; 0 unanswered;
  **−2** otherwise);
  Section 3 — 6 numerical-value (**+4 / 0**, no negative; values with >2 decimals
  truncated/rounded to two places; answers may be ranges — §3.3);
  Section 4 — 3 matching-list sets, one single-choice combo question each
  (**+4 / 0 / −1**). Total 48 questions / 180 marks per paper in 2025 Paper 1.
  Subject order in that PDF is Mathematics (pp.1–9), Physics (pp.10–22),
  Chemistry (pp.23–31) — do not assume order is fixed across years/papers;
  2025 Paper 2 already differs (no matching section; 8 numerical per subject in
  its with-key file). 2023 papers had 54 questions/paper (catalog entries claim
  54; §3.4). The pattern changes by year — the parser must read each file's
  printed instructions.

### 1.5 Dead / misleading URLs (verified)

| URL | Result |
|---|---|
| `https://jeeadv.ac.in/documents/p1_solutions.pdf` (+ `p2_…`) | **404** — 2025-era IIT Kanpur paths, rotated away |
| `https://jeeadv.ac.in/documents/Paper1_English_2024_With_Keys.pdf` (+ Paper2) | **404** — 2024-era IIT Madras paths, rotated away |
| `https://jeeadv.ac.in/documents/IBEnglish_2026.pdf` | **404** despite being linked from today's `syllabus.html` |
| `https://jeeadv.ac.in/documents/jee-advanced-2027-syllabus.pdf`, `…-2025-syllabus.pdf` | **404** (guessed names) |
| `https://www.jeeadv.ac.in/` | **ERR DNS ENOTFOUND** from this probe environment (the 2025-era www host still appears in search indexes; the bare domain is the live one) |
| `https://jeeadv.iitkanpur.ac.in/documents/p1_solutions_final.pdf` | **ERR DNS ENOTFOUND** (guessed 2025 subdomain — does not resolve) |
| `https://jeeadv.iitmadras.ac.in/documents/Paper1_English_2024_With_Keys.pdf` | **ERR DNS ENOTFOUND** (guessed 2024 subdomain) |
| `https://jeeadv.iitg.ac.in/documents/p1_solutions.pdf` | **404** text/html — host resolves, document paths do not |
| `https://jeeadv.ac.in/terms.html`, `…/copyright.html` | **404** — no terms/copyright page exists (guessed twice, plus absent from the 20-link navbar) |

No Cloudflare/bot challenge was observed on `jeeadv.ac.in` itself during probing
(all HEADs answered directly). The fragility here is **domain rotation**, not bot
gating: each new cycle overwrites `documents/`, so any `documents/…` citation
rots within a year; `past_qps/` is the durable path.

## 2. Licensing / provenance

Source: every page footer on the current official site, e.g. `archive.html`,
`syllabus.html` (fetched 2026-12-10):

> "© Copyright JEE (Advanced) 2027. All Rights Reserved."

No licence, terms-of-use, or reproduction-permission page was found (navbar has
none; guessed `terms.html`/`copyright.html` both 404; site search surfaced none).
JIC reports add that the Information Brochure, syllabus and question papers are
held internally in a confidential volume — the public web posting of past papers
is an official archive, not a CC/open licence.

Implications (not legal advice — maintainer to confirm with the organising
IIT/JAB):

1. **Treat extracted question text as all-rights-reserved until permission says
   otherwise.** Linking to the official PDF (as `lib/catalog.ts` already does for
   2023) is a different act from republishing its text/images.
2. Pin provenance per file regardless: source URL, HTTP status/content-type at
   fetch, retrieval date, byte size, **SHA-256**, pages, printed heading
   (year/paper/language), whether keys are embedded, and provisional-vs-final
   status of those keys. The 2026 size-equalities (§1.2) show why hashing +
   heading checks beat filename trust.
3. Existing asset gap to close, not copy (§3.4): `public/sqp/jee-advance-2023.json`
   rows carry no source field, conflate question types, and collapse
   multiple-correct answers into a single float — any reuse in a "verified"
   pipeline needs re-derivation from the official past_qps PDF + keys.

## 3. Extraction plan

Target row schema = the existing SQP format (`public/sqp/jee-advance-2023.json`,
the same shape the other `public/sqp/*.json` files use):

```json
{
  "qid": "liiqp11d",
  "question_number": 1,
  "question_value": { "text": "The correct molecular orbital diagram … is :", "img_url": null },
  "options": { "A": "…", "B": "…", "C": "…", "D": "…" },
  "type": "mcq",
  "correct_answer": 2.0
}
```

`options` values may be `{text, img_url}` objects when the option is an image;
`correct_answer` is a **single scalar** (0-based option index for mcq, numeric
value for numerical). There are no subject/section/paper fields in the row —
keep those in a per-paper manifest sidecar (see §3.3 for the multi/range policy;
do not silently invent new row fields).

### 3.1 PDF text-layer check (per file, gate before any parsing)

Born-digital route is proven for 2025 Paper 1 (§4) but must be re-proven per
file (older years, Hindi files, and the 2024 pair with very different sizes —
1.8 MB vs 5.8 MB for Paper 1 vs 2 English — may differ in kind). Gates, in order:

1. `page_count`, total extracted chars, chars/page (PyMuPDF `page.get_text()`);
   a text-layer file has thousands of chars/page, a scan has ~0.
2. `Q.\d+` line-start count vs printed instructions (e.g. 48 for 2025 Paper 1).
3. `Answer:` count — must equal the question count for with-key files; record
   which kind of file it is (plain / with-key) in the ledger.
4. Ignore PDF metadata: the sample's metadata says title "JEE (Adv) 2016",
   author "Raghunath Tewari" (template reuse) — key everything off printed
   headings ("JEE (Advanced) 2025 / Paper 1", subject headings, section headers).

The repo currently has **no PDF dependency** (`package.json`: cheerio only).
PyMuPDF (`py` + `pymupdf`, present on the maintainer machine but unpinned) is
the proven tool here; pin whichever library is adopted before ingest.

### 3.2 Question splitting by sections/subjects

Structure per file (verified on the sample): printed cover line →
subject heading (standalone `Mathematics` / `Physics` / `Chemistry` line) →
`SECTION n (Maximum Marks: …)` blocks with printed marking instructions →
`Q.1 … Q.16` (numbering restarts per subject) → options `(A) (B) (C) (D)`,
sometimes inline on one line, sometimes stacked. Matching questions embed
List-I (P)(Q)(R)(S) and List-II (1)–(5) tables inside the stem; the A–D options
are the combination strings — keep the tables in stem text, options as mcq.

Splitting algorithm: segment by subject heading, then by `SECTION` header,
then by line-start `Q.<n>`; within a chunk, split options on `(A)`/`(B)`/…;
figures referenced in a chunk become `img_url` assets (§3.3). Assert per-paper
counts against the printed instructions (per-subject QD counts, section sizes)
before accepting any file. English files only for v1 — Hindi PDFs duplicate
the same stems (dedupe by year+paper+subject+QNo if ever ingested).

### 3.3 Answer-key mapping, multi-correct and integer/numerical handling

**Answer position trap (measured, §4):** in PyMuPDF reading order the inline
`Answer:` lines cluster at page bottoms — for Q.1/Q.2 of the sample, the two
answer lines appear *after* Q.2's options, so naive "answer inside this chunk"
pairing assigns Q.1's answer to Q.2. Correct approach: pair the *n*-th
`Answer:` in document order with the *n*-th `Q.` in document order
(subject-major), then **verify with coordinates** (`get_text("blocks")`/words
with y-positions — the answer for a question sits by its stem visually) and
with section-pattern sanity (Section 1 answers are single letters, Section 2
are letter sets, Section 3 are numbers/ranges, Section 4 single letters).
The sample's 48 answers in document order match that pattern exactly
(4 letters, 3 sets, 6 numbers, 3 letters — ×3 subjects), which is the
acceptance test, not a substitute for the coordinate check.

**Multi-correct (Section 2):** answers arrive as sets — `A, C`, `A, D`,
`B, C, D` … — with year-specific partial marking printed in the paper
(2025 Paper 1: +4/+3/+2/+1/0/−2, §1.4). The SQP row schema (`type:"mcq"`,
scalar `correct_answer`) **cannot represent a set**. Policy for v1: store
`type:"multi"` + the full correct set (`correct_answers:[0,2]`) in the
manifest sidecar, and either exclude multi rows from scored SQP files or
extend the row schema deliberately — never collapse a set to one index.
(The existing 2023 file does collapse them — e.g. a multiple-correct
Chemistry question stored as `correct_answer: 2.0` under `type:"mcq"`;
that is a data bug to fix, not a precedent.)

**Numerical / integer (Section 3):** answers arrive as exact values (`105`,
`762`, `2`), ranges (`[1.15 to 1.25]`, `[-29.95 to -29.8] OR [29.8 to 29.95]`),
or alternatives (`0.5 OR 0.75`, `[75 to 79] OR [94 to 95]`) — all present in the
single 2025 Paper 1 sample. 2024's equivalent section is integer-only
(non-negative integer answers per its printed instructions), so the *kind* of
numerical answer varies by year. Scalar `correct_answer` (float) can hold
exact values only. Policy for v1: exact-value rows → `type:"numerical"`,
`correct_answer:<float>`; range/OR rows → sidecar (`answer_kind:"range"|"or"`,
bounds as printed), excluded from scored files until the player supports
ranges; never pick a midpoint as "the" answer. Partial marking does not apply
to numerical (full-or-zero in every scheme observed) — record the year's
printed scheme in the manifest per section, since marks/negatives change by
year and section type.

**Matching (Section 4):** single-choice combo → normal `mcq` mapping
(letter → 0–3). The List-I/List-II tables stay in the stem text.

### 3.4 Existing set audit — `public/sqp/jee-advance-2023.json` (measured 2026-12-10)

- 35 rows (matches the catalog slug title "35 Qs"), `question_number` pops
  from a 54-question paper: missing {2,3,7,14–17,26,31–34,48–54} — a partial set.
- Types: `mcq`×18, `numerical`×17; every `correct_answer` is a scalar float —
  so all multiple-correct questions in those 35 are mis-encoded as single-index
  (see the `2.0` example above), and no range answers are representable.
- 7 rows carry a stem `img_url`; 8 of 72 option cells are image objects
  (remote `app-content.cdn.examgoal.net` URLs — third-party provenance, unlike
  the official PDFs); 17 rows have empty `options` (the numerical ones).
- No source field per row. Catalog paper entries (`jee-adv-2023-p1/p2`, "54
  questions", `pdfUrl: https://jeeadv.ac.in/archive.html`) *are* accurate —
  that URL is verified live above (§1.1). Any verified re-ingest of 2023 must
  re-derive rows from `past_qps/2023_*_English.pdf` and reconcile against this
  file rather than trusting it.

### 3.5 Effort estimate (after permission)

| Work item | Effort |
|---|---|
| Per-file gates (§3.1) for 12 PDFs + ledger (SHA-256, headings, key kind) | 1 day |
| Coordinate-aware splitter + answer pairing + section-pattern asserts (§3.2–3.3) | 3–5 days |
| Figure cropping (`img_url` per question/option) + chemical-structure/diagram QA | 3–6 days per paper |
| Math-text normalisation (extracted unicode math → LaTeX) + human QA pass | the long pole; budget per-paper, do not auto-ship |
| 2023 re-derivation + fixing multi/range encoding in existing SQP file | 2–3 days |
| Provisional-vs-final key verification with organising IITs (§5.2) | external dependency, unknown |

## 4. Prototype (POC) — honest result

One official sample was downloaded to `.cache/jeeadv/` (gitignored scratch;
**nothing promoted** to `db/` or `public/`):

- File: `past_qps/2025_1_English.pdf` → `.cache/jeeadv/2025_1_English.pdf`,
  5,260,166 bytes, SHA-256 `563a68eb…b920` (full: `563a68ebca24815d1bee98c1025bc91437ccb96695bc5f1b6da1d6193567b920`).
- PyMuPDF: **31 pages, text-based** — 37,916 extracted chars total;
  **48 line-start `Q.\d+`** and **48 `Answer:`** entries (exactly one per
  question); subject headings at pp.1 (Mathematics), 10 (Physics), 23
  (Chemistry); 12 `SECTION` headers (4 sections × 3 subjects). Metadata is
  recycled-template junk (title "JEE (Adv) 2016") — ignore it (§3.1).
- Answers in document order follow the section pattern perfectly:
  singles, then sets (`A, C`, `A, D`, …), then values/ranges (`105`,
  `[1.15 to 1.25]`, `762`, `[2.35 to 2.45]`, `96`, `2`, …), then matching
  letters — ×3 subjects (full list in `.cache/jeeadv/sample.json`).
- **Split POC (naive regex, pages 1–2): FAILED honestly.** Chunking on
  `^Q\.(\d+)` works for stems/options, but the answer for Q.1 is not inside
  Q.1's chunk — PyMuPDF emits both Q.1's and Q.2's `Answer:` lines after
  Q.2's options (page-bottom cluster), so adjacent-chunk pairing is
  off-by-one. Recorded in `.cache/jeeadv/sample.json` with the raw chunks;
  the fix is coordinate-aware pairing (§3.3), not more regex.
- Text garbling (expected, budget QA for it): math is unicode math-italic
  (`𝑎𝑖`, `𝑓(𝑥)`, `ℝ→ℝ`); fractions split into numerator/denominator fragments;
  superscripts/subscripts are unicode; option letters and stems are otherwise
  clean. 26 embedded image XObjects, all on Physics pages 11, 12, 14, 15, 17,
  20, 21 — figures must be cropped to `img_url`, their labels are not in the
  text layer.

Verdict: born-digital extraction is proven *feasible* for 2025 Paper 1, with
two engineering fixes required (coordinate answer pairing; image cropping)
and one editorial cost centre (math normalisation + human QA). The other 11
files for 2023–2025 still need the §3.1 gates before anyone claims the same.

## 5. Risks / blockers

1. **Licence/permission is on the critical path (§2).** Footer is
   all-rights-reserved; no reuse-permission page found. Get organising-IIT/JAB
   position in writing before republishing extracted text or figures; keep the
   provenance ledger; do not mirror source PDFs into the repo.
2. **Provisional vs final keys.** Separate final-key PDFs for 2023–2025 have
   rotated off the live host (§1.3); the surviving `past_qps/` copies embed
   *some* key version. Based on the 2026 size-parity (§1.2) they are plausibly
   the final with-key files, and 2025 Paper 1's metadata date points the same
   way — but "plausible" is not verified. Confirm finality per year with the
   organising IIT (Kanpur 2025, Madras 2024, Guwahati 2023) or via JIC reports
   before labelling any row's answer "official final".
3. **Answer-position extraction trap (§§3.3, 4).** Reading-order pairing is
   off-by-one; coordinate verification + section-pattern asserts are mandatory.
   The same trap class (bottom-of-page answer blocks) likely affects every
   with-key file — test each, don't assume.
4. **Schema gaps are load-bearing.** Multi-correct sets, range answers and
   `OR` alternatives (all in the one sample parsed) cannot be expressed in the
   current SQP row shape; the existing 2023 file silently corrupts multi
   answers into single floats. Decide the sidecar/extension policy (§3.3)
   before ingest, or those rows ship wrong.
5. **Host rotation.** `jeeadv.ac.in` is re-issued yearly: `documents/…` paths
   from 2024/2025 are already 404, the brochure PDF linked today is 404, and
   `syllabus.html`/`imp_dates.html` carry stale 2026 bodies on the 2027 site.
   Re-run `scripts/probe-jeeadv-papers.mjs` immediately before ingest, pin by
   SHA-256, and cite `past_qps/` + `archive.html` (the durable paths), never
   a `documents/…` key path.
6. **Math/figure fidelity ceiling.** Unicode-math text needs LaTeX
   normalisation; ~26 figures in one paper are images, and chemistry
   structures/diagrams will not survive text extraction at all. Budget human
   QA per question, or the bank ships garbled stems — the failure mode this
   pipeline exists to avoid.
7. **No bot gating observed — but don't rely on it.** All probes answered
   directly (no Cloudflare), unlike the NEET portal. The `www.` host and
   guessed IIT subdomains simply don't resolve; don't build on search-index
   URLs (several `www.jeeadv.ac.in/…` hits) without a live probe.

## 6. Reproduce this probe

```bash
node scripts/probe-jeeadv-papers.mjs            # 45 candidates, HEAD/Range only
node scripts/probe-jeeadv-papers.mjs <url>…     # plus ad-hoc URLs
node --check scripts/probe-jeeadv-papers.mjs    # syntax-check (done, OK)
```

2026-12-10 run: 33/45 HTTP 2xx — 22 PDFs (1 syllabus, 3 JIC reports, 12 papers
for 2023–2025, 2× 2026 final-key solutions, 2× 2026 documents/ papers,
2× 2026 past_qps papers) and 11 HTML pages (incl. the archive listing).
Non-2xx: 9×404 (2025 `p*_solutions.pdf` ×2, 2024 `Paper*_With_Keys.pdf` ×2,
`IBEnglish_2026.pdf`, guessed 2027/2025 syllabus PDFs, `jeeadv.iitg.ac.in`
path, guessed terms/copyright pages) + 3× DNS ENOTFOUND (`www.jeeadv.ac.in`,
guessed IIT Kanpur/Madras subdomains). Raw output: `.cache/jeeadv/probe-out.txt`;
sample extraction: `.cache/jeeadv/2025_1_English.pdf` + `sample.json` (scratch
only — nothing promoted).
