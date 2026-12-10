# CBSE Class XII SQP Extraction — 2025-26 (Physics, Chemistry, Biology, Mathematics)

- **Date:** 2026-12-10
- **Method:** extension of the proven Class X prototype
  (`scripts/extract-board-sqp.py`, `docs/BOARD_PYQ_PIPELINE.md`) to Class XII.
  New extractor: `scripts/extract-board-sqp12.py` → candidate files in
  `public/sqp/cbse12-*-sqp2025.json` (clean passes only) +
  `.cache/board12/extraction-report12.json` (per-question pass/fail codes and
  the original-Qno → file-qid map). Catalog entries are staged in
  `scripts/sqp-cbse12-catalog-lines.txt`; `lib/catalog.ts` was **not** edited.
- **Answers:** cross-checked **only** against the official Marking Scheme PDFs
  (first letter per question number; VI-variant duplicate answers in the MS
  never overwrite the main answer).

## Sources (all verified `%PDF-`, HTTP 200, `application/pdf`, before download)

Fetched with `fetch` from
`https://cbseacademic.nic.in/web_material/SQP/ClassXII_2025_26/`, then
downloaded to `.cache/board12/` (extractor re-downloads + `%PDF` checks):

| File | Bytes | Pages |
| --- | ---: | ---: |
| `Physics-SQP.pdf` | 1,100,176 | 13 |
| `Physics-MS.pdf` | 934,507 | 16 |
| `Chemistry-SQP.pdf` | 693,168 | 16 |
| `Chemistry-MS.pdf` | 864,493 | 13 |
| `Biology-SQP.pdf` | 740,744 | 11 |
| `Biology-MS.pdf` | 521,691 | 9 |
| `Maths-SQP.pdf` | 1,322,150 | 10 |
| `Maths-MS.pdf` | 1,181,580 | 12 |

## Section-A structure targeted

| Subject | Section A (from the SQP's own instructions) | Option style | A/R options |
| --- | --- | --- | --- |
| Physics | Q1–16: 12 MCQ + Q13–16 Assertion-Reason | `(A)` paren | shared preamble in Q12's block |
| Chemistry | Q1–16 MCQ (Q13–16 are A/R with own options) | `A.` letter-dot | per-question |
| Biology | Q1–16: Q1–12 MCQ + Q13–16 Assertion-Reason | `A.` letter-dot | shared preamble in Q12's block |
| Mathematics | Q1–20: Q1–18 MCQ + Q19–20 Assertion-Reason | `(A)` paren | shared preamble in Q18's block |

## Results

**Total: 43 / 68 Section-A questions extracted and MS-verified (63.2%).**

| Subject | Section-A total | Extracted+verified | Excluded |
| --- | ---: | ---: | ---: |
| Physics | 16 | **10** | 6 |
| Chemistry | 16 | **12** | 4 |
| Biology | 16 | **15** | 1 |
| Mathematics | 20 | **6** | 14 |

File `question_number`/`qid` are sequential in file order (1..N), matching the
existing Class X files (`cbse10-sci-sqp2025.json` etc.). Original mapping:

- **Physics:** SQP Q1→phy-1, Q4→phy-2, Q8→phy-3, Q9→phy-4, Q10→phy-5,
  Q11→phy-6, Q13→phy-7, Q14→phy-8, Q15→phy-9, Q16→phy-10
- **Chemistry:** Q1→chem-1, Q4→chem-2, Q5→chem-3, Q7→chem-4, Q8→chem-5,
  Q9→chem-6, Q10→chem-7, Q11→chem-8, Q13→chem-9, Q14→chem-10, Q15→chem-11,
  Q16→chem-12
- **Biology:** Q1–8→bio-1–8, Q10→bio-9, Q11→bio-10, Q12→bio-11, Q13→bio-12,
  Q14→bio-13, Q15→bio-14, Q16→bio-15
- **Mathematics:** Q2→math-1, Q4→math-2, Q10→math-3, Q14→math-4, Q15→math-5,
  Q20→math-6

## Exclusions (never guessed)

### Physics — 6 excluded
| Q | Codes | Why |
| --- | --- | --- |
| 2 | FRACTION_SPLIT | Options are fractions (4ρND/d² …) with numerator/denominator on separate lines |
| 3 | IMAGE_DEPENDENT | Phasor-diagram figure image between stem and options ("as shown in the fig") |
| 5 | OPTIONS_INVALID, IMAGE_DEPENDENT | Options are ray-diagram images; only the (A)(B)/(C)(D) labels are text |
| 6 | OPTIONS_INVALID, IMAGE_DEPENDENT | Options are intensity-graph images |
| 7 | IMAGE_DEPENDENT | Transitions I–VI exist only in the figure image between stem and options (options are bare roman labels) |
| 12 | SUPERSCRIPT_FLATTENED, IMAGE_DEPENDENT | P/Q compass figure image below the stem; "45°" flattened to "45o" in option D |

### Chemistry — 4 excluded
| Q | Codes | Why |
| --- | --- | --- |
| 2 | MISSING_GLYPH_GAP | Reaction scheme for B and C flattened with ≥6-space holes where structures/arrows were |
| 3 | GARBLED_STRAY_TEXT | Scheme lines "(i) B2H6. (ii)H2O2, OH / H2O, H+" (spatially at y≈611 inside Q2's scheme area) are injected into option B by dict order; option B would read "Cobalt (i) B2H6…" |
| 6 | IMAGE_DEPENDENT | The match-columns table is an embedded image between stem and options |
| 12 | IMAGE_DEPENDENT | Structures (i)–(iv) are an embedded image; options only say "(i) and (iii)" etc. |

### Biology — 1 excluded
| Q | Codes | Why |
| --- | --- | --- |
| 9 | OPTIONS_INVALID, TABLE_LAYOUT | I–IV column-header table flattened to prose lines; row labels are bare letters (no `A.` dots), so the four sequence options do not parse |

### Mathematics — 14 excluded
| Q | Codes | Why |
| --- | --- | --- |
| 1 | FRACTION_SPLIT, IMAGE_DEPENDENT | Graph-function image; stem truncated to "shown in the grap"; stray duplicate QNo-column "1." |
| 3 | FRACTION_SPLIT | 3×3 matrix entries each on their own line; (q+t)/(p+r) fraction split |
| 5 | FRACTION_SPLIT | Inverse-matrix entries isolated line-by-line (54 isolated lines incl. options) |
| 6 | SUPERSCRIPT_FLATTENED | Determinant entries "67o/23o" (degree signs flattened); √3/2 option split |
| 7 | FRACTION_SPLIT | Piecewise definition split; options −1/π, −2/π split numerator/denominator |
| 8 | FRACTION_SPLIT | All four options are split fractions (π/4 ± 1/2) |
| 9 | FRACTION_SPLIT | Interval endpoints −1/4 split across lines in every option |
| 11 | FRACTION_SPLIT | Integral limits and (a+b)/2 fractions split across lines |
| 12 | FRACTION_SPLIT | Options 1/10, 1/20, 1/4, 1/5 split numerator/denominator |
| 13 | FRACTION_SPLIT | Options 6/√14, 14/√6 … split across lines |
| 16 | IMAGE_DEPENDENT | Missing LPP constraint must be read off the shown graph (image between stem and options) |
| 17 | IMAGE_DEPENDENT | Other minimum point must be read off the feasible-region graph (image between stem parts; MS confirms "read the point (2,9) from the line on the graph") |
| 18 | FRACTION_SPLIT | Options 1/81, 1/100, 1/90 split numerator/denominator |
| 19 | FRACTION_SPLIT | A/R stem fractions (√3/2, π/4, principal-value intervals) split across lines |

No question failed with `NO_ANSWER_KEY`: every Section-A question has a letter
in its official MS (Physics/Mathematics Q1 and Q17 have `marks_detected=None`
only because the VI-variant truncation cuts before the marks cell in dict
order; exclusion above is by the stated gates, not marks).

Known cosmetic (non-blocking) artefacts in passes, same convention as Class X:
subscripts flattened with a space (`Λm o CH3COOH`, `V=Vo`), superscripts after
letters flattened (`p2+2pq+q2`, `sp3`), original typos kept faithfully
("Jacob an Monod", "Porpanal", "invertors"), and Chemistry's per-question
"Select the most appropriate answer…" instruction line kept inside the stem
exactly as printed. One benign cross-check warning: Maths Q20's MS paraphrases
the option ("Assertion is true, but Reason is false" vs option "(A) is true but
(R) is false") — the MS letter (C) from "Answer is (C)" still matches.

## Spot-checks (MS vs candidate file, independent read)

### Physics
1. **Q4 → phy-2** — MS: "4. Answer: (D) The energy of radio waves is lesser
   than that of the gamma rays." File: `correct_answer 3`, option D identical. ✅
2. **Q8 → phy-3** — MS: "8. Answer: (D) The charged particle will move with
   constant velocity." File: `correct_answer 3`, option D identical. ✅
3. **Q11 → phy-6** — MS: "11. Answer: (D) 1:1". File: `correct_answer 3`,
   option D "1:1". ✅

### Chemistry
1. **Q1 → chem-1** — MS: "1 C. Ozonolysis of CH3CH2C(CH3)=CHCH3". File:
   `correct_answer 2`, option C identical. ✅
2. **Q5 → chem-3** — MS: "5 C. 0.73". File: `correct_answer 2`, option C "0.73"
   (also 770/(700×1.5)=0.733). ✅
3. **Q8 → chem-5** — MS: "8 C. Beta D – fructose". File: `correct_answer 2`,
   option C "beta-D-fructose". ✅

### Biology
1. **Q2 → bio-2** — MS: "2 B. A male gamete and two polar nuclei". File:
   `correct_answer 1`, option B identical. ✅
2. **Q5 → bio-5** — MS: "5 A. Probes". File: `correct_answer 0`, option A
   "Probes". ✅
3. **Q10 → bio-9** — MS: "10 B AUGAGACGGACUGCAUUCCCAACCUGA". File:
   `correct_answer 1`, option B identical (8 sense codons then UGA stop). ✅

### Mathematics
1. **Q4 → math-2** — MS: "Answer is (C) 3 𝐼". File: `correct_answer 2`,
   option C "3 I" (|adj A|=|A|³=27 ⇒ A(adj A)=3I). ✅
2. **Q10 → math-3** — MS: "Answer is (C) Circles". File: `correct_answer 2`,
   option C "Circles". ✅
3. **Q14 → math-4** — MS: "Answer is (B) √34 units". File: `correct_answer 1`,
   option B "√34 units" (√(3²+5²) from the y-axis). ✅

## Verification

- `py scripts/extract-board-sqp12.py` → Physics 10/16, Chemistry 12/16,
  Biology 15/16, Mathematics 6/20 (43/68 clean passes).
- Independent JSON load + schema assert on all four candidate files: exact
  keys `{qid, question_number, question_value:{text,img_url:null},
  options:{A,B,C,D}, type:'mcq', correct_answer:0-3}`, all stems/options
  non-empty.
- Full-text audit of every passed question: no `2025-26`/`Page … of …`/
  `Visually`/`VI-Candidates`/`Please note` strings remain. (First run leaked
  the Maths footer wrap "2025-26. Page 3 of 10" into Maths Q10's option D;
  found by this audit, fixed in `strip_boilerplate`, re-ran, re-audited clean.)
- `lib/catalog.ts` untouched; staged entries are in
  `scripts/sqp-cbse12-catalog-lines.txt`.
