# CBSE Class X Previous-Year Paper MCQ Pipeline — Feasibility Prototype

- **Date:** 2026-12-10
- **Question:** can official previous-year Class X board papers (Science +
  Mathematics Standard) be machine-extracted into a hosted MCQ practice bank
  (question + 4 options + correct answer), as `docs/BOARD_PYQ_PIPELINE.md`
  scoped the 2025-26 SQP version?
- **Prototype:** `scripts/extract-board-prev.py` →
  `.cache/boardprev/sample.json` (text-clean stems/options) +
  `.cache/boardprev/extraction-report.json` (ZIP/set inventory + per-question
  pass/fail codes).
- **Scope honoured:** nothing written to `db/`, `public/`, `lib/` or `app/`
  (only `scripts/`, `docs/`, `.cache/boardprev/`).

## Verdict up front

**Stem extraction: GO for text-layer sets** (Science 17/20, Maths 7/20 clean).
**Verified hosted bank: NO-GO today** — neither ZIP contains a marking
scheme, so **0/40** extracted MCQs have an officially verified key
(`correctIndex: null`, `answerVerified: false` everywhere; nothing guessed).
Second blocker: **12 of 33 regular sets across the two ZIPs are scanned
image-only PDFs** (0 text chars) and need OCR before extraction at all.
The SQP route (27/40 fully verified) remains the only ship-ready bank; this
pipeline becomes viable once a sourced, human-verified key exists per set.

## 1. Sources located and probed

Probed with `execute` → `fetch` (HEAD, Mozilla UA) 2026-12-10, including every
Class X entry under `cbsePrevious` in `db/board-paper-links.json`, plus the
live index `https://www.cbse.gov.in/cbsenew/question-paper.html` (200,
`text/html`, 51,254 B; hrefs harvested — filenames drift by year, e.g.
2024 `SCIENCE.zip` vs 2025 `086_Science.zip`, so URLs are harvested, never
guessed):

| URL | Status | Size (Content-Length) |
| --- | --- | ---: |
| `…/question-paper/2025/X/086_Science.zip` | 200 `application/x-zip-compressed` | 43,732,463 B |
| `…/question-paper/2024/X/MATHEMATICS_STANDARD.zip` | 200 `application/x-zip-compressed` | 35,258,998 B |
| `…/question-paper/2025/X/041_Mathematics_Standard.zip` (not taken) | 200 | 54,529,382 B |
| `…/question-paper/2024/X/SCIENCE.zip` (not taken) | 200 | 43,196,021 B |

Downloaded via shell `curl.exe -L` into `.cache/boardprev/` (both ≤80 MB):
`086_Science_2025.zip` (43,732,463 B) and `MATHEMATICS_STANDARD_2024.zip`
(35,258,998 B) — the two entries already listed in `db/board-paper-links.json`.
Sizes match the probe exactly; `zipfile.testzip()` passes on both.

## 2. ZIP structure (the §6.1 prediction, confirmed)

| ZIP | Entries | PDFs | Unpacked | Marking schemes |
| --- | ---: | ---: | ---: | --- |
| `086_Science_2025.zip` | 20 (1 folder + 19 PDFs) | 19 | 45,902,539 B | **none** |
| `MATHEMATICS_STANDARD_2024.zip` | 17 (1 folder + 16 PDFs) | 16 | 36,020,867 B | **none** |

- Every entry is a **question paper only**: regular sets
  (`31-1-1_Science.pdf` …, `30-2-1(Mathematics Standard).pdf` …) plus one
  visually-impaired variant each (`31 (B)_Science for Visually Impaired
  Candidates.pdf`, `30(B) Mathematics.pdf` — the latter even has a different
  38-question structure). A filename scan for `marking|answer[_-]?key|solution`
  hits **0 of 35 PDFs**; the index page likewise has no marking-scheme links
  (word "marking" absent). This confirms `BOARD_PYQ_PIPELINE.md` §6.2: the
  SQP↔MS pairing that made that prototype safe does not exist for board papers.
- **Set heterogeneity inside one ZIP is the headline finding.** Inventory of
  all 35 PDFs (pages, total text chars, images) is in the report; summary:

  | Subject ZIP | Text-layer sets | Scanned (0 chars) sets | VI variant |
  | --- | --- | --- | --- |
  | Science 2025 (19 PDFs, 27/24/32 pp.) | 9 — series 31/1, 31/2, 31/3 (0.74–1.00 MB ea.) | 9 — series 31/4, 31/5, 31/6 (3.5–4.1 MB ea.) | 1 (scanned) |
  | Maths Standard 2024 (16 PDFs, 16–24 pp.) | 12 — series 30/2–30/5 (0.50–3.16 MB ea.) | 3 — series 30/1 (4.5–4.6 MB ea.) | 1 (text, excluded) |

  So **12/33 regular sets (36%) have no text layer at all** — a naïve
  "extract the first PDF" pipeline silently produces nothing for Science
  31/4–31/6 or Maths 30/1. The extractor inventories every PDF and auto-picks
  the first text-bearing, non-VI set (Science `31-1-1`, Maths `30-2-1`);
  `--science-pdf/--maths-pdf` override (forcing the scanned Maths `30-1-1`
  correctly hard-fails with "No English text lines", writing no output).

## 3. Tool and method

- **Available and used: PyMuPDF** (`import pymupdf`, reports 2.1) under the
  `py` launcher (Python 3.14.3), span-level `get_text("dict")` exactly as in
  the SQP prototype; ZIP handling is stdlib `zipfile`; downloads are shell
  `curl.exe` (script re-downloads + PK-header check if a ZIP is missing).
- **Checked and unavailable:** `pypdf`, `PyPDF2`, `pdfminer` (not installed),
  `pdftotext`, `unzip`, `tesseract` (not on PATH). Nothing was pip-installed;
  scanned sets therefore cannot be OCR'd in this environment.
- **Adaptations vs the SQP extractor** (all forced by real prev-paper quirks):
  1. *Bilingual interleaving.* Both chosen sets alternate Hindi/English pages
     (Science: Hindi p.2, English p.3, Hindi p.4, English p.5…; Maths 30/2 is
     the same pattern). Question numbers repeat per language, so only
     **English pages** are kept (ASCII-letter ratio ≥0.75 over letters +
     private-use glyphs; Maths Hindi pages use a legacy font whose glyphs are
     private-use codepoints). Kept: Science pp. 3,5,…,27; Maths pp. 3,5,…,23.
  2. *Marks line* is a lone `1` between stem and options (Maths). Searching the
     whole block for a lone digit misreads fraction denominators as marks and
     deletes them (caught in dev: Maths Q1/Q9/Q13 lost option fragments) —
     now only a lone `1` **before the first option marker** counts.
  3. *New gates:* `DUPLICATE_OPTIONS` (identical options after cleaning —
     Maths Q15's `√5` lost its radical, making A≡B "5 units");
     `GARBLED_GLYPH` (private-use/control glyphs or the legacy-font set
     `÷øöçèæÐ`); `GLYPH_SUBSTITUTED` (`DABC`-style token where △ extracted
     as the letter D, in a similarity/geometry context).
  4. *Fraction rule (b):* a numerator/denominator pair **inside one option**
     (`(C) 1` / `2` → "1 2") fails even when lines aren't consecutive;
     a complete lone numeric option (`(A)` / `1%`) still passes.
  5. *Ordinal exemption:* raised `st/nd/rd/th` suffixes ("11th") are
     conventional, not flattening losses (Maths Q16).
  6. *A/R preamble* detection uses a 2-line window and counts
     `17 to 20` / `19 and 20` from the full block (Science Q18–Q20 initially
     lost their shared options; fixed and re-verified).
  7. Maths `\x01` is the inter-word space in the 2024 font — normalised at
     load (private-use glyphs deliberately kept for gate 3).

## 4. Results: extracted vs failed

**Total: 24 / 40 MCQs text-clean (60%); 0 / 40 answer-verified.**

| Subject (set) | Candidates | Text-clean → `sample.json` | Text failures | Answer-verified |
| --- | ---: | ---: | ---: | ---: |
| Science 2025, `31-1-1` | 20 | **17** (85%) | 3 | 0 (no MS in ZIP) |
| Maths Standard 2024, `30-2-1` | 20 | **7** (35%) | 13 | 0 (no MS in ZIP) |

Every candidate also carries `NO_MARKING_SCHEME_IN_ZIP` in the report
(`correctIndex: null`, `answerVerified: false` in `sample.json`). The script
does parse an official MS *if one is ever supplied* (`--marking-scheme PATH`
or an MS entry inside a future ZIP — SQP patterns); that path is unexercised
here because no MS exists to exercise it.

### Failures by question

| Subject | Q | Codes | Why |
| --- | --- | --- | --- |
| Science | 3 | FRACTION_SPLIT, TABLE_LAYOUT | pH scale 1–14 flattens to 13 isolated numeric lines; A–D positions on the scale are spatial — pairing lost |
| Science | 5 | GARBLED_GLYPH (+FRACTION_SPLIT) | Q3's scale labels (`↑↓` private-use glyphs + stray `D C B A`) extract at the foot of Q5's page and attach to Q5's block |
| Science | 7 | OPTIONS_INVALID, IMAGE_DEPENDENT | "formation of magnesium oxide is correctly shown in option:" — options are electron-dot diagrams; zero option text extracted |
| Maths | 1, 7, 8, 9, 10, 13 | FRACTION_SPLIT | Fraction options on split lines (`1`/`2`, `–3`/`7`, coordinate pairs); Q9 stem `1/a + 1/b` also split |
| Maths | 2 | FRACTION_SPLIT, GARBLED_GLYPH | Coordinate options are legacy-font glyphs (`÷øöçèæ`) + 34 isolated fragments |
| Maths | 6, 14, 17 | IMAGE_DEPENDENT | "given figure" stems (similar triangles / tangents); Q17 also `ÐCAT` glyph (`Ð` for ∠) |
| Maths | 11 | GLYPH_SUBSTITUTED | △ extracted as `D`: options read `DADP ~ DCBA` |
| Maths | 15 | DUPLICATE_OPTIONS | Radical dropped: A and B both extract as "5 units" (B should be √5) |
| Maths | 19 | SUPERSCRIPT_FLATTENED | 90° degree + `1/3`, `2√2/3` fractions flattened in the Assertion stem |

All four shared-option A/R questions pass the text gates on both subjects
(Science Q17–20, Maths Q20; Maths Q19 fails on its own stem).

## 5. Quality spot-checks (independent read of paper pages vs `sample.json`)

1. **Science Q1** (PDF p.3) — paper: mass ratio `(MH : MO)`, options
   `8:1 / 2:1 / 1:2 / 1:8`. `sample.json`: identical stem and options. ✅
2. **Science Q17 (A/R, shared options)** (PDF p.11) — stem "Decomposition
   reactions are generally endothermic…" with the four shared codes harvested
   from Q16's tail. `sample.json`: byte-identical options to the printed
   codes. ✅ (Same check passes Q18–Q20 and Maths Q20 vs PDF p.13.)
3. **Maths Q5** (PDF p.7) — "HCF (2520, 6600) = 40 and LCM = 252×k",
   options `1650/1600/165/1625`. `sample.json`: identical. ✅
4. **Science Q12 pathway** (PDF p.9) — `Glucose (a) ⎯⎯⎯ → Pyruvate … (b) …
   → Lactic acid` extracts in order; cosmetic long-dash arrows retained,
   sites a/b unambiguous in text order. ✅ (pass, cosmetic only)
5. **Failure spot-checks:** Maths Q1 options extract as `1 2`/`–1 2` (gate
   correctly rejects rather than hosting "1 2"); Maths Q15 A≡B (rejected);
   Science Q16 in the *first dev run* absorbed the A/R preamble's first line
   into option D (`99% For Questions number 17 to 20…`) — the 2-line-window
   preamble fix removed it; final `sample.json` Q16 option D is exactly `99%`.

Known cosmetic artefacts in passes (same class as the SQP report):
subscripts after letters read conventionally (`Al3O4`, `x2`, `a15`, `cm2`),
`252 ́ k` spacing. No pass contains a private-use/divide-garble glyph.

## 6. Sample output semantics

`.cache/boardprev/sample.json` (13,576 B): `[{subject, questions:[{question,
options[4], correctIndex, source, answerVerified}]}]` — 17 Science + 7 Maths.
`correctIndex` is `null` and `answerVerified` is `false` on **every** entry:
these are clean stems/options awaiting a key, **not** yet usable practice
items. Anything downstream must treat `correctIndex: null` as "do not render
as a quiz item".

Re-run (parameterised, repo-relative defaults; ZIPs cached after first run):

```
py scripts/extract-board-prev.py
py scripts/extract-board-prev.py --subject science
py scripts/extract-board-prev.py --subject maths --maths-pdf .cache/boardprev/unpacked/MATHEMATICS_STANDARD/30-1-1(Mathematics\ Standard).pdf   # scanned set -> hard-fails, no output
py scripts/extract-board-prev.py --marking-scheme <official-MS.pdf>           # the day an official MS is sourced
```

## 7. Scale-up plan to a full hosted bank

**Roadmap (Class X; harvested from the index each cycle, never guessed):**

| Phase | Scope | Sets | Candidates | Text-clean (est.) | Keys needed |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 — pilot | 1 text-layer set × Science + Maths-Std × 2023/2024/2025 | 6 | 120 | 24/40 rate → ~72 | 120 (educator-verified) |
| 2 — text-layer complete | all text sets, 3 yrs × 2 subjects | 63 (27 Sci + 36 Maths) | 1,260 | ~710 (Sci ~85%, Maths ~35%) | 1,260 |
| 3 — scanned + more | OCR 36 scanned sets (3 yrs), + Maths Basic / Social Science | +36 (+new subjects) | +720 | OCR yield TBD after QA | +720 |

Phase-2 rates assume the observed per-subject text-clean rates transfer across
years (Science 9 text sets/yr, Maths 12). Dedupe by normalised-stem hash is
required: sets within a year differ, but questions recur across years/sets.

**Answer keys are the gating cost, not extraction.** CBSE publishes no MS for
previous-year papers in these ZIPs (verified §2; the index has none either).
Options, in order of safety: (a) commission educator solving with double-key
verification — 1,260 keys × ~2–3 min ≈ **42–63 expert-hours** for phase 2;
(b) license a reputable solutions publisher's keys and spot-audit;
(c) *not* acceptable: solver-LLM keys without human QA, or scraping
unofficial sites unchecked. Until a key source is chosen, `correctIndex`
stays `null` by construction.

**Figure/fraction recovery (phase 2+):** geometry-aware reconstruction from
the span data already retained (fraction numerator/denominator pairing by
x/y position would recover Maths Q1/7/8/9/10/13; `√` glyphs are absent from
the text layer entirely in Q15 — those need cropped-image options).
Figure-dependent questions (Maths Q6/14/17, Science Q7) need cropped figure
images hosted beside the text, or exclusion — exclusion costs ~15% of Maths.

**OCR (phase 3):** install Tesseract (absent here) or a cloud OCR; scanned
sets are 24–32 pp. at 3.5–4.6 MB. OCR output needs the same gates plus a
confidence threshold — expect text-clean rates *below* the text-layer rates.

**Size estimates (measured + index probes):**

| Artefact | Size |
| --- | ---: |
| One subject-year ZIP download | 35–55 MB (observed: 35.3, 43.2, 43.7, 54.5 MB) |
| Unpacked PDFs per subject-year | 36.0 MB (Maths 2024) – 45.9 MB (Science 2025) |
| Per-set PDF | 0.4 MB (VI) – 4.6 MB (scanned); text sets 0.5–3.2 MB |
| Extracted JSON | ~0.57 KB/question → 24 Q = 13.6 KB; ~2,000 Q ≈ 1.1 MB |
| Phase-2 hosted JSON (if PDFs not mirrored) | < 1 MB + optional figure crops |
| Phase-2 if per-set PDFs mirrored | ~80–100 MB for 63 text sets |

One-off cache downloads for 3 years × 2 subjects ≈ 210–330 MB (build machine
only; the hosted bank itself is the JSON, plus crops). Annual maintenance:
re-harvest the index (new year folder, filename drift), re-probe, re-run.

## 8. Recommendation

**GO — phased, key-first.** (1) Ship nothing from previous-year papers until
keys exist (the SQP bank's 27 verified MCQs remain the hosted set).
(2) Phase 1 pilot: one text-layer set per subject-year (2023–2025) with
educator-verified keys — 120 keys proves the full loop (harvest → extract →
key QA → host) at small cost. (3) Phase 2: all text-layer sets + fraction
geometry reconstruction. (4) Phase 3: OCR for the 36% scanned sets.
A naive text-only previous-year bank scraped today would be **no-go**:
60% stem yield, 0% answer-verified — extraction was never the hard part here.
