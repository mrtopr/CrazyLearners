# NEET UG PYQ Pipeline — Official-Source Research Report

*Probed 2026-12-10. Companion tool: `scripts/probe-neet-papers.mjs` (re-run before any ingest).*
*Rule for this pipeline (per `docs/EXPANSION_PLAN.md`): official sources only — no
unverified/HF/Kaggle scraped datasets, no fabricated questions. Search-engine
results were used only as leads; every URL below was verified by direct fetch
from this machine on 2026-12-10.*

## TL;DR verdict

- **Answer keys (2021–2025): solved.** Born-digital, text-table PDFs on official
  hosts (`neet.nta.nic.in` CDN / `nta.ac.in`), all HTTP 200 `application/pdf`,
  verified by extracting page 1 text. 2024 must use the **revised** final key.
- **Question papers (2023/2024/2025): blocker.** No public paper PDFs for
  2021–2025 were found on any official site probed. NTA publishes the *keys*
  openly, but the paper itself was shown only inside the candidate-login
  answer-key-challenge flow. The only public paper set is **2020** (Archive
  page, 75 PDFs) — and those are **image-only scans** (0 text chars), so they
  need OCR + human QA.
- **Licence: gating item.** NTA's copyright policy requires prior permission
  to reproduce material (see §2). Technical extraction is the easy part;
  permission + provenance must come first.
- Probe run 2026-12-10: **33 candidates → 30 HTTP 2xx (14 PDFs, 16 HTML)**;
  3 non-2xx (2×404, 1× Cloudflare 403). One of the 16 HTML "200"s
  (`nta.ac.in/Downloads`) is a redirect to the home page, not a listing.

---

## 1. Verified official locations

Hosts in play: `neet.nta.nic.in` (S3WaaS/WordPress, hosted by NIC; footer:
"Content Owned and Maintained by National Testing Agency") serving PDFs from
its CDN tenant `CDN = https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061`;
`nta.ac.in` (main NTA site, `/Download/Notice/…` and `/Download/ExamPaper/…`);
`exams.nta.ac.in` (legacy portal hub — NEET path is dead, see §1.4);
`exams.ntaonline.in` (2024 exam portal, Cloudflare-gated to bots).

Status/content-type/size below are from `node scripts/probe-neet-papers.mjs`
(HEAD, Range-GET fallback) run 2026-12-10; PDF contents were additionally
verified by text extraction (PyMuPDF) the same day.

### 1.1 Listing pages on neet.nta.nic.in (all 200 text/html)

| Page | Size (HEAD) | What is actually there |
|---|---|---|
| `https://neet.nta.nic.in/` | 24,410 | Current cycle (2026) notices; menu links to Archive / NEET(UG)-2025 |
| `https://neet.nta.nic.in/archive/` | 31,148 | **Static legacy list: 111 distinct PDF links**, incl. 75 "NEET QP 2020" PDFs, 2021 + 2022 final keys, bulletins/notices 2020–2023 |
| `https://neet.nta.nic.in/neetug-2025/` | 19,431 | Landing page; **no documents in body** (menu links only) |
| `…/document-category/neetug-2025-public-notices/` (+ `/page/2/`) | 21,442 / 20,805 | 2025 notices incl. **Final + Provisional Answer Keys 2025 PDFs** (p1) |
| `…/document-category/public-notice-2023/` | 20,119 | **Only one doc: FAQ NEET(UG)-2023** — no 2023 keys/papers listed |
| `…/document-category/question-paper-2020/` | 19,742 | **"No Documents found"** despite the Archive page listing the same PDFs |
| `…/document-category/archive/` (+`/page/2/`…) | 21,476 | Paginated doc listing (FAQ 2023, 2022 final key, 2022 notices…) |
| `https://neet.nta.nic.in/documents/` | 24,236 | All-documents paginated listing (current cycle first) |
| `…/document/final-answer-keys-for-neetug-2025/` | 19,785 | Document page linking the 2025 final key PDF |
| `…/public-notices/` | 20,198 | Generic listing; **`/page/N/` is ignored** (page/2…page/40 all return page 1) |
| `…/copyright-policy/`, `…/terms-and-conditions/` | 19,939 / 20,402 | Licensing text (§2) |

Complete document-category list (from the filter `<select>` on category
pages): Acts & Rules, Archive, **Question Paper 2020**, Information Bulletin,
News & Events, Public Notices, Eligibility Criteria, Examination Schedule,
FAQ, Public Notice 2022, **Public Notice 2023**, NEET(UG)-2025 Public Notices.
There is **no 2021/2022/2023/2024/2025 question-paper category**, and
`/neetug-2024/`, `/neetug-2023/`, `…/document-category/neetug-2024-public-notices/`,
`…/neetug-2023-public-notices/` all return **404**.

Site search (`?s=…`) is correspondingly thin: `?s=Answer+Key+2025` finds the
2025 keys; `?s=Final+Answer+Keys+2024` and `?s=Question+Paper` find **no**
2024 key and **no** paper PDF (only a pattern-clarification notice). The WP
REST API is disabled (`/wp-json/wp/v2/search` → body "REST API is disabled.").

### 1.2 Answer-key PDFs — verified content (all born-digital tables, 0 images)

| Year / status | Canonical URL | Pages / bytes | Evidence (extracted p.1 heading) |
|---|---|---|---|
| **2025 FINAL** | `CDN/uploads/2025/06/2025061450.pdf` | 4pp / 14,406 | "FINAL ANSWER KEY FOR NEET (UG)-2025 EXAM HELD ON 04.05.2025", booklet codes **45–48**. Linked from the 2025 category page (p1) + document page above |
| 2025 PROVISIONAL (superseded) | `CDN/uploads/2025/06/2025060369.pdf` | 4pp / 14,394 | Same headings/codes; differs e.g. booklet 45 Q40: provisional `2` vs final `1,2` |
| **2024 FINAL REVISED 26.07.2024** | `https://nta.ac.in/Download/Notice/Notice_20240726171027.pdf` | 52pp / 191,087 | "FINAL ANSWER KEY (REVISED ON 26.07.2024) … EXAM HELD ON 05.05.2024 … pursuant to … order dated 23.07.2024 of Hon'ble Supreme Court … W.P (Civil) No. 335/2024" + re-exam dates present. **Use this one** |
| 2024 FINAL original (superseded) | `https://nta.ac.in/Download/ExamPaper/Paper_20240604120410.pdf` | 48pp / 169,342 | "FINAL ANSWER KEY FOR NEET (UG)-2024 EXAM HELD ON 05.05.2024" (path says ExamPaper; content is the key). Differs from revised e.g. booklet Q1 Q19: original `1,3` vs revised `1` |
| 2024 RE-EXAM FINAL 23.06.2024 | `https://nta.ac.in/Download/Notice/Notice_20240630132856.pdf` | 4pp / 18,785 | Codes A1–D1. Also appears as the last section of the 52pp revised PDF — **dedupe, don't ingest twice** |
| **2023 FINAL** | `https://nta.ac.in/Download/Notice/Notice_20230615172159.pdf` ≡ `CDN/uploads/2023/06/2023061524.pdf` | 48pp / 259,403 (identical bytes both hosts) | "NEET UG 2023 FINAL ANSWER KEY - DATE OF EXAM - 07.05.2023 BOOK CODE: E1 …" and a second DATE OF EXAM **06.06.2023** section — partition by per-page date (see §3) |
| 2023 PROVISIONAL (superseded) | `https://nta.ac.in/Download/Notice/Notice_20230611222122.pdf` ≡ `CDN/uploads/2023/06/2023061134.pdf` | 24pp / 130,763 (identical) | Codes E1–H6 for 07.05.2023 only; legend: `B = both 1&3`, `E = both 2&4`, `5 = dropped` |
| **2022 FINAL** | `CDN/uploads/2022/09/2022090743.pdf` | 32pp / 128,335 | "FINAL ANSWER KEY SET: X6 … Q.No. Option Id …" (180 Qs). Linked from Archive page |
| **2021 FINAL** | `CDN/uploads/2022/02/2022021699.pdf` | 24pp / 38,417 | "Final Answer Keys on which the Result Declared on 01.11.2021 BOOK: M1 EXAM DATE: 12.09.2021" (180 Qs). Linked from Archive page |
| 2026 Re-Exam FINAL (pattern ref only) | `CDN/uploads/2026/07/20260716131467523.pdf` | 4pp / 13,332 | Codes 50/60/70/80; values include `Drop`. Current-cycle homepage link |

Notes: the 2023 PDFs resolve (200) on the NEET CDN but are **not linked from
any live category listing** (orphaned by the site rebuild; the copies on
`nta.ac.in/Download/Notice/` are the better citation). Multi-answer cells
(`1,2`, `1,3`) and dropped-question codes occur in the text (see §3.3).

### 1.3 Question-paper PDFs — only 2020 is public

- `/archive/` lists **75 distinct "NEET QP 2020" PDFs** (all sets/languages of
  the 2020 booklet, e.g. English Set E1 `…/2022/02/2022021555.pdf` 7,913,526 B;
  Eng & Hindi Set E1 `…/2022021530.pdf` 5,132,053 B — both HEAD 200
  `application/pdf`). Sample inspection (§4) shows **image-only scans**.
- **2021–2025 papers: none found** on `neet.nta.nic.in` (categories + site
  search + Archive), `nta.ac.in/Download/…` (ExamPaper folder holds other
  exams' papers; the one NEET hit there is the 2024 answer *key*), or
  `exams.nta.ac.in`. Corroborating evidence — the official 2023 provisional-key
  challenge notice (`CDN/uploads/2023/06/2023060486.pdf`, Annexure 1): papers
  were viewable only after "Login with your Application Number and Date of
  Birth and enter Security Pin", selecting a Test Booklet Code. So a public
  paper-PDF pipeline for 2023–2025 does not exist; the existing
  `public/sqp/neet-2023.json` cannot be re-derived from official paper PDFs.
- The 2023 FAQ PDF (`CDN/uploads/2023/03/2023030662.pdf`, linked from Archive
  + Public Notice 2023 category) Q25 answers "How to download the previous
  year's question paper?" with `https://nta.ac.in/Downloads` — that URL now
  **redirects (200) to the `nta.ac.in` home page** and lists nothing. Stale.

### 1.4 Dead / misleading URLs (verified)

| URL | Result |
|---|---|
| `https://exams.nta.ac.in/NEET/` (linked as "NEET" from the portal home) | **404** `text/html` "WebContentNotFound" (321 B) |
| `https://exams.nta.ac.in/NEET-UG/` | **404** |
| `https://nta.ac.in/Downloads` | 200 but **redirects to `https://nta.ac.in/`** (no listing) — yet `lib/catalog.ts` cites this as the `pdfUrl` for NEET 2021/2022/2023 "Official Paper" entries |
| `https://neet.nta.nic.in/final-answer-keys-for-neetug-2025-is-live` | **404** (search-index stale; the live document page is §1.1) |
| `https://exams.ntaonline.in/NEET` | **403** Cloudflare challenge ("Just a moment…") to HEAD/GET/WebFetch — not machine-probeable; don't build on it |
| `https://neet.nta.nic.in/public-notices/page/N/` | 200 but pagination ignored (always page 1) |
| `https://neet.nta.nic.in/document-category/question-paper-2020/` | 200 but body says "No Documents found" |

## 2. Licensing / provenance

Source: `https://neet.nta.nic.in/copyright-policy/` (fetched 2026-12-10):

> "Material featured on this site may be reproduced free of charge **after
> taking proper permission from National Testing Agency (NTA)**. This is
> subject to the material being reproduced accurately and not being used in a
> derogatory manner or in a misleading context. Wherever the material is
> being published or issued to others, **the source must be prominently
> acknowledged**. However, the permission to reproduce this material does not
> extend to any material on this site, which is explicitly identified as
> being the copyright of [NTA] or third party…"

Implications (not legal advice — maintainer to confirm with NTA):

1. **Not an open/CC licence.** Publishing extracted question text needs
   NTA's prior permission; record the permission reference. Linking to the
   official PDF is a different act from republishing its text (and the
   site's Hyperlink Policy separately asks prior permission for hyperlinking
   *to* the site — review existing external `pdfUrl`s against this).
2. Terms page adds an accuracy disclaimer ("should not be construed as a
   statement of law… verify with NTA") — republish with the official source
   URL + retrieval date attached to every file.
3. Provenance is strong but must be pinned: official host ≠ stable URL.
   Keep a ledger per file: source URL, HTTP status/content-type at fetch,
   retrieval date, byte size, **SHA-256**, pages, internal heading
   (exam/date/booklet), canonical-vs-duplicate host. The 2023 pair
   (`nta.ac.in` ≡ CDN, identical bytes) shows why: content-hash dedupe
   across hosts.
4. Existing assets have a provenance gap to close, not copy: `db/pyqs.json`
   has **no source field at all** (43 rows; 18 NEET: 2023×7, 2024×7, 2022×2,
   2021×1, 2020×1), and `public/sqp/neet-2023.json` rows carry no source
   either; its catalog entry claims "200 questions" and `pdfUrl:
   nta.ac.in/Downloads` while the file holds **125 rows** and that URL
   redirects home. Any reuse of either set in a "verified" pipeline needs
   re-verification against the official keys in §1.2.

## 3. Extraction plan

Target row schema = the existing SQP format (`public/sqp/neet-2023.json`,
produced in the same shape by `scripts/build-sqp-papers.mjs`):

```json
{
  "qid": "1lipxkmtn",
  "question_number": 3,
  "question_value": { "text": "In Calotropis, aestivation is :", "img_url": null },
  "options": { "A": "Valvate", "B": "Vexillary", "C": "Imbricate", "D": "Twisted" },
  "type": "mcq",
  "correct_answer": 0
}
```

`options` values may be `{text, img_url}` objects when the option is an image
(24 of 500 option cells in the current NEET file). `correct_answer` is a
**single 0-based index** — see the multi/drop policy in §3.3. There are no
subject/section/language fields in the row; keep those in a per-paper
manifest sidecar when ingesting (do not silently extend the row schema).

### 3.1 Answer-key parsing (easy; do this first, once permission lands)

Keys are born-digital text tables (0 embedded images in every file above).
Year formats differ — one parser per format family, with strict gates:

| Years | Layout | Parse rule |
|---|---|---|
| 2024, 2025 (2026 ref) | 3-column `Q.No. Answer` pairs per booklet page | Tokenise ints; pair sequentially; assert QNos 1..N contiguous (N=200 in 2024, 180 in 2025) |
| 2023 | 8-column `\|QNO\|RES\|…\|` table (PyMuPDF text keeps the `\|` grid) | Split cells; legend codes `B`/`E`/`5` handled per §3.3 |
| 2021, 2022 | `Q.No. Option Id` 5-column (2022) / sequential pairs (2021) | Same pairing approach; assert 1..180 |

Gates per booklet page: exact entry count, contiguous QNos, every answer in
`{1,2,3,4,multi,dropped}`. Partition 2023 by the per-page `DATE OF EXAM`
heading (07.05.2023 main + 06.06.2023 second section in one PDF); for 2024
ingest **only** the revised 26.07.2024 PDF (ignore the original 48pp file and
the standalone re-exam PDF — same content). Emit a provisional→final diff
report (2025 booklet 45 Q40 and 2024 Q19 already prove finals change answers).

### 3.2 Paper extraction

- **Born-digital route (future-proofing):** if NTA ever posts a text paper,
  PyMuPDF (`page.get_text("blocks")`/words with coordinates) + column
  detection handles it — this is also the exact route that *verified* the
  key PDFs above. The repo currently has **no PDF dependency**
  (`package.json`: cheerio is the only parser) — adding PyMuPDF (Python,
  present on this machine via the `py` launcher but not pinned) or a Node
  PDF lib is a maintainer decision; pin whichever is chosen.
- **Scanned route (the only public papers: 2020):** render pages, OCR with
  a maintained engine (Tesseract `eng`+`hin` on the maintainer's side —
  none exists in this repo/env), segment the bilingual two-column layout
  *before* OCR (English column only for v1; Hindi column is a duplicate
  stem, dedupe by booklet+QNo), crop figures/diagrams/reactions as
  `img_url` assets. Every OCR row goes through human QA against the page
  image — chemical structures, superscripts and diagram labels do not
  survive OCR reliably (see POC, §4).
- **2023–2025:** no public paper source exists (§1.3). Options that stay
  within the rules: (a) ask NTA for the papers/permission in writing — the
  keys already prove NTA publishes *something* openly per year; (b) keep
  serving the existing 125-row 2023 set labelled as-is, after re-verifying
  its answers against the official 2023 final key (§3.4); (c) do not fill
  gaps from unverified datasets (explicitly rejected in EXPANSION_PLAN.md).

### 3.3 correct_answer mapping + policy gaps

Map option id `1–4 → index 0–3` per booklet code of the matched paper.
Schema cannot represent: **multi-correct** cells (`1,2` / `1,3`, seen in
2024 original + 2025 final + 2023 `B`/`E` legend) and **dropped** questions
(`5` in 2023, `Drop` in 2026-ref). Recommended v1 policy: exclude such rows
from scored SQP files, list them in the QA report with booklet+QNo; never
guess a single index. `question_number` = booklet QNo (1..200 for
2023/2024 incl. optional Section-B questions — decide in the manifest
whether a paper keeps all 200 or only compulsory+attemptable set, and say
so in the catalog title; 2025/2020 = 180 compulsory).

### 3.4 Dedupe vs existing sets (measured 2026-12-10)

Normalisation used: NFKC → lowercase → strip non-alphanumerics → collapse
whitespace.

- `public/sqp/neet-2023.json`: 125 rows, qids opaque upstream ids,
  `question_number` sorted 3..200 with **75 numbers missing** (by 2023
  pattern ranges: Physics-range 32/50, Chemistry-range 13/50, Botany-range
  33/50, Zoology-range 47/50); 17 rows with `img_url`, 24 object options;
  **0 internal normalised duplicates**; `correct_answer` hist {0:37, 1:25,
  2:21, 3:42}. It is a partial set, despite the catalog's "200" claim.
- Exact-normalised overlap `db/pyqs.json` NEET rows (18) ∩ `neet-2023.json`
  = **0**. Exact matching is necessary but not sufficient (curated rows may
  paraphrase / reorder options) → also run token-set/Jaccard near-dedupe
  with a human review queue before merging any set into a "verified" bank.
- The big structural dedupe is *within* a year: 4–6 booklet codes repeat the
  same ~180/200 stems shuffled. Canonicalise by normalised stem (+ option
  multiset), keep one row, and record all (booklet, QNo, option-order →
  index) provenances in the manifest; derive each booklet's key index from
  its own key table, never by copying another booklet's index.

### 3.5 Effort estimate (after permission)

| Work item | Effort |
|---|---|
| Key parsers (4 format families) + gates + diff reports | 2–4 days |
| Verify existing `neet-2023.json` answers vs official 2023 final key; fix catalog count/pdfUrl claims | 1–2 days |
| 2020 OCR pipeline (1 booklet language-column) + human QA | 5–10 days per booklet-language; ×75 PDFs is programme-scale, start with English sets only |
| 2023–2025 papers | **Blocked on source**, not engineering |

## 4. Prototype (POC) — honest result

One official paper sample was downloaded to `.cache/neet/` (gitignored
scratch; the only public paper set is image-only, so no text-based paper
PDF exists to sample):

- File: `CDN/uploads/2022/02/2022021530.pdf` ("Eng & Hindi Set E1 NEET QP
  2020", Archive page) → `.cache/neet/neet-2020-eng-hindi-set-e1.pdf`,
  5,132,053 bytes, SHA-256 `375a71e2…0d0d`.
- PyMuPDF extraction: **44 pages, 0 text characters**, 1 image/page at
  1120×1584 px (~132 dpi); producer "3-Heights PDF Optimization Shell",
  creator "cairo 1.9.5" — i.e. an optimised scan, no text layer.
- OCR spot-test (only engine available here: Windows.Media.Ocr en-US;
  no Tesseract/EasyOCR/Paddle installed): full-page OCR of p.5 recovered
  recognisable English stems for ~6 Biology questions, but the bilingual
  columns interleave, option markers misread (`(I)` for `(1)`), and
  scientific strings garble (DNA sequences, O₂/CO₂/pCO₂). A left-column
  crop did worse. Result recorded in `.cache/neet/sample.json` with
  **`questions: []`** — no OCR rows promoted, no answers guessed (and no
  matching 2020 final key was found in the Archive listing to map against).

Verdict: born-digital extraction is proven on the *keys*; papers need the
§3.2 scanned route with segmentation + human QA. Anything less would be
fabrication-prone.

## 5. Risks / blockers

1. **No official public papers for 2021–2025** (main blocker). Keys without
   papers yield no SQP rows. Mitigations in §3.2 — none is a quick scrape.
2. **Licence/permission is on the critical path** (§2), including for the
   2020 scans. Keep the ledger; do not mirror PDFs into the repo.
3. **Host fragility:** orphaned CDN files, dead categories, ignored
   pagination, silent redirects home, Cloudflare 403s, and intermittent
   Akamai connect timeouts observed during probing. Re-run
   `scripts/probe-neet-papers.mjs` immediately before ingest and pin by
   SHA-256; expect link rot between cycles.
4. **Answer-key edge cases:** revised keys superseding originals (2024),
   re-exam sections sharing one PDF (2023, 2024), multi-correct/dropped
   cells the schema can't score, booklet-code namespaces changing yearly
   (E1…, Q1…, 45…, X6…, M1…) — parsers must key off the printed heading,
   never the filename/path (cf. the 2024 "ExamPaper" path holding a key).
5. **OCR quality ceiling:** ~132 dpi bilingual scans; Hindi OCR, diagrams
   and chemical notation will dominate QA cost. Budget human verification,
   or the bank ships wrong stems/options.
6. **Existing-set debt:** `neet-2023.json` (125/200, no provenance) and
   `db/pyqs.json` (no source field) are already serving as "official" in
   the catalog. Re-verify against §1.2 keys and correct the "200"/Downloads
   claims before citing them in any verified-data launch.

## 6. Reproduce this probe

```bash
node scripts/probe-neet-papers.mjs            # 33 candidates, HEAD/Range only
node scripts/probe-neet-papers.mjs <url>…     # plus ad-hoc URLs
```

2026-12-10 run: 30/33 HTTP 2xx — 14 PDFs (2× 2020 papers; 2025 final+
provisional; 2024 revised+original+re-exam; 2023 final×2 hosts +
provisional×2 hosts; 2022 final; 2021 final; 2026 re-exam ref) and 16 HTML
pages (incl. the `nta.ac.in/Downloads`→home redirect). Non-2xx:
`exams.nta.ac.in/NEET/` 404, `exams.nta.ac.in/NEET-UG/` 404,
`exams.ntaonline.in/NEET` 403 (Cloudflare).
