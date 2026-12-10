# NEET UG PYQ Pipeline — Deep-Attempt Update (official 2024/2025 papers?)

*Probed 2026-12-10 (second pass, same day). Extends `docs/NEET_PIPELINE.md`;
companion tool: `scripts/probe-neet-papers2.mjs` (88 candidates, superset of the
original 33, plus a `--links` HTML-dump mode). Rule unchanged: official sources
only (`nta.ac.in` / `neet.nta.nic.in` / `exams.nta.ac.in`, plus PDF URLs linked
verbatim from those pages on the S3WaaS CDN) — no coaching-site PDFs, no
unverified datasets, no fabricated questions. Every URL below was fetched
directly from this machine on 2026-12-10.*

## TL;DR verdict

- **Reachable official 2024/2025 TEXT-based paper PDFs: none (N).** A full
  HTML-anchor dump of every official listing surface plus 55 new candidate
  probes found **no** 2024 or 2025 question-paper PDF — public, linked, or
  orphaned-but-guessable — on any in-scope host.
- **The blocker is now proven from the 2025 source itself**, not inferred:
  the official 2025 challenge notice (03.06.2025, OCR-verified, §4) puts
  questions inside an Application-Number + Password + captcha login flow.
  NTA publishes keys openly; papers stay behind candidate login. Same as 2023.
- **Conditional extraction sample: not triggered.** No text-based official
  paper <15 MB was reachable, so **nothing was downloaded to
  `.cache/neet2/` and no `sample.json` was created** (scratch classification
  copies went to a temp dir outside the repo). Tooling is ready though:
  PyMuPDF/`fitz` extracts the born-digital keys cleanly today (§5);
  `pypdf`/`PyPDF2`/`pdfminer`/`pdftotext` are absent on this machine.
- Probe run 2026-12-10: **88 candidates → 63 HTTP 2xx (32 PDF, 28 HTML,
  2 RSS-xml HEADs that actually 500 on GET, 1 text/plain robots)**; 25
  non-2xx/ERR. All 33 original candidates re-verified with unchanged
  status/content-type/byte sizes vs `NEET_PIPELINE.md`.

---

## 1. Method (what "deeper" meant this pass)

1. **HTML anchor dumps** with a Mozilla UA (`fetch`, Node 24) of 13 seed pages
   — NEET home, `/archive/`, `/neetug-2025/`, the 2025 category p1–p3, the
   Archive and Question-Paper-2020 categories, `/documents/`, the 2025 final-key
   document page, the 2026 re-exam key document page, `nta.ac.in/`, and
   `exams.nta.ac.in/` — extracting every `<a href>` + anchor text and filtering
   on `paper|question|archive|pdf|download|notice|key`. The deliverable script's
   `--links` mode reproduces this.
2. **Followed the one unprobed NEET landing found in the dump**:
   `https://nta.ac.in/medicalexam` (linked from `nta.ac.in` home as
   "Medical National Eligibility Cum Entrance Test - (UG)").
3. **HEAD-probed 55 new candidates** (§6): discovered pages/feeds/searches,
   every PDF linked from the 2025 category, and guessed naming variants
   (year landings, question-paper categories, `exams.nta.ac.in` variants,
   `neet.nta.ac.in` subdomain guess).
4. **Downloaded and classified 20 PDFs** (17 notices/bulletin from the 2025
   category + header, 3 answer keys) to temp scratch: byte size + SHA-256,
   PyMuPDF page count, p.1 text chars/images, producer metadata. The scanned
   2025 challenge/pattern notices were rendered at 200 dpi and OCR'd with
   Windows.Media.Ocr (en-US) — the only OCR engine on this machine
   (no Tesseract/EasyOCR/Paddle; `onnxruntime` present but no OCR models).

Anchor counts (this run): NEET home 120 `<a>` anchors; Archive 379 anchors /
327 PDF-anchor occurrences → **111 distinct PDF hrefs**; 2025 category p1 92,
p2 76; `nta.ac.in` home 984 anchors (879 PDF hrefs, almost all recent notices;
only `/Downloads` + `/medicalexam` are NEET-relevant); `exams.nta.ac.in` home
53 anchors (NEET appears once, pointing at the dead `/NEET/`); `medicalexam`
94 anchors (nav template only, §2.4).

## 2. What the official HTML actually contains

### 2.1 Archive page — exhaustively classified, still 2020-only

`https://neet.nta.nic.in/archive/` links **111 distinct PDFs**. Classified by
their title anchors: **75 × "… NEET QP 2020"** (all sets/languages of the 2020
booklet) + **36 others**: 2021 bulletin (Eng/Hindi), 2021 notices/eligibility/
instructions/OMR guides, 2021 final key, 2021 result release; 2022 bulletin,
2022 notices (application → admit card → challenge), 2022 eligibility/schedule/
FAQs, 2022 final key; FAQ 2023; and the three header-global links (2025
Information Bulletin, 2026 Syllabus, 2026 Information Bulletin). **Zero
2024/2025 paper anchors; the only 2024/2025-uploaded file is the 2025 bulletin.**
No hidden second list: the p1 filter `<select>` categories (prev. report §1.1)
have no 2021–2025 question-paper category, and the new guesses
`…/question-paper-2024/`, `…/question-paper-2025/`, `/question-paper(s)/` all
404 (§6).

### 2.2 NEET(UG)-2025 category — complete enumeration (p1–p2; p3 is 404)

18 documents total. Titles/sizes are from the page anchors; pages/text-layer
from §1 step 4 (all on the NEET CDN). **None is a paper.** The two keys are the
only born-digital (text) files; every notice is an image scan — including the
challenge notice, a Konica Minolta bizhub photocopier scan (see §4).

| PDF (CDN `…/uploads/`) | Anchor title (shortened) | Bytes | Pages | P.1 text / imgs |
|---|---|---|---|---|
| `2025/07/2025071435.pdf` | Declaration of Result (MP HC Indore Bench order) | 318,707 | 1 | 0 / 1 scan |
| `2025/06/2025061472.pdf` | NTA Declares Result/Scores/Rank (press release 14.06.2025) | 4,457,401 | 16 | 0 / 1 scan |
| `2025/06/2025061450.pdf` | **Final Answer Keys NEET(UG)-2025** | 14,406 | 4 | text / 0 |
| `2025/06/2025060369.pdf` | Provisional Answer Keys NEET(UG)-2025 (superseded) | 14,394 | 4* | text* |
| `2025/06/2025060317.pdf` | Challenge of Provisional Key, Display of Scanned OMR + Recorded Response | 252,836 | 4 | 0 / 30 scan |
| `2025/04/2025043096.pdf` | Release of Admit Cards | 346,964 | 1 | 0 / 1 scan |
| `2025/04/2025042661.pdf` | Reporting of Suspicious Claims | 708,730 | 1 | 0 / 1 scan |
| `2025/04/2025042330.pdf` | Advance Intimation of Examination City | 362,529 | 1 | 0 / 2 scan |
| `2025/03/2025030619.pdf` | Correction in Particulars | 633,885 | 2‡ | 0 / 1 scan |
| `2025/03/2025030596.pdf` | Reminder for Registration | 250,023 | 1 | 0 / 1 scan |
| `2025/03/2025030179.pdf` | Registration Advisory | 261,623 | 1 | 0 / 1 scan |
| `2025/02/2025020745.pdf` | Online Application Form notice | 937,462 | 2‡ | 0 / 1 scan |
| `2025/01/20250125100.pdf` | Clarification on **Question Paper Pattern** + duration | 327,472 | 1 | 0 / 1 scan |
| `2025/01/2025012456.pdf` | Conduct of NEET(UG) 2025 (APAAR-ID clarification + guide) | 4,235,992 | 29 | 0 / 1 scan |
| `2025/01/2025011718.pdf` | Conduct of NEET(UG) 2025 (17.01.2025) | 212,181 | 1 | 1,158 / 1† |
| `2025/01/2025011678.pdf` | Conduct of NEET(UG) 2025 (16.01.2025) | 147,129 | 1 | 2,143 / 4† |
| `2025/01/2025011491.pdf` | Updating Aadhaar details | 481,506 | 1 | 0 / 1 scan |
| `2024/12/2024123021.pdf` | Syllabus for NEET (UG) 2025 | 1,434,836 | 18 | 0 / 1 scan |

\* Provisional key: pages/text per prev. report (born-digital twin of final key);
not re-downloaded in this batch. ‡ Page count via PyMuPDF this run (2 pp).
† Partial/garbled text layer over a scan (headings still legible; titles match).
Header-global (linked from every NEET page, not in the category):
`2025/02/2025020754.pdf` Information Bulletin NEET(UG)-2025 — 7,319,951 B,
159 pp scan (p.1: 2 chars). Spot-OCR of the two largest files' p.1 confirms the
titles (result press release; APAAR-ID conduct notice) — no paper annexures.
The only "Question Paper"-titled document in the entire 2025 set is the
**pattern** clarification (§4). Byte sizes match the page's printed
`View(… KB/MB)` labels exactly, cross-checking the classification.

### 2.3 Site search, sitemaps, REST, feeds — all dead ends, re-verified live

- `?s=Question+Paper+2025` finds **only** the
  pattern clarification PDF (+ header globals). `?s=Question+Paper+2024`,
  `?s=Answer+Key+2024`, `?s=Final+Answer+Keys+2024` find **nothing** beyond
  header globals. `?s=Question+Paper`, `?s=Answer+Key+2025` re-verified.
- `/wp-sitemap.xml`, `/sitemap_index.xml` → 404 error pages; `/sitemap.xml`
  redirects to `/wp-sitemap.xml` (404). `robots.txt` is 67 B GET
  (`Disallow: /wp-admin/` only) — no hidden paths.
- `GET /wp-json/wp/v2/search?…` → 200 `text/html`, body exactly
  **"REST API is disabled."** (21 B). No REST enumeration possible.
- Category RSS feeds (`…/neetug-2025-public-notices/feed/`,
  `…/question-paper-2020/feed/`): HEAD says 200 `application/rss+xml`, but GET
  returns **500 "No feed available!"** — feeds are broken, not a back channel.
  (HEAD statuses for dynamic WP endpoints on this host are unreliable; sizes
  read "20" for several. All paper-relevant verdicts rest on GET dumps.)

### 2.4 `nta.ac.in/medicalexam` and the `exams.nta.ac.in` hub

- `https://nta.ac.in/medicalexam` (also `/medicalexam/`, `/MedicalExam` — same
  page, 34,428 chars GET): a generic NTA nav/template page. Its only NEET anchors point
  **back to `https://neet.nta.nic.in/`** ("NEET (UG) Website & Registration").
  No years, papers, keys, or `ExamPaper` links. Dead end, now closed.
- `https://nta.ac.in/Download/ExamPaper/` and `…/ExamPaper` (no slash) → **403**
  "Access is denied… directory" (1,233 B). The folder that held the mislabelled
  2024 key (`Paper_20240604120410.pdf`) cannot be listed; files there are only
  reachable if linked elsewhere, and no official page links a 2024/2025 paper
  file from it (`nta.ac.in` home contains zero `ExamPaper` hrefs).
- `https://nta.ac.in/Downloads` **and** `/Downloads/` both redirect to
  `https://nta.ac.in/` (home). Still the stale FAQ pointer; still no listing.
- `exams.nta.ac.in` home: NEET appears once → `/NEET/` (404). Guessed variants
  `/NEET`, `/NEETUG/`, `/NEETUG2025/`, `/NEET-UG/` all 404; pattern-guessed
  subdomain `neet.nta.ac.in` → **ENOTFOUND** (does not resolve). Other exams use
  `<exam>.nta.ac.in` subdomains (seen in the hub anchors, e.g. `jeemain.nta.ac.in`)
  — NEET has none; its official home is `neet.nta.nic.in`.
- NEET home (2026 cycle) confirms the continuing pattern: **keys and notices
  only** — 2026 main provisional keys, 2026 re-exam provisional/final keys
  (document page `/final-answer-keys-for-neet-ug-2026-re-examination/` → 200),
  score-card page (`/score-card-for-neet-ug-2026/` → 200), OMR-display notices —
  and no paper PDF. `/neetug-2026/` redirects to the 2026 bulletin document
  page. Expect future cycles to behave identically unless NTA changes policy.

## 3. Answer keys re-verified (format — the extraction-ready class)

All born-digital, 0 images on p.1, text-table layout. Provenance for the three
re-downloaded this pass (full SHA-256; sizes match prev. report exactly):

| File | Bytes | SHA-256 | Producer | P.1 text evidence |
|---|---|---|---|---|
| `…/2025/06/2025061450.pdf` (2025 FINAL) | 14,406 | `0f39fa779ce75ef5dd0767c4ad0dda26b46a3f821d7ea11bc6b5965e1e42c98a` | Acrobat Distiller 7.0 / PScript5 | "Test Booklet Code: 45 … FINAL ANSWER KEY FOR NEET (UG) - 2025 EXAM HELD ON 04.05.2025", 3-col `Q.No. Answer` pairs, "1 of 4" |
| `nta.ac.in/Download/Notice/Notice_20240726171027.pdf` (2024 FINAL REVISED) | 191,087 | `825de227fc838c7e8ef571cc531a0ebf7c7d4984ddedab0329a3ab2b0c540ab9` | Nitro Pro 7 | "FINAL ANSWER KEY (REVISED ON 26.07.2024) … EXAM HELD ON 05.05.2024 … Supreme Court … 23.07.2024", booklet Q1, "1 of 52" |
| `…/2026/07/20260716131467523.pdf` (2026 Re-Exam FINAL) | 13,332 | `acd37170b16b43fbc23d560f897bb896f650638d35be9cadcf61910f5e79dc35` | ReportLab | "Final Answer Key Test Booklet Code: 50 Exam Date: 21.06.2026", 4-col `Q.No Ans` pairs |

Asymmetry to exploit **if** papers ever post born-digital: NTA's key PDFs are
machine-generated text (PyMuPDF `get_text()` yields clean sequential pairs,
gates in prev. report §3.1 apply). NTA's *notices* are photocopier scans. A
future paper PDF from the same key pipeline would very likely be text — which
is why the §7 trigger is worth re-running each cycle. The 2025 challenge
notice, for provenance: `2025060317.pdf`, 252,836 B, SHA-256
`f06921a84cdc128dd587c4f4e75966a427d217820352bb4b1d6af3f4708be407`,
producer "KONICA MINOLTA bizhub 558e" (scan, 03.06.2025).

## 4. The 2025 login gate — primary-source OCR evidence

`2025060317.pdf` (4 pp scan, 0 text chars) rendered at 200 dpi + Windows OCR:

- P.1 (Public Notice 03 June 2025): NTA *"has uploaded the Provisional Answer
  Keys, Scanned Images of OMR Answer Sheet and Recorded Responses"* — note:
  **no question-paper upload is mentioned**. Challenge window 03–05 June 2025,
  ₹200/question.
- Annexure 1 (key challenge), steps 2–4 verbatim (OCR): *"Click 'Display OMR
  Answer Sheet/Challenge recorded response and Answer Key'. **Login with your
  Application Number and Password; enter the captcha code** as displayed and
  submit. The option number next to the question under the column 'Correct
  Option' stands for the most appropriate Answer Key…"* — i.e. question stems
  surface only inside the authenticated, captcha-gated challenge screen
  (step 8: *"display of all the questions … which you have selected to
  challenge"*), never as a public document.
- Annexure 2 (OMR challenge): same login + captcha gate.

This mirrors the 2023 annexure quoted in the prev. report, now confirmed for
2025 from the 2025 notice itself. Conclusion: **no public 2025 paper PDF
exists to find** — the absence in §2 is policy, not a linking oversight.

Pattern notice `20250125100.pdf` (OCR, 1 p): 2025 *"will revert to the
pre-COVID format … total of 180 compulsory questions (45 Physics, 45 Chemistry,
90 Biology) … in 180 minutes … no Section B"* — confirms the 180-Q key shape;
contains no questions.

## 5. Extraction feasibility (tools checked on this machine, 2026-12-10)

| Tool | Available? | Evidence |
|---|---|---|
| Python via `py` launcher (3.14.3) | yes | `python` on PATH is the Store stub — use `py` |
| PyMuPDF (`import fitz`, deprecation warning) | **yes** | Extracted key PDFs (1,262–1,541 chars p.1, clean tables); page counts/sizes for all 20 classified PDFs |
| `pypdf` / `PyPDF2` / `pdfminer` | **no** | `ModuleNotFoundError` for each via `py` |
| `pdftotext` (poppler) | **no** | not on PATH (`where.exe` / `Get-Command` empty) |
| Tesseract / EasyOCR / Paddle / RapidOCR | **no** | no binary, no pip package (`onnxruntime` alone is installed) |
| Windows.Media.Ocr (en-US) via PowerShell/WinRT | **yes** | OCR'd 7 rendered pages (challenge ×4, pattern, result p.1, conduct p.1) at 200 dpi — legible enough for the §4 quotes, with typical errors (`(I)`-style, garbled headers) |

**Conditional sample extraction: NOT RUN** — precondition (text-based official
paper PDF <15 MB reachable) unmet, per instructions no sample was downloaded
into the repo and no `sample.json` fabricated. If §7's trigger ever fires, the
proven route is PyMuPDF `get_text("blocks")`/words with column detection (the
same calls that read the keys above); expected yield for a born-digital
180-Q booklet is ≥180 stems with 4 options each, gated by the count/sequence
checks in prev. report §3.1–3.3. Tooling is **not** the blocker; source access
and the §2 licence (prev. report) are.

## 6. Exact probe results — new candidates (55)

From `node scripts/probe-neet-papers2.mjs` run 2026-12-10 (HEAD, Mozilla UA;
`CDN = https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061`).
Original 33 (§A–C of the script) re-verified unchanged — see prev. report §6
for that table; statuses here for the 55 new ones:

**HTTP 200 — pages (14):**
`https://neet.nta.nic.in/final-answer-keys-for-neet-ug-2026-re-examination/` 200 text/html ·
`https://neet.nta.nic.in/score-card-for-neet-ug-2026/` 200 text/html ·
`https://neet.nta.nic.in/document-category/neetug-2025-public-notices/feed/` 200 application/rss+xml (HEAD; GET 500, §2.3) ·
`https://neet.nta.nic.in/document-category/question-paper-2020/feed/` 200 application/rss+xml (HEAD) ·
`https://nta.ac.in/medicalexam` 200 text/html ·
`https://neet.nta.nic.in/robots.txt` 200 text/plain ·
`https://neet.nta.nic.in/?s=Question+Paper+2025` 200 text/html ·
`https://neet.nta.nic.in/?s=Question+Paper+2024` 200 text/html ·
`https://neet.nta.nic.in/?s=Answer+Key+2024` 200 text/html ·
`https://neet.nta.nic.in/?s=Question+Paper` 200 text/html ·
`https://neet.nta.nic.in/?s=Answer+Key+2025` 200 text/html ·
`https://neet.nta.nic.in/?s=Final+Answer+Keys+2024` 200 text/html ·
`https://neet.nta.nic.in/wp-json/wp/v2/search?search=question%20paper&per_page=100` 200 text/html (body: REST disabled) ·
`https://neet.nta.nic.in/neetug-2026/` 200 text/html → redirects to `…/document/neetug-2026-information-bulletin/`

**HTTP 200 — PDFs (18; all notices/keys, classified in §2.2/§3):**
`CDN/uploads/2025/07/2025071435.pdf` · `CDN/uploads/2025/06/2025061472.pdf` ·
`CDN/uploads/2025/06/2025060317.pdf` · `CDN/uploads/2025/04/2025043096.pdf` ·
`CDN/uploads/2025/04/2025042661.pdf` · `CDN/uploads/2025/04/2025042330.pdf` ·
`CDN/uploads/2025/03/2025030619.pdf` · `CDN/uploads/2025/03/2025030596.pdf` ·
`CDN/uploads/2025/03/2025030179.pdf` · `CDN/uploads/2025/02/2025020745.pdf` ·
`CDN/uploads/2025/01/20250125100.pdf` · `CDN/uploads/2025/01/2025012456.pdf` ·
`CDN/uploads/2025/01/2025011718.pdf` · `CDN/uploads/2025/01/2025011678.pdf` ·
`CDN/uploads/2025/01/2025011491.pdf` · `CDN/uploads/2024/12/2024123021.pdf` ·
`CDN/uploads/2025/02/2025020754.pdf` · `CDN/uploads/2026/06/20260625208933797.pdf`
(all 200 `application/pdf`; byte sizes in §2.2 / script output)

**Non-2xx / ERR (22 new + 3 carried-over legacy controls = 25 total):**
`https://neet.nta.nic.in/document-category/neetug-2025-public-notices/page/3/` 404 ·
`https://nta.ac.in/Download/ExamPaper/` 403 · `https://nta.ac.in/Download/ExamPaper` 403 (→ `/ExamPaper/`) ·
`https://neet.nta.ac.in/` ERR ENOTFOUND ·
`https://neet.nta.nic.in/wp-sitemap.xml` 404 · `…/sitemap_index.xml` 404 ·
`https://neet.nta.nic.in/sitemap.xml` 404 (→ `/wp-sitemap.xml`) ·
`https://neet.nta.nic.in/neetug-2024/` 404 · `…/neetug-2023/` 404 ·
`https://neet.nta.nic.in/question-paper/` 404 · `…/question-papers/` 404 ·
`https://neet.nta.nic.in/downloads/` 404 ·
`…/document-category/question-paper-2024/` 404 · `…/question-paper-2025/` 404 ·
`…/document-category/neetug-2024-public-notices/` 404 ·
`…/document-category/neetug-2025-question-papers/` 404 ·
`…/document-category/public-notice-2024/` 404 · `…/public-notice-2025/` 404 ·
`…/document-category/neetug-2026-public-notices/` 404 ·
`https://exams.nta.ac.in/NEET` 404 · `…/NEETUG/` 404 · `…/NEETUG2025/` 404 ·
(carried over: `exams.nta.ac.in/NEET/` 404, `…/NEET-UG/` 404,
`exams.ntaonline.in/NEET` 403 Cloudflare).
Also: `https://nta.ac.in/Downloads/` 200 → redirects to `https://nta.ac.in/` (no listing).

Run summary line: `88 probed | 63 HTTP 2xx (32 pdf, 28 html) | 25 non-2xx/ERR`
(2xx remainder = 2 RSS HEADs + robots text/plain). Full per-URL log is the
script's stdout; redirect `HEAD` sizes of "20" recur for dynamic WP endpoints
— trust GET dumps (§2) over HEAD sizes there.

## 7. Precise next steps (in order)

**If/when NTA posts a public paper (trigger checklist — re-run each cycle):**

1. Re-run `node scripts/probe-neet-papers2.mjs` and
   `node scripts/probe-neet-papers2.mjs --links`; watch especially: a new
   `…/document-category/question-paper-20XX/` (currently 404), new pages under
   `/archive/` (anchor diff vs the 111-PDF baseline in §2.1), new year-category
   pages beyond p2, `?s=Question+Paper` result changes, and any linked
   `…/Download/ExamPaper/Paper_*.pdf` on `nta.ac.in` pages (directory itself
   stays 403 — only linked files count; verify content heading, never trust
   the path: the 2024 "ExamPaper" file is a key).
2. On the first text-based paper PDF <15 MB: download ONE sample to
   `.cache/neet2/`, record URL/status/content-type/bytes/SHA-256/pages, gate on
   PyMuPDF text chars >0 (expect ≫1,000 on p.1) and spot-check Q1 stem + 4
   options against the page image; write `.cache/neet2/sample.json` only from
   text-layer extraction (never OCR-promote without human QA). If chars = 0,
   it is a scan — stop, do not fabricate rows (2020 route in prev. report §3.2).
3. Parse per booklet with the key gates (prev. report §3.1/§3.3): contiguous
   QNos (180 for 2025-pattern years; 200 for 2023/2024 incl. Section B —
   manifest must state the keep/drop rule), multi-correct (`1,2`/`1,3`) and
   dropped rows excluded from scored files and listed in the QA report.
   Canonicalise duplicated stems across booklet codes by normalised stem +
   option multiset; derive each booklet's answers from its own key table.
4. **Before any republication:** NTA permission per copyright policy (prev.
   report §2) + per-file provenance ledger. Probe ≠ permission.

**Without a trigger (expected steady state):** (a) write to NTA requesting the
2024/2025 papers + reproduction permission, citing that keys are already
public and papers were login-viewable (2025 notice §4); (b) keep serving
existing sets only as-is (prev. report §3.4 re-verification still owed);
(c) do not substitute coaching-site PDFs or scraped datasets — explicitly out
of scope. The 2026 cycle repeats keys-only publication (§2.4), so budget
**zero** engineering until a trigger fires; re-probe cost is minutes.

## 8. Reproduce

```bash
node --check scripts/probe-neet-papers2.mjs
node scripts/probe-neet-papers2.mjs            # 88 HEAD probes (run above: 63x 2xx)
node scripts/probe-neet-papers2.mjs --links    # HTML anchor dump, pages only
```

Classification/OCR steps (temp scratch, not committed): download the §2.2 PDFs,
PyMuPDF (`fitz`) page/text counts + SHA-256; render scanned PDFs at 200 dpi
(PyMuPDF pixmap) and OCR via Windows.Media.Ocr en-US (PowerShell WinRT).
Tools absent on this machine: `pypdf`, `PyPDF2`, `pdfminer`, `pdftotext`,
Tesseract — install/pin whichever route a future paper requires (prev. §3.2).
