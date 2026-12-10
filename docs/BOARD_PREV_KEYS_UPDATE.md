# CBSE Class X Previous-Year Papers — Official Marking Schemes Found (Keys Update)

- **Date:** 2026-12-10
- **Supersedes the key blocker in:** `docs/BOARD_PREV_PAPER_PIPELINE.md`
  (previous attempt: papers extracted 24/40 stems, ZIPs contained **no**
  marking schemes, `correctIndex=null`, **NO-GO**).
- **Prototype:** `scripts/extract-board-prev2.py` →
  `.cache/boardprev2/sample.json` (verified MCQs only) +
  `.cache/boardprev2/extraction-report2.json` (MS keys + audit).
- **Scope honoured:** official `cbse.gov.in` / `cbseacademic.nic.in` domains
  only; nothing written to `db/`, `public/`, `lib/` or `app/` (only
  `scripts/`, `docs/`, `.cache/boardprev2/`; paper PDFs copied from the
  existing `.cache/boardprev/` cache into `.cache/boardprev2/papers/`).

## Verdict up front

**Official marking schemes EXIST for the same board papers — the previous
NO-GO was a missed index page, not a missing artefact.** CBSE publishes a
sibling index, `https://www.cbse.gov.in/cbsenew/marking-scheme.html`, with
per-subject ZIPs mirroring the question-paper folders. All four
subject-years checked have MS ZIPs:

| Subject-year | MS found? | Verified URL (harvested from the MS index) |
| --- | --- | --- |
| Science 2025 (paper set 31/1/1) | **Y** | `…/Marking-Scheme/2025/X/Science.zip` (20,277,052 B) |
| Mathematics Standard 2024 (set 30/2/1) | **Y** | `…/Marking-Scheme/2024/X/Mathematics_Standard.zip` (23,403,469 B) |
| Science 2024 | **Y** | `…/Marking-Scheme/2024/X/Science.zip` (19,367,531 B) |
| Mathematics Standard 2025 | **Y** | `…/Marking-Scheme/2025/X/Math.zip` (56,866,390 B; bundles 041 Standard + 241 Basic) |

**Verified MCQs: 24** (Science 17/17 text-clean, Maths 7/7 text-clean;
**0 key mismatches**). The 16 text-failed questions also have MS letters
(20/20 parsed per set) but stay excluded on text/figure gates — counted
below, never shipped unverified.

**Scale-up verdict: GO** for a hosted previous-year bank on text-layer
sets (see §5). The educator-key cost estimated previously (42–63 h)
drops to ~0; remaining work is fraction/figure recovery and OCR for
scanned paper sets (whose MS PDFs are, usefully, all text-bearing).

## 1. How the schemes were found (probe log)

All probes via `execute` → `fetch` with Mozilla UA (HEAD, GET fallback
for HTML), 2026-12-10. Only `cbse.gov.in` / `cbseacademic.nic.in`.

**Index pages:**

| URL | Status | Content-Type / size |
| --- | --- | --- |
| `www.cbse.gov.in/cbsenew/question-paper.html` | 200 | `text/html`, CL 51,254 (GET len 975,080) — 1,514 hrefs, **0 marking links, word "marking" ×0** (re-confirms prior doc) |
| `www.cbse.gov.in/cbsenew/marking-scheme.html` | 200 | `text/html`, CL 30,696 (GET len 624,694) — **907 hrefs, 397 under `marking-scheme/2024|2025/…`** ← the missed index |
| `www.cbse.gov.in/cbsenew/marking_schemes.html` | 404 | `text/html` 1,245 |
| `www.cbse.gov.in/cbsenew/marking-schemes.html` | 404 | `text/html` 1,245 |
| `www.cbse.gov.in/cbsenew/answer-key.html` | 404 | `text/html` 1,245 |
| `www.cbse.gov.in/cbsenew/answer-keys.html` | 404 | `text/html` 1,245 |
| `www.cbse.gov.in/cbsenew/solutions.html` | 404 | `text/html` 1,245 |
| `www.cbse.gov.in/cbsenew/Question_Paper.html` | 404 | `text/html` 1,245 |
| `cbseacademic.nic.in/` | 200 | `text/html` — links `SQP_CLASSX_2025-26.html` etc. (sample papers only) |
| `cbseacademic.nic.in/marking_scheme.html`, `…/marking-scheme.html`, `…/Assessment.html`, `…/previous_question_papers.html`, `…/PreviousYearsQuestionPapers.html`, `…/SQP_CLASSX_2025.html` | 404 (all) | `text/html` |

**Guessed filenames that FAILED (404 `text/html` 1,245) — lessons: harvest,
never guess; 2025 names drop subject codes (`Science.zip`, `Math.zip`):**

- `marking-scheme/2025/X/086_Science.zip`, `…/086_Science.pdf`,
  `marking-schemes/2025/X/086_Science.zip`, `marking_schemes/2025/X/086_Science.zip`,
  `marking-scheme/2025/X/041_Mathematics_Standard.zip`
- `question-paper/2025/X/086_Science_MS.zip`, `…/086_Science_MS.pdf`,
  `…/086_Science-MarkingScheme.zip`;
  `question-paper/2024/X/MATHEMATICS_STANDARD_MS.zip`, `…/SCIENCE_MS.zip`
- `Marking-Scheme/2025/X/Mathematics_Standard.zip`,
  `…/MATHEMATICS_STANDARD.zip`, `…/041_Mathematics_Standard.zip`;
  `Marking-Scheme/2024/X/Mathematics_Basic.zip` (2024 Basic file is
  `Mathematics.zip`, below)

**Harvested exact URLs that RETURNED 200 (`application/x-zip-compressed`):**

| URL (under `www.cbse.gov.in/cbsenew/`) | Content-Length | Taken? |
| --- | ---: | --- |
| `Marking-Scheme/2025/X/Science.zip` | 20,277,052 | ✅ → `.cache/boardprev2/MS_Science_2025.zip` |
| `Marking-Scheme/2024/X/Mathematics_Standard.zip` | 23,403,469 | ✅ → `MS_Mathematics_Standard_2024.zip` |
| `Marking-Scheme/2024/X/Science.zip` | 19,367,531 | ✅ → `MS_Science_2024.zip` (listing only) |
| `Marking-Scheme/2025/X/Math.zip` | 56,866,390 | ✅ → `MS_Math_2025.zip` (listing only) |
| `Marking-Scheme/2024/X/Mathematics.zip` | 23,820,305 | probed, not taken (Basic) |
| `Marking-Scheme/2025/X/Social Science.zip` | 38,278,416 | probed, not taken |
| `marking-scheme/2024/X/MATHEMATICS_STANDARD.zip` | 23,403,469 | 200 — IIS case-variant of `Mathematics_Standard.zip` (same CL) |
| `marking-scheme/2025/X/Science.zip` / `…/Math.zip` (lowercase folder) | same CLs | 200 — folder case-insensitive |

Downloaded sizes match HEAD exactly; `zipfile.testzip()` passes on all
four taken ZIPs. Paper ZIPs re-probed unchanged:
`question-paper/2025/X/086_Science.zip` 200 (43,732,463 B, cached),
`…/041_Mathematics_Standard.zip` 200 (54,529,382 B),
`question-paper/2024/X/SCIENCE.zip` 200 (43,196,021 B).

**SQP marking schemes (sample papers — NOT board-paper keys, listed only
to close the search):** `cbseacademic.nic.in/web_material/SQP/ClassX_2025_26/Science-MS.pdf`
200 `application/pdf` 823,797 B; `…/MathsStandard-MS.pdf` 200 (867,110 B);
`ClassX_2024_25/Science-MS.pdf` 200 (625,541 B); `…/MathsStandard-MS.pdf`
200 (674,489 B). Different papers — keys must never be applied to board sets.

## 2. MS ZIP contents (set coverage)

| MS ZIP | PDFs | Coverage | Text-bearing? |
| --- | ---: | --- | --- |
| Science 2025 | 14 (7 English + 7 Hindi) | English: six combined `31-x-1 to 3` files (18 sets) + `31-B`; ours `X_086_31-1-1 to 3 Science_MS.pdf` (35 pp. = sets 31/1/1 pp.1–12, 31/1/2, 31/1/3 concatenated) | **14/14** (20k–71k chars) |
| Maths Std 2024 | 16 | one file per set `MS 041_30-x-y…` (15 regular + `30(B)`); `30/4` files named `Marking scheme 30 4 1.pdf`…; ours `MS 041_30-2-1 Mathematics 2023-24.pdf` (23 pp.) | **16/16** (15k–18k chars) |
| Science 2024 | 12 | English sets 1/2/3/5 + `X-086-31-4 -MS-UNSIGNED ALL SET` + Blind; Hindi set 1–5 + Blind (messy names) | listing only |
| Math 2025 | 38 | `041 Mathematics Standard`: `30-1-1…30-6-3` (18) + `30(B)` = 19; `241 Mathematics Basic`: 19 | listing only |

Entry shapes (Section A): Science `"<letter> / <answer>"`
(`D /1: 8`); Maths `"Sol. (<letter>) <answer>"` (`Sol. (B) 2`).
Both carry letter **and** answer text for text questions; figure/diagram
answers may be blank (Science Q7: letter `A`, no text).

## 3. Extraction method (`scripts/extract-board-prev2.py`)

1. **Stems reused** from `.cache/boardprev/sample.json` (prior prototype's
   text gates unchanged); Q numbers parsed from each stem's `source`.
2. **MS parsed per set code** — Science: slice the combined PDF by its
   `Q.P. CODE` general-instructions headers, then Section A→B anchors
   (`1.` … `20.`), letter via `^([A-D])\s*/`; Maths: Section A anchors,
   first `(X)` token in each `Sol.` block (Q2's letter trails fraction
   glyphs). Page furniture (`N | P a g e`, running heads) and trailing
   lone-`1` marks stripped at line level.
3. **Verified ⇔** MS letter present **and** normalised MS answer text
   equals the chosen option (case/punctuation/spacing-insensitive;
   words/numbers exact). Else excluded + counted (`KEY_MISMATCH` /
   `LETTER_ONLY_NO_ANSWER_TEXT` / `NO_MS_LETTER`). Nothing guessed.
4. Output `.cache/boardprev2/sample.json` —
   `[{subject, questions:[{question, options, correctIndex, source}]}]`,
   verified only; `source` appends the MS set + URL. Syntax-checked
   (`py -m py_compile`, exit 0); re-runnable offline from cached ZIPs.

First run caught and fixed two bugs before any output shipped:
unstripped anchor lines (Science keys came back `{}`) and a
`None in "ABCD"` membership crash — both guarded and re-verified.

## 4. Results

**24 / 24 text-clean stems answer-verified; 0 mismatches.**

| Subject (paper set → MS set) | Candidates | Text-clean | MS letters parsed | **Verified (shipped)** | Excluded (text-failed, MS letter exists) |
| --- | ---: | ---: | ---: | ---: | --- |
| Science 2025 `31-1-1` → `31/1/1` | 20 | 17 | 20/20 | **17** | 3 — Q3 (pH table `FRACTION_SPLIT`/`TABLE_LAYOUT`; MS `D`), Q5 (`GARBLED_GLYPH`; MS `C`), Q7 (`IMAGE_DEPENDENT` electron-dot diagrams; MS `A`) |
| Maths Std 2024 `30-2-1` → `30/2/1` | 20 | 7 | 20/20 | **7** | 13 — Q1,2,7,8,9,10,13 (`FRACTION_SPLIT`), Q6,14,17 (`IMAGE_DEPENDENT`), Q11 (`GLYPH_SUBSTITUTED`), Q15 (`DUPLICATE_OPTIONS`), Q19 (`SUPERSCRIPT_FLATTENED`) |

Keys (Q1–Q20): Science `D B D A C B A C D C C D A B D D B C A B`;
Maths `B C A D A C C D C B D A C B A B D B A D`.

`sample.json` (15,299 B) schema-checked independently: both subjects,
every question has exactly `{question, options[4 distinct], correctIndex ∈ 0..3, source}`, **no nulls** —
the prior `correctIndex: null` blocker is gone for these 24.

### Spot-checks (MS page vs `sample.json`, independent reads)

1. **Science Q1** — MS p.3: `1. D / 1: 8`. Sample: `correctIndex 3`,
   option `1 : 8`. ✅ (punctuation-only difference; normaliser handles)
2. **Science Q12** — MS p.3: `12. D / Cytoplasm and Oxygen deficient muscle cells`.
   Sample index 3, identical text. ✅
3. **Maths Q5** — MS p.4: `5. Sol. (A) 1650`. Sample index 0, `1650`. ✅
4. **Maths Q20 (A/R)** — MS p.8: `Sol. (D) Assertion (A) is not true but Reason (R) is true.`
   Sample index 3, identical option wording. ✅
5. **Negative control** — Science Q7 has MS letter `A` but sample excludes
   it (options are undrawn electron-dot diagrams); Maths Q1 has MS `B`
   but its fraction options failed text gates. Letters present ≠ shipped. ✅

## 5. Scale-up verdict: **GO** (phased), blockers remaining

The governing constraint from `BOARD_PREV_PAPER_PIPELINE.md` §7 — *"keys
are the gating cost"* — is **removed**: official per-set MS ZIPs exist for
every set in both paper ZIPs (and, by listing, for Science 2024 + Maths
2025 too). All 30 MS PDFs inventoried are text-bearing, including keys
for the 12 scanned paper sets (Science 31/4–31/6, Maths 30/1) — OCR of
papers, when it lands, meets keys already parsed.

| Phase | Scope | Gate to clear |
| --- | --- | --- |
| 1 — ship pilot | These 24 verified MCQs (1 text set × 2 subjects) | none — done; dedupe + host as JSON (~15 KB) |
| 2 — text sets complete | All text-layer sets, 2024+2025 Science/Maths-Std (≈42 sets, ~840 candidates → ~500 text-clean at observed 85%/35% rates) | fraction-geometry reconstruction (Maths Q1/7/8/9/10/13 class); figure crops or exclusion for `IMAGE_DEPENDENT` (~15% of Maths); stem-hash dedupe across sets/years |
| 3 — scanned sets | OCR the 12/33 scanned paper sets (+2024 Sci / 2025 Maths scans) | Tesseract/cloud OCR + confidence QA; MS keys already text-ready |

**Remaining blockers (honest list):**

1. **Figure-dependent questions** — Science Q7 (diagrams *are* the
   options), Maths Q6/Q14/Q17 ("given figure"): need cropped figure
   images hosted beside text, or permanent exclusion (~4/40 here).
   MS letters exist for all of them; text does not.
2. **Fraction splits (Maths)** — 6/13 Maths exclusions are split-line
   fractions/coordinate pairs; span-geometry pairing (num/den by x/y)
   recovers most; `√` glyphs absent from text layer (Q15) need crops.
3. **Scanned paper sets: 12/33 (36%)** — unchanged from prior doc; keys
   solved, stems still need OCR.
4. **Harvest discipline** — filenames drift yearly and are messy
   (combined `1 to 3` Science files; `Marking scheme 30 4 1.pdf`;
   2024 Science `set no.` names; 2025 `Math.zip` bundling Basic+Standard).
   Map sets by the paper-code *inside* the MS PDF, re-harvest both
   indexes (`question-paper.html` + `marking-scheme.html`) each cycle.
5. **Redistribution note** — MS PDFs are headed "Strictly Confidential
   (For Internal and Restricted use only)". This prototype extracts only
   question/option/answer facts into cache JSON; hosting should ship the
   derived MCQ JSON (not mirror MS PDFs) and get a terms review first.

## 6. Recommendation

**GO — ship the 24-question verified pilot, then Phase 2.** Previous-year
papers are now on the same footing as the SQP route (official paired
key), minus figure/fraction recovery. A naive scrape is still no-go:
40% of candidates (16/40) fail text/figure gates and must stay excluded
until reconstruction/crops/OCR land — extraction, not keys, is the work now.
