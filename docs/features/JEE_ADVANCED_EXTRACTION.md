# JEE Advanced 2025 Paper 1 + 2 — PDF → CBT JSON extraction (prototype)

*Companion to `docs/JEE_ADVANCED_PIPELINE.md` (read its §2 licensing and §5
risks first). Script: `scripts/extract-jeeadv.py`. Run 2026-12-10.*

## TL;DR

- **Paper 1: extracted and promoted** — `public/sqp/adv2025p1.json`, 48/48
  questions, 48/48 keyed answers, pairing validated three ways (below).
- **Paper 2: extracted to a cache candidate only — NOT promoted.**
  48/48 questions and 48/48 answer *events*, but only **47 keyed answers**:
  Physics §1 Q4 is `MARKS TO ALL` (dropped/bonus, coordinate-verified) and
  has no keyed option. The task gate ("48/48 answers per paper") therefore
  fails for Paper 2, the script exits 2 and writes nothing to `public/`
  (verified). Candidate: `.cache/jeeadv2/adv2025p2.candidate.json`
  (generated with `--allow-marks-to-all`, dropped row `correct_answer: null`).
  The gate was applied **per paper**: Paper 1 passes it outright, Paper 2
  awaits an explicit policy for dropped rows.
- The off-by-one pairing trap from the pipeline doc is fixed — and turned
  out to be worse than “off-by-one”: content-stream order also *swaps* one
  adjacent pair in Paper 2 (Chemistry §3 Q13/Q14). Coordinate pairing is
  implemented in the script as an independent check; all 96 pairings pass
  strict containment `Q < Answer < next Q` in (page, y) order.
- Data is faithful, but the **current player cannot score all of it**:
  `app/cbt/CBTClient.tsx` is single-select only. Under today's code,
  Paper 1 scores 31/48 rows for a perfect student (9 `mcqm` + 8 range/OR
  rows cannot be matched); Paper 2 candidate would score 20/48. Player
  extensions (multi-toggle + set compare, range/OR numeric compare,
  marks-to-all award) are follow-up work for the integrating session —
  the JSON encodings below are chosen so that work is mechanical.

## 1. Sources downloaded

Both `curl.exe -L` from the official archive (headers saved in
`.cache/jeeadv2/*.headers.txt`): HTTP 200, `application/pdf`, sizes match
the pipeline probe exactly.

| File | Bytes | SHA-256 | Pages | Printed heading |
|---|---|---|---|---|
| `past_qps/2025_1_English.pdf` → `.cache/jeeadv2/2025_1_English.pdf` | 5,260,166 | `563a68eb…b920` (full in report JSON) | 31 | “Final Answer Key Paper 1” |
| `past_qps/2025_2_English.pdf` → `.cache/jeeadv2/2025_2_English.pdf` | 4,138,409 | `bdc7e174…bac` (full in report JSON) | 21 | “Final Answer Key Paper 2” |

Paper 1 SHA-256 is identical to the pipeline sample
(`563a68ebca24815d1bee98c1025bc91437ccb96695bc5f1b6da1d6193567b920`),
confirming the same file. PDF metadata is recycled-template junk
(title “JEE (Adv) 2016”) — ignored, as the pipeline doc warns.

## 2. Tooling (checked on this machine)

| Tool | Result |
|---|---|
| `py` (Windows launcher) | **Python 3.14.3** — works. Bare `python`/`python3` are Microsoft Store stubs and fail |
| `pymupdf` | **2.1 installed** — used (`import pymupdf`, `fitz` fallback in script) |
| `pypdf`, `PyPDF2`, `pdfminer` | not installed |
| `pdftotext` CLI | not found (`where.exe pdftotext` → none) |

No new dependency was added to the repo; the script needs only PyMuPDF
(`pip install pymupdf`) and is parameterised (positional input/output,
`--expect`, `--report`, `--qid-prefix`, `--source-url`,
`--allow-marks-to-all`); no absolute paths are hardcoded.

## 3. Method / pairing logic

Per paper, two independent orderings must agree before anything is written:

1. **Primary parse** — `page.get_text(sort=True)` (PyMuPDF visual block
   sort) in page order. Subject is read from the page header line
   (`JEE (Advanced) 2025 · Mathematics · Paper 1` — in sorted text the
   subject is embedded in that header, not standalone), section from
   `SECTION n (Maximum Marks: …)` headers, questions from line-start
   `Q.<n>`. The `Answer:` marker is recognised **anywhere in a line**
   (Paper 2 Maths §3 Q9–Q12 answers are appended to the stem's last line
   in sorted text). Options split on `(A)…(D)`; the script fails loudly
   unless the marker sequence is exactly `ABCD` (numerical chunks must
   have none), rather than guessing.
2. **Coordinate check** — lines rebuilt from `get_text("words")`, sorted
   by (page, y, x); `Q.<n>` / `Answer:` / `MARKS TO ALL` events extracted.
   The n-th answer event must pair with the n-th question, local numbers
   must match the primary parse, and containment must hold strictly:
   answer (page,y) after its Q and before the next Q. Answer *values* are
   taken from these word-block events (an `Answer:` block is one PDF
   block, hence exact); tokens `sort=True` merged onto an answer line but
   absent from the answer block are restored to the stem (see Q13 below).

Why this was necessary — three live traps, all verified in the raw text:

- **Content-order off-by-one (Paper 1, p.1):** unsorted extraction emits
  `Q.1 … Q.2 … Answer: C, Answer: A`. Coordinates: Q.1 y=267.0,
  Answer:C y=483.3, Q.2 y=514.4, Answer:A y=752.5 → C is Q.1's, A is Q.2's.
- **Content-order swap (Paper 2, Chemistry p.21):** content order lists
  `[105.4 to 105.6]` before `[2.4 to 2.55]`, which nth-pairing would assign
  to Q13/Q14 respectively. Coordinates put `[2.4 to 2.55]` directly under
  Q13 (y=152.2; Q14 starts y=179.6) and `[105.4 to 105.6]` under Q14
  (y=280.8). Semantics confirm coordinates: Q13 asks molar mass
  `X×10⁴ g/mol` for a 2.00 cm solution column → X≈2.49 ∈ [2.4, 2.55];
  Q14's cell-potential X is O(10²).
- **Merged stem fragment (Paper 2, Maths §3 Q13):** `sort=True` yields
  answer `-2 𝜋`, but the word blocks show `Answer: -2` (block 39,
  x≈310) and `𝜋` belongs to the stem fraction `3𝛼/𝜋` (block 11, x≈185).
  Correct keyed answer is `-2`; `𝜋` is restored to the stem text.

### Encoding (existing SQP schema, exactly six fields per row)

`{qid, question_number, question_value:{text, img_url}, options:{A..D},
type, correct_answer}` — `question_number` is the global document-order
1–48 (printed numbers restart per subject; the printed subject+number is
preserved in `qid`, e.g. `adv2025p1-physics-q05`, and in the report audit).
`img_url` is always `null` (figures are not cropped in this prototype).

Type/answer come from the **section**, never from answer shape alone
(a Section-2 answer may be a single letter — that is one correct option):

| Section (2025) | `type` | `correct_answer` |
|---|---|---|
| §1 single-correct; P1 §4 matching | `mcq` | 0-based index `int` — the numeric form `CBTClient.tsx` maps back to an option key (`options[Math.round(n)]`, ll.97–101) |
| §2 multi-correct | `mcqm` | array of 0-based indices, e.g. `[0,2]` for “A, C” |
| §3 numerical | `numerical` | raw string as printed: `"105"`, `"1.6"`, `"[1.15 to 1.25]"`, `"0.5 OR 0.75"` (never a midpoint) |
| dropped (`MARKS TO ALL`) | `mcq` | `null` — **candidate/cache only**, pending policy |

`CBTClient.tsx` reality check (read before encoding): `JeeHubRawQuestion`
types `correct_answer: number | string` (l.52); normalisation does
`String(item.correct_answer)`, mapping numbers to keys only when not
numerical (ll.86–116); the UI is a single-select `radiogroup` and
`checkCorrect` compares one selection (ll.295–303, 685–730). So `[0,2]`
currently becomes `"0,2"` and can never match, and range strings compare
`Number(...)===NaN`. The JSON types above are the forward-compatible
encodings the task specified; the player must be extended to consume
them (multi-select toggle exists already in `components/CbtWindow.tsx`
for its own question source, ll.205–215, 626).

## 4. Counts

| Paper | Subjects × sections | Questions | Keyed answers | `mcq` | `mcqm` | `numerical` (plain / range·OR) |
|---|---|---|---|---|---|---|
| 2025 P1 | 3 × (§1:4, §2:3, §3:6, §4:3) | **48** | **48** | 21 | 9 | 18 (10 / 8) |
| 2025 P2 | 3 × (§1:4, §2:4, §3:8) | **48** | **47 + 1 MARKS TO ALL** | 12 (1 dropped) | 12 | 24 (9 / 15) |

Validation (script): per-subject 16/16, section-shape of every answer,
option-marker sequence exactly `ABCD` for all 54 MCQ-family chunks
(P1 30 + P2 24, i.e. every non-§3 row), no markers in §3 rows,
coordinate pairing + strict containment for all 96 questions. Reports:
`.cache/jeeadv2/adv2025p1.report.json`,
`.cache/jeeadv2/adv2025p2.candidate.report.json` (per-question audit with
subject/section/pages/coordinate y's).

## 5. Spot-checks (13 pairings, ≥2 per subject per paper)

Manually checked against coordinate tables + sorted raw text; the
Chem-P2 and Maths-P2 rows additionally by semantics. All correct.

| Paper | Question | PDF p. | Q y → Answer y | Raw answer | Encoded | Notes |
|---|---|---|---|---|---|---|
| P1 | Maths Q1 (§1) | 1 | 267.0 → 483.3 (Q2 at 514.4) | `C` | `mcq 2` | the original off-by-one trap |
| P1 | Maths Q5 (§2) | 3 | 457.1 → 752.7 | `A, C` | `mcqm [0,2]` | |
| P1 | Maths Q14 (§4 matching) | 7 | 341.4 → 779.8 | `C` | `mcq 2` | List-I/II tables stay in stem |
| P1 | Physics Q5 (§2) | 14 | 54.5 → 394.0 | `B, D` | `mcqm [1,3]` | |
| P1 | Physics Q12 (§3) | 18 | 54.5 → 168.4 | `[75 to 79] OR [94 to 95]` | `numerical` raw | OR preserved, no midpoint |
| P1 | Chemistry Q7 (§2) | 26 | 54.5 → 294.8 | `B` | `mcqm [1]` | single letter in §2 stays `mcqm` |
| P1 | Chemistry Q11 (§3) | 27 | 565.8 → 634.4 | `[-29.95 to -29.8] OR [29.8 to 29.95]` | `numerical` raw | |
| P2 | Maths Q9 (§3) | 5 | 251.2 → 335.6 | `[0.7 to 0.8]` | `numerical` raw | answer inline on stem line (x≈404) |
| P2 | Maths Q13 (§3) | 6 | 54.5 → 160.1 | `-2` (reconciled from `-2 𝜋`) | `numerical "-2"` | `𝜋` restored to stem `3𝛼/𝜋` |
| P2 | Physics Q3 (§1) | 9 | 54.5 → 317.5 (Q4 at 386.2) | `C` | `mcq 2` | answer sits under Q3, not Q4 |
| P2 | Physics Q4 (§1) | 9 | 386.2 → 496.8 | `MARKS TO ALL` | `mcq null` (candidate only) | dropped/bonus; blocks promotion |
| P2 | Chemistry Q13 (§3) | 21 | 54.5 → 152.2 (Q14 at 179.6) | `[2.4 to 2.55]` | `numerical` raw | content-order would swap Q13/Q14 |
| P2 | Chemistry Q14 (§3) | 21 | 179.6 → 280.8 | `[105.4 to 105.6]` | `numerical` raw | semantic scale check in §3 |

## 6. Promotion decision

- `public/sqp/adv2025p1.json` written (script exit 0; schema re-verified:
  exact six fields/row, `question_number` 1–48 sequential, unique qids,
  `options` exactly A–D for MCQ-family, `{}` for numerical).
- `public/sqp/adv2025p2.json` **not written**: without
  `--allow-marks-to-all` the script exits 2 (“1 MARKS TO ALL … no keyed
  answer”) and `Test-Path public\sqp\adv2025p2.json` is False. To promote
  Paper 2 later, the maintainer picks a dropped-row policy (e.g. award
  full marks in the player for `correct_answer: null`, or drop the row
  and ship 47) and re-runs with `--allow-marks-to-all` to the public path.
  Note the candidate's validation report still shows
  `keyed_answers: 47, marks_to_all: 1` — the flag does not hide it.

## 7. Remaining risks

1. **Provisional vs final key.** Both PDFs are headed “Final Answer Key
   Paper 1/2” on page 1 (metadata `modDate` 2025-06-01), and Paper 2's
   `MARKS TO ALL` is consistent with a post-challenge key — suggestive,
   not proof. No separate final-key PDF for 2025 is reachable today
   (pipeline §1.3), so finality is **unverified against an IIT Kanpur
   source**; label provenance “with-key PDF headed Final Answer Key,
   downloaded 2026-12-10, SHA-256 in report”.
2. **Licence.** Footer is © JEE (Advanced), all rights reserved; no
   reuse-permission page exists (pipeline §2). `adv2025p1.json` was
   generated per the explicit prototype instruction — permission/provenance
   clearance remains the maintainer's call before treating it as cleared.
3. **Player support.** `mcqm` arrays, range/OR strings and (candidate)
   dropped rows are unscoreable in current `CBTClient.tsx` (counts in
   TL;DR). Partial marking for §2 (+4/+3/+2/+1/−2) also cannot be
   expressed by today's binary correct/wrong scoring.
4. **Figures.** `img_url` is null everywhere. Embedded images: P1 26
   XObject refs (pp.11,12,14,15,17,20,21), P2 8 (pp.8,9,11,14,15).
   Rows with ≥1 empty option text: P1 Physics Q1/Q2/Q3, Chemistry Q4;
   P2 Physics Q3/Q6 — figure-only options are blank in the JSON.
   Cropping figures to `img_url` is future work (pipeline §3.5).
5. **Math fidelity.** Extracted math is unicode math-italic; fractions
   split into fragments (e.g. P2 Physics Q4 option denominators merge
   into option D's text; P1 Physics Q5 option C interleaves). Stems are
   readable but not LaTeX-normalised — human QA per question is still
   required before calling any row publication-grade (pipeline §4).
6. **Host rotation.** `jeeadv.ac.in` rotates yearly; re-download and
   re-hash before any re-ingest, cite `past_qps/` + `archive.html` only.

## 8. Reproduce

```powershell
curl.exe -L -o .cache\jeeadv2\2025_1_English.pdf https://jeeadv.ac.in/past_qps/2025_1_English.pdf
curl.exe -L -o .cache\jeeadv2\2025_2_English.pdf https://jeeadv.ac.in/past_qps/2025_2_English.pdf

py scripts\extract-jeeadv.py .cache\jeeadv2\2025_1_English.pdf public\sqp\adv2025p1.json `
  --report .cache\jeeadv2\adv2025p1.report.json `
  --source-url https://jeeadv.ac.in/past_qps/2025_1_English.pdf

# Paper 2 to public: exits 2, writes nothing (MARKS TO ALL gate)
py scripts\extract-jeeadv.py .cache\jeeadv2\2025_2_English.pdf public\sqp\adv2025p2.json `
  --report .cache\jeeadv2\adv2025p2.report.json `
  --source-url https://jeeadv.ac.in/past_qps/2025_2_English.pdf

# Paper 2 cache candidate, only under an explicit dropped-row policy:
py scripts\extract-jeeadv.py .cache\jeeadv2\2025_2_English.pdf .cache\jeeadv2\adv2025p2.candidate.json `
  --allow-marks-to-all --source-url https://jeeadv.ac.in/past_qps/2025_2_English.pdf
```

## 9. Catalog suggestion (not applied — `lib/catalog.ts` untouched by this task)

Add Paper 1 now; hold Paper 2 until the dropped-row + player decisions:

```ts
{ slug: 'adv2025p1', title: 'JEE Advanced 2025 — Paper 1 (48 Qs)', exam: 'JEE Advanced', shiftLabel: 'Paper 1 · IIT Kanpur', durationMin: 180 },
```

```ts
// HOLD until MARKS TO ALL (Physics §1 Q4) policy + mcqm/range player support land:
{ slug: 'adv2025p2', title: 'JEE Advanced 2025 — Paper 2 (48 Qs, 1 bonus)', exam: 'JEE Advanced', shiftLabel: 'Paper 2 · IIT Kanpur', durationMin: 180 },
```

`durationMin: 180` and the `/sqp/<slug>.json` fetch in `CBTClient.tsx`
match the generated filename `adv2025p1.json`.
