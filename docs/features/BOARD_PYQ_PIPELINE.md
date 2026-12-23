# CBSE Class X Board MCQ Pipeline — Feasibility Prototype (2025-26 SQP)

- **Date:** 2026-12-10
- **Question:** can official CBSE sample-paper PDFs be machine-extracted into a
  hosted Class X MCQ practice set (question + 4 options + correct answer)?
- **Prototype:** `scripts/extract-board-sqp.py` →
  `.cache/board/sample.json` (clean passes only) +
  `.cache/board/extraction-report.json` (per-question pass/fail codes).
- **Scope honoured:** nothing was written to `db/`, `public/`, `lib/` or `app/`
  by this prototype (only `scripts/`, `docs/`, `.cache/board/`).

## 1. Sources downloaded (all verified `%PDF`)

From `https://cbseacademic.nic.in/web_material/SQP/ClassX_2025_26/` into
`.cache/board/` (script re-downloads if missing and checks the `%PDF` header):

| File | Size | Pages |
| --- | ---: | ---: |
| `Science-SQP.pdf` | 960,352 B | 15 |
| `Science-MS.pdf` | 823,797 B | 15 |
| `MathsStandard-SQP.pdf` | 511,677 B | 8 |
| `MathsStandard-MS.pdf` | 867,110 B | 12 |

## 2. Extraction tool

- **Available and used: PyMuPDF** (`import pymupdf`, MuPDF 1.28.6) under the
  `py` launcher (Python 3.14.3). Extraction uses the span-level
  `get_text("dict")` layer (text, font size, span origin per line), not just
  flattened text — this is what makes superscript/fraction *detection* possible.
- **Checked and unavailable:** `pdftotext` (not on PATH), `pypdf`, `PyPDF2`,
  `pdfminer` (not installed). None were needed; nothing was pip-installed.
- Answer keys are parsed from the official Marking Scheme PDFs (first letter
  per question number; Maths VI-candidate variant answers do not overwrite).

## 3. Pages / sections targeted

| Subject | Paper structure | MCQ numbers targeted | SQP pages |
| --- | --- | --- | --- |
| Science | 39 Qs; Sections A/B/C are Biology/Chemistry/Physics, each opening with 1-mark MCQs | Q1–9, Q17–24, Q30–32 (**20**) | pp. 1–2, 4–6, 10 |
| Mathematics Standard | Section A = Q1–18 MCQs + Q19–20 Assertion-Reason (instruction 3) | Q1–20 (**20**) | pp. 1–4 |

Assertion-Reason questions (Science Q8–9, Q24, Q32; Maths Q19–20) take their
options from the shared preamble printed before them; the extractor harvests
that preamble and applies it to the following question(s) only.

## 4. Results: extracted vs failed

**Total: 27 / 40 MCQs passed all quality gates (67.5%).**

| Subject | Candidates | Clean passes | Failures |
| --- | ---: | ---: | ---: |
| Science | 20 | **16** | 4 |
| Mathematics Standard | 20 | **11** | 9 |

A question is a **failure** (excluded from `sample.json`, never guessed) if any
gate fires: `OPTIONS_INVALID`, `FRACTION_SPLIT` (numerator/denominator on
separate lines), `IMAGE_DEPENDENT` (stem cue + embedded image on the page),
`TABLE_LAYOUT`, `SUPERSCRIPT_FLATTENED` (raised smaller span right after a
digit, e.g. 2²→“22”, 5ⁿ→“5n”, 90°→“90o”), `MISSING_GLYPH_GAP` (≥6-space hole
where a glyph was not extracted), `NO_ANSWER_KEY` (never fired).

### Failures by question

| Subject | Q | Codes | Why (plain-text reality) |
| --- | --- | --- | --- |
| Science | 17 | MISSING_GLYPH_GAP | Reaction arrow glyph missing in “Fe2O3(s) + 2Al(s)␣␣… Al2O3(s) + p Fe(l)” |
| Science | 20 | OPTIONS_INVALID, TABLE_LAYOUT | Colour table flattened column-wise; acid↔colour pairing lost |
| Science | 30, 32 | FRACTION_SPLIT | Mirror formula 1/f = 1/v + 1/u split across lines |
| Maths | 1 | SUPERSCRIPT_FLATTENED | 2²×3ˣ flattened to “22 × 3x” — ambiguous |
| Maths | 3, 5, 8, 11, 15 | FRACTION_SPLIT | Fraction options/stems split numerator over denominator lines (e.g. 15/4, 31/36) |
| Maths | 7 | FRACTION_SPLIT, IMAGE_DEPENDENT | Olympic-rings picture + bracketed fraction options |
| Maths | 9 | SUPERSCRIPT_FLATTENED | Degree signs flattened: “90o”, options “10o/12o/20o/50o” |
| Maths | 19 | SUPERSCRIPT_FLATTENED | 5ⁿ flattened to “5n” in the Assertion stem |

All other 1-mark questions passed, including every Science A/R question and
Maths Q20. Known cosmetic (non-blocking) artefacts in passes: flattened
superscripts *after letters* read conventionally (`ax2`, `cm2`, `cos2A`), and
occasional math spacing (`x 2 +3x`). One benign cross-check warning: Science
Q31's MS answer paraphrases the option (“Rayleigh scattering causes…”) rather
than quoting it — the letter (A) still matches option A's content.

## 5. Quality spot-checks (independent read of MS vs `sample.json`)

1. **Science Q1** — MS: “1 · C. Cuscuta, ticks, lice, leeches and tapeworm”.
   `sample.json`: `correctIndex 2`, option “Cuscuta, ticks, lice, leeches and
   tapeworm”. ✅
2. **Science Q8 (A/R, shared options)** — MS: “8 · A. Both A and R are true,
   and R is the correct explanation of A.” `sample.json`: `correctIndex 0`
   with exactly that option, stem “Assertion (A): Tallness of a pea plant…”. ✅
3. **Maths Q4** — MS: “4. (C) 6cm”. `sample.json`: `correctIndex 2`, option
   “6cm” (AB+CD=AD+BC ⇒ AB=6 — also arithmetically right). ✅
4. **Maths Q20 (A/R)** — MS: “20. (A) cosA+cos2A=1 -(i) gives cos A=sin2A…”,
   `sample.json`: `correctIndex 0`, shared option A. ✅

## 6. What a full hosted bank would additionally require

1. **Previous-year papers are ZIPs, not PDFs.** Per `docs/BOARDS_SCOPE_RESEARCH.md`
   §1, `www.cbse.gov.in/cbsenew/question-paper.html` links per-year/per-class/
   per-subject ZIPs (29–74 MB each, all regional sets bundled), with filename
   drift by year (`SCIENCE.zip` → `086_Science.zip`). A bank must harvest the
   index (never guess URLs), unpack per-set PDFs, and dedupe/label set codes.
2. **No official marking schemes for previous years.** The SQP↔MS pairing that
   made this prototype safe does not exist for board papers on cbse.gov.in —
   answer keys would need a sourced/verified key or generated solutions with
   human QA. This, not extraction, is the expensive part.
3. **Figures/fractions at scale.** Previous-year papers are far more
   diagram-heavy than SQPs. Text-only extraction would fail well over half of
   Maths MCQs; a hosted bank needs either (a) cropped figure images hosted
   beside the text, or (b) geometry-aware reconstruction (the span data already
   used for *detection* here can rebuild fractions and `^` exponents — that
   would recover most of the 13 fails above except Q7's picture and Science
   Q20's table, which needs row-wise cell pairing).
4. **Scanned/older years.** Pre-2023 PDFs in the archive are not guaranteed a
   clean text layer; OCR would be needed for some.
5. **Hosting/licence checks:** storage/CDN for unpacked PDFs or cropped images,
   board attribution, and a re-probe step each cycle (annual folder churn).

## 7. Recommendation

**GO — phased, SQP-first.** Ship the 27 clean SQP MCQs now (extraction is
deterministic and answer-key-verified), keep linking the previous-year ZIP
index as today, then (phase 2) add span-geometry fraction/superscript
reconstruction and figure crops to reach ~38–40/40 per SQP, and only then pilot
previous-year extraction for **one subject-year with a manually verified answer
key** before automating further. A naive text-only previous-year bank is a
**no-go**: without official keys and image handling it would be both incomplete
and unverifiable.
