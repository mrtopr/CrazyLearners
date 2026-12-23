# Maharashtra Board (MSBSHSE / Balbharati) — Class 10 Science Scope

- **Date probed:** 2026-12-10
- **Pilot deliverable:** `db/notes/class-10-mh-science-part1.json` (4 chapters, **not registered in any manifest** — see ID warning below)
- **Prior research read:** `docs/BOARDS_SCOPE_RESEARCH.md` §4 (Maharashtra question-paper feed)
- **Method:** every URL below was probed live with `execute` → `fetch`, Mozilla UA
  (`Mozilla/5.0 … Chrome/124.0 Safari/537.36`), HEAD first, recording status + `content-type`.
  Exactly **2 PDFs were downloaded** to `.cache/mhboard/` for inspection (Part 1 + Part 2).
  Text was extracted locally and the pilot notes are original paraphrase grounded in that
  extracted text (headings, exercise stems, worked examples). No syllabus content was fabricated.

> ### ⚠️ ID / MANIFEST WARNING — maintainer action required before registration
>
> The pilot deliberately uses `chapterNumber` 1–4 with **ids `c10-mhscience-<n>-<slug>`** and
> `subjectSlug: "science"`, `bundleKey: "class-10-mh-science"`.
> The apparent manifest generator pattern `c{grade}-{subjectSlug}-{n}-{slug}` would instead
> produce `c10-science-1-gravitation`, `c10-science-2-periodic-classification-of-elements`,
> `c10-science-3-chemical-reactions-and-equations`, `c10-science-4-effects-of-electric-current`
> — ids in the **same `c10-science-*` namespace as the CBSE bundle** (`db/notes/class-10-science.json`,
> ids `c10-science-1-…` … `c10-science-13-…`).
> Verified check on 2026-12-10: those four would-be strings do not literally equal any current
> CBSE id (slugs differ), but the namespace/prefix collision and the shared `subjectSlug`
> routing would be ambiguous and fragile. **Do not register this bundle until the maintainer
> overrides id generation for `class-10-mh-science` (preserving the `c10-mhscience-…` ids in
> the file) and confirms routing distinguishes it from CBSE `class-10-science`.** This pass
> did not touch any manifest, per instructions.

---

## 1. Textbook access verdict: ✅ ACCESSIBLE (text-extractable, official)

An official, text-accessible Class 10 Science textbook PDF **exists and was inspected**:

| Book | Official URL (verified 200) | Size | Pages | Extracted text |
| --- | --- | ---: | ---: | ---: |
| Science and Technology, Standard Ten, **Part 1** | `https://books.ebalbharati.in/pdfs/1003000265.pdf` | 8,450,068 bytes | 156 | 369,796 chars |
| Science and Technology, Standard Ten, **Part 2** | `https://books.ebalbharati.in/pdfs/1003000270.pdf` | 13,962,973 bytes | 132 | 274,846 chars |

- Host is the official Balbharati e-book service (`books.ebalbharati.in`, mirror `ebooks.ebalbharati.in`
  serves identical files/sizes). The bare `balbharati.in` / `www.balbharati.in` hosts do **not** resolve
  (see probe log) — link the `books.` host form.
- Imprint (extracted pp. iii–iv of each part): Maharashtra State Bureau of Textbook Production and
  Curriculum Research, Pune ("Balbharati"). Permission note records enforcement from academic year
  2018-19 (coordination committee meeting 29.12.2017). PDF metadata: created 2022-07-01 with Adobe
  Acrobat Pro DC. **Currency caveat:** re-probe for a newer edition code before scaling — adjacent
  guessed codes are not valid (…0271 → 404); never guess eBalbharati codes.
- Structure (extracted "Academic Planning" pages): Part 1 = 10 chapters, mainly Physics and Chemistry;
  Part 2 = 10 chapters, mainly Biology, Environment, Microbiology, Biotechnology. The two books are
  a technical split of one integrated Science and Technology course; first five chapters of each part
  are taught in the first session, next five in the second, with a 40-mark written + 10-mark practical
  examination per session (textbook's own planning note — no per-chapter weightage is stated there).

### Extraction tooling check (local machine)

| Tool | Result |
| --- | --- |
| `pypdf` | not installed |
| `PyPDF2` | not installed |
| `pdfminer` | not installed |
| `fitz` / PyMuPDF | ✅ present (reported 2.2; emits deprecation FutureWarning in favour of `import pymupdf`) |
| `pdftotext` | not found on PATH |

Extraction used `fitz` `page.get_text()` → per-page text files in `.cache/mhboard/*.txt`.
Output is clean, correctly ordered body text (cover pages are image-only: 0 chars on PDF pp. 1–2),
including the contents pages — fully sufficient to ground chapter notes.

## 2. Probe log (every URL tried)

Live probe, Mozilla UA, 2026-12-10. "HEAD" rows are HEAD responses unless noted.

| URL | Method | Status | Content-Type | Length |
| --- | --- | ---: | --- | ---: |
| `https://mahahsscboard.in/` | HEAD | 200 | `text/html` | 1,040 |
| `https://www.mahahsscboard.in/` | HEAD | 200 | `text/html` | 1,040 |
| `https://mahahsscboard.in/en/questionPaper/__data.json` | HEAD | 200 | `application/json` | 179,426 |
| `https://mahahsscboard.in/9/studentAndSyllabus/sscGeneral` | HEAD | 200 | `text/html` | 1,056 (SPA shell) |
| `https://mahahsscboard.in/9/studentAndSyllabus/sscGeneral/__data.json` | GET | 200 | `application/json` | 25,535 |
| `https://mahahsscboard.in/model-question-papers/__data.json` | GET | 200 | `application/json` | 36 (redirect to `/en`) |
| `https://mahahsscboard.in/en/model-question-papers/__data.json` | GET | 404 | `text/html` | 1,044 |
| `https://mahahsscboard.in/en/questionPaper/__data.json?x-sveltekit-invalidated=01` | GET | 200 | `application/json` | 63 (skip-nodes variant; plain form above is the feed) |
| `https://ebalbharati.in/` | HEAD | 200 | `text/html; charset=utf-8` | 36,384 |
| `https://books.ebalbharati.in/` | HEAD | 200 | `text/html; charset=utf-8` | 71,883 |
| `https://ebooks.ebalbharati.in/` | HEAD | 200 | `text/html; charset=utf-8` | 71,883 |
| `https://balbharati.in/` | HEAD | error | — (`ECONNREFUSED`) | — |
| `https://www.balbharati.in/` | HEAD | error | — (`ENOTFOUND`) | — |
| `https://books.ebalbharati.in/pdfs/1003000265.pdf` (Part 1) | HEAD | **200** | `application/pdf` | **8,450,068** |
| `https://books.ebalbharati.in/pdfs/1003000270.pdf` (Part 2) | HEAD | **200** | `application/pdf` | **13,962,973** |
| `https://ebooks.ebalbharati.in/pdfs/1003000265.pdf` (mirror) | HEAD | 200 | `application/pdf` | 8,450,068 |
| `https://ebooks.ebalbharati.in/pdfs/1003000270.pdf` (mirror) | HEAD | 200 | `application/pdf` | 13,962,973 |
| `https://books.ebalbharati.in/pdfs/1001000265.pdf` (probed, not used — non-English-medium candidate by search result) | HEAD | 200 | `application/pdf` | 8,824,095 |
| `https://books.ebalbharati.in/pdfs/1003000271.pdf` (guessed adjacent code) | GET | **404** | `text/html` | 1,245 — excluded; codes are not sequential-guessable |

Board syllabus pages follow the same SvelteKit pattern found in the earlier research: the HTML
route is a ~1 KB shell and data lives at `__data.json`. The SSC subjects/syllabus data endpoint
above returns JSON (25,535 bytes) but was **not parsed for syllabus text in this pass** — the
textbook itself is the grounded source for the pilot, which is the stronger evidence anyway.
Question-paper access is already covered by `docs/BOARDS_SCOPE_RESEARCH.md` §4 / `db/board-paper-links.json`
(SSC Science & Technology-I subject code 72, Mathematics-I Algebra 71 in that feed).

## 3. Chapter list found (from extracted contents pages)

### Part 1 — Science and Technology Part 1 (Physics + Chemistry mainly)

| # | Chapter (printed p.) | # | Chapter (printed p.) |
| --- | --- | --- | --- |
| 1 | Gravitation (1) | 6 | Refraction of light (73) |
| 2 | Periodic Classification of Elements (16) | 7 | Lenses (80) |
| 3 | Chemical reactions and equations (30) | 8 | Metallurgy (93) |
| 4 | Effects of electric current (47) | 9 | Carbon compounds (110) |
| 5 | Heat (62) | 10 | Space Missions (135) |

### Part 2 — Science and Technology Part 2 (Biology / Environment / Microbiology / Biotechnology)

| # | Chapter (printed p.) | # | Chapter (printed p.) |
| --- | --- | --- | --- |
| 1 | Heredity and Evolution (1) | 6 | Animal Classification (61) |
| 2 | Life Processes in Living Organisms Part-1 (12) | 7 | Introduction to Microbiology (77) |
| 3 | Life Processes in Living Organisms Part-2 (22) | 8 | Cell Biology and Biotechnology (88) |
| 4 | Environmental management (36) | 9 | Social health (101) |
| 5 | Towards Green Energy (47) | 10 | Disaster Management (109) |

(Printed page numbers are the textbook's own contents-page numbers, verified in extracted text.
Part 2 chapters 2–3 are one NCERT-style topic split in two MH chapters.)

In total: **20 textbook chapters** across the two parts constitute MH Class 10 Science
(subject code 72 per the board question-paper feed). How the board numbers/maps them for
examinations (per-session halves of each part) is stated in each part's Academic Planning page.

## 4. Overlap vs NCERT Class 10 Science (repo bundle `class-10-science`, 13 chapters)

Title-level mapping against `db/notes/class-10-science.json` (titles/book codes read directly);
content-level confidence is high only for pilot chapters 1–4, which were extracted and read.

| MH chapter | Closest NCERT Ch. (repo) | Overlap verdict |
| --- | --- | --- |
| P1-1 Gravitation | — none in the 13 | **New.** No gravitation chapter in the repo's NCERT Class 10 set (Kepler/Newton law, g, escape velocity, weightlessness are MH-specific here). |
| P1-2 Periodic Classification of Elements | — none in the 13 | **New.** Triads → octaves → Mendeleev → Moseley modern law + periodic trends; no counterpart chapter in the repo NCERT bundle. |
| P1-3 Chemical reactions and equations | Ch.1 Chemical Reactions and Equations (`jesc1/1`) | **High topic overlap, different placement.** Same core (conservation of mass, balancing, 4 types, redox, corrosion/rancidity themes) but MH puts it 3rd, after Gravitation + Periodic, and the textbook's examples/exercises differ. Notes must not be copied from the CBSE chapter. |
| P1-4 Effects of electric current | Ch.11 Electricity + Ch.12 Magnetic Effects | **High overlap, combined.** MH merges heating/power/kWh/fuse (NCERT-11 territory) with magnetic effects, motor and AC/DC generators (NCERT-12 territory) into one chapter. |
| P1-5 Heat | — ( Heat/specific heat sits outside NCERT Class 10) | New relative to NCERT-10 set. |
| P1-6 Refraction of light | Ch.9 Light: Reflection and Refraction (part) | Partial. |
| P1-7 Lenses | Ch.9 Light (part) | Partial. |
| P1-8 Metallurgy | Ch.3 Metals and Non-Metals (related) | Partial/related — MH chapter is metallurgy-centred. |
| P1-9 Carbon compounds | Ch.4 Carbon and its Compounds | High topic overlap (different textbook treatment). |
| P1-10 Space Missions | — | New. |
| P2-1 Heredity and Evolution | Ch.8 Heredity (related) | Partial-high — MH adds evolution/DNA-expression framing (extracted opening verified). |
| P2-2 / P2-3 Life Processes Parts 1–2 | Ch.5 Life Processes | Partial — one NCERT topic split into two MH chapters. |
| P2-4 Environmental management | Ch.13 Our Environment (related) | Partial. |
| P2-5 Towards Green Energy | — (energy/environment adjacency) | Mostly new. |
| P2-6 Animal Classification | — | New. |
| P2-7 Introduction to Microbiology | — | New. |
| P2-8 Cell Biology and Biotechnology | — | New. |
| P2-9 Social health | — | New. |
| P2-10 Disaster Management | — | New. |

Practical consequence: roughly **a third of MH Science is genuinely new content** vs the NCERT-10
bundle (Gravitation, Periodic Classification, Heat, Space Missions, most of Part 2); the rest
overlaps topically but with different sequencing, examples and exercise style, so each MH chapter
still needs its own notes authored from the MH textbook — reuse of CBSE note text is not appropriate.

## 5. Pilot coverage (`db/notes/class-10-mh-science-part1.json`)

First **4 chapters of Part 1 only**, per brief. Schema is identical to
`db/notes/class-10-socialscience.json` / `class-10-science.json` entries (same 24 fields,
verified programmatically): `bundleKey "class-10-mh-science"`, `classGrade 10`,
`subjectSlug "science"`, `subject "Science"`, `examTags ["Maharashtra Board"]`,
`ncertBookCode null`, `ncertChNum null`,
`additionalPdfs [{label: "Official Maharashtra Board Class 10 Science textbook",
readerHref: "/exams/state-boards", externalUrl: "https://books.ebalbharati.in/pdfs/1003000265.pdf"}]`
(the verified Part 1 PDF — all four pilot chapters are in Part 1).

| # | MH chapter | id (pilot) | Sections | Formulas | Solved examples |
| --- | --- | --- | ---: | ---: | ---: |
| 1 | Gravitation (printed pp. 1–15) | `c10-mhscience-1-gravitation` | 4 | 5 | 2 (Moon escape velocity 2.37 km/s; Earth→Moon mass/weight 5 kg / 8.17 N) |
| 2 | Periodic Classification of Elements (16–29) | `c10-mhscience-2-periodic-classification-of-elements` | 4 | 3 | 2 (Li-Na-K triad mean; config. 2,8,2 → Z=12, group 2, period 3) |
| 3 | Chemical reactions and equations (30–46) | `c10-mhscience-3-chemical-reactions-and-equations` | 4 | 6 | 2 (2NaOH+H₂SO₄ balancing; NiO+H₂ redox identification) |
| 4 | Effects of electric current (47–61) | `c10-mhscience-4-effects-of-electric-current` | 4 | 5 | 2 (100 W / 3 A → R≈11 Ω; 100 W+60 W parallel → 0.72 A) |

Grounding: headings, laws, constants and exercise items are taken from the extracted Part 1 text
(printed pp. 1–61 = PDF pp. 11–71). Prose is original paraphrase; no textbook passages are reproduced.
`weightage` is set to `"Medium"` for all four as a **placeholder only** — the extracted textbook
states the 40+10 mark session pattern but no per-chapter weightage, so no official weightage is claimed.

Validation performed: file parses as JSON; all 24 schema fields present in every entry;
no id collides with any current CBSE `class-10-science.json` id; required MH values asserted.

## 6. Blockers & risks

1. **Manifest/id routing (blocking for registration, not for content):** see the warning box at
   the top. `subjectSlug "science"` + generator-produced `c10-science-*` ids would entangle the
   MH bundle with CBSE routing. Maintainer must special-case `class-10-mh-science` before registering.
2. **No official per-chapter weightage verified.** Placeholder `"Medium"` must be replaced if/when
   an official MSBSHSE blueprint is confirmed; the textbook planning pages give only session marks (40+10).
3. **Edition currency.** Inspected PDFs carry 2018-19 enforcement / 2022 file creation. The eBalbharati
   library is the live catalogue; re-probe codes there before scaling (codes are opaque — the guessed
   neighbour …0271 returned 404). If a newer edition exists, chapter pagination/content must be re-verified.
4. **Copyright / reuse.** The textbook imprint reserves all rights (extracted p. B). The pilot therefore
   links the official PDF externally (`/exams/state-boards` reader href + `externalUrl`) and paraphrases.
   Do not rehost the PDFs or lift passages without separate clearance.
5. **Syllabus-page parsing not done.** `mahahsscboard.in` syllabus routes are SPA shells; their
   `__data.json` exists (25,535 bytes for SSC subjects) but was not unflattened this pass. Textbook
   contents + Academic Planning pages served as the syllabus evidence; cross-check against the board
   feed if examination-mapping (session halves, subject code 72 split into papers) is needed later.
6. **Maths not probed.** This pass verified Science only. No MH Maths chapter list is asserted anywhere
   in the pilot or this document.

## 7. Scaling plan — full MH Science, then MH Maths

1. **Science Part 1, chapters 5–10** (Heat, Refraction of light, Lenses, Metallurgy, Carbon compounds,
   Space Missions): author from the already-downloaded, already-extracted Part 1 text
   (`.cache/mhboard/class10-science-part1-1003000265.txt`, printed pp. 62–end). Same schema;
   `externalUrl` stays the Part 1 PDF; ids continue `c10-mhscience-5-…` … `c10-mhscience-10-…`.
   Overlap chapters (Carbon compounds etc.) still get fresh MH-grounded notes per §4.
2. **Science Part 2, chapters 1–10** (Heredity and Evolution → Disaster Management): author from the
   downloaded Part 2 text (`.cache/mhboard/class10-science-part2-1003000270.txt`);
   `externalUrl` = `https://books.ebalbharati.in/pdfs/1003000270.pdf`. Decide numbering with the
   maintainer: continuing 11–20 vs Part-2-local 1–10 must be fixed **before** writing ids (the
   `c10-mhscience-<n>-` scheme makes this a one-line decision now, painful later). Life Processes
   Parts 1–2 should be cross-linked and de-duplicated (one NCERT topic, two MH chapters).
3. **Re-probe editions first:** fetch the eBalbharati library catalogue for Std X Science codes,
   HEAD-verify each candidate (Mozilla UA, record status/type as above), and diff contents pages
   against the 1003000265/1003000270 editions before writing any further notes.
4. **MH Mathematics (separate probe, do not assume):** discover official Std X Maths textbook PDFs
   on `books.ebalbharati.in` the same way (library search → candidate codes → HEAD verify → download
   ≤2 files → extract with PyMuPDF → contents page). Cross-reference the board feed already verified
   in `BOARDS_SCOPE_RESEARCH.md` §4 (SSC Mathematics-I Algebra, subCode 71; a Geometry part is
   expected by symmetry with the two-part Science pattern but is **unverified** — confirm from the
   catalogue/contents pages, never from memory). Only then fix bundle key/ids (suggest
   `class-10-mh-maths` with `c10-mhmaths-<n>-<slug>` ids, subject to maintainer routing rules).
5. **Registration (maintainer):** after (a) id-generation override for MH bundles, (b) weightage
   decision, and (c) edition re-check, register `class-10-mh-science` (and later maths) in the
   manifest with the official `books.ebalbharati.in` PDF links; keep question-paper links sourced
   from `db/board-paper-links.json` as already verified.
6. **Maintenance:** re-run the Mozilla-UA probe over every linked MH URL before each release/exam
   cycle; Balbharati codes and MSBSHSE `__data.json` formats both churn annually.

## 8. Artefacts from this pass

| Artefact | Location | Notes |
| --- | --- | --- |
| Pilot notes (4 chapters) | `db/notes/class-10-mh-science-part1.json` | Valid JSON; **not** manifest-registered |
| This scope document | `docs/MH_BOARD_SCOPE.md` | Verdict, probe log, chapter lists, overlap, plan |
| Downloaded PDFs (2, inspection copies) | `.cache/mhboard/class10-science-part1-1003000265.pdf`, `…part2-1003000270.pdf` | Local inspection only; do not commit/rehost |
| Extracted text + probe scripts | `.cache/mhboard/*.txt`, `extract_mh.py`, `chapters_probe.py`, `kw_probe.py`, `validate_pilot.py` | Reproducible grounding for the pilot |
