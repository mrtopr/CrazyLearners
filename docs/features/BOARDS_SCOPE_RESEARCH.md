# Board Papers Scope Research — CBSE, CISCE (ICSE/ISC), UP, Maharashtra, Karnataka, Haryana

- **Date probed:** 2026-12-10
- **Deliverable data:** `db/board-paper-links.json` (30 verified entries)
- **Method:** every candidate URL was probed with `execute` → `fetch`, Mozilla UA
  (`Mozilla/5.0 … Chrome/124.0 Safari/537.36`), recording HTTP status + `content-type`
  (HEAD first, GET fallback/retry where noted). **Only URLs returning 200 are in the JSON.**
  403s are recorded below as “exists, bot-blocked” and excluded. Local HTML parsing was
  used only to *discover* links inside official index pages (CBSE ZIP pattern, UPMSP
  model-paper folders, Maharashtra SvelteKit data feed, BSEH table rows, Karnataka
  postback tables); every included URL was then re-probed individually.
- **Related existing file:** `db/cbse-sample-papers.json` already covers CBSE Sample
  Question Papers + Marking Schemes 2025-26 (`cbseacademic.nic.in`). This research covers
  *previous-year* papers (CBSE) and *model/specimen/previous* papers for the other boards,
  so the two files complement rather than duplicate each other.

## Summary counts (in `db/board-paper-links.json`)

| Board | Verified entries | Form |
| --- | ---: | --- |
| CBSE | 8 | 1 archive index + 7 subject ZIPs (2023/2024/2025, Class X & XII) |
| ICSE/ISC (CISCE) | 3 | Direct specimen PDFs (HTML landing pages bot-blocked — see §2) |
| UP Board (UPMSP) | 5 | 1 index + 4 model-paper PDFs |
| Maharashtra (MSBSHSE) | 6 | 1 portal index + 5 direct March-2025 PDFs |
| Karnataka (KSEAB) | 4 | 4 official index pages (downloads are ASP.NET postbacks) |
| Haryana (BSEH) | 4 | 2 index pages + 2 direct model-paper PDFs |
| **Total** | **30** | |

---

## 1. CBSE — previous-year papers ✅ easiest integration

- **Official domains:** `www.cbse.gov.in` (canonical; the apex `cbse.gov.in` redirects to
  `www`). Sample papers live separately on `cbseacademic.nic.in` (already in
  `db/cbse-sample-papers.json`). A guessed `cbseacademic.nic.in/previous_question_paper.html`
  returned **404** — do not use guessed academic URLs for previous papers.
- **Archive structure:** one accordion index page,
  `https://www.cbse.gov.in/cbsenew/question-paper.html`, grouped by examination year
  (2023, 2024, 2025, 2026 …, plus separate Compartment sections) → Class X / Class XII →
  subject table with a single **Download** per subject. URL pattern:
  `/cbsenew/question-paper/{YEAR}/{X|XII}/{SUBJECT}.zip`. A few subjects are single PDFs
  instead of ZIPs. Naming is inconsistent across years (e.g. Class X Science is `SCIENCE.zip`
  in 2024 but `086_Science.zip` in 2025; Class X Maths is `MATHEMATICS_STANDARD.zip` in 2024
  vs `041_Mathematics_Standard.zip` in 2025) — always harvest from the index page, never guess.
- **Availability (main subjects):** Class XII Physics / Chemistry / Biology / Mathematics and
  Class X Science / Mathematics (Standard & Basic) are present for 2023, 2024 and 2025 in the
  index. Spot-checked direct ZIPs (all 200, `application/x-zip-compressed`): XII Physics 2025
  (~53.5 MB), XII Chemistry 2024 (~29 MB), XII Biology 2024 (~46 MB), XII Mathematics 2025
  (~73.8 MB), XII Physics 2023 (~35.9 MB), X Science 2025 (~43.7 MB), X Mathematics (Standard)
  2024 (~35.3 MB). Each ZIP bundles all regional sets for that subject-year.
- **Access issues:** none for a normal UA. The apex host occasionally refuses HEAD in this
  probe environment but GET 200-redirects to `www` — link the `www` form.
- **Recommended path:** *link index now, hosted bank later.* Link the archive index as the
  primary entry (mobile users will bounce off 30–74 MB ZIPs). Phase 2: download each ZIP,
  unpack per-set PDFs (e.g. 65/1/1), and host compressed individual papers — that is the only
  form suitable for in-app preview/embedding.
- **Risks:** ZIP size (bandwidth/storage), year-by-year filename drift, compartment vs main
  paper confusion (separate accordion sections — label clearly), annual additions (2026
  already present).

## 2. CISCE — ICSE (Class X) / ISC (Class XII) ⚠️ bot-blocked HTML, PDFs OK

- **Official domain:** `cisce.org` (Council for the Indian School Certificate Examinations).
  `cisceboard.org` appears in search results but `cisce.org` is the live official domain
  hosting the PDFs below.
- **Archive structure:** CISCE publishes **specimen** (sample) question papers per exam year
  and subject code — e.g. ICSE Physics is Science Paper 1, code 521; ISC Physics Paper 1 is
  code 861. Specimens include a draft marking scheme (sometimes combined `QP-MS`, sometimes
  `SQP-AK` = specimen question paper + answer key). There is no clean public “previous-year
  papers by year” archive comparable to CBSE’s; the specimen series is the official practice
  equivalent.
- **Access issues (main finding):** every CISCE **HTML** page probed returned **403 on both
  HEAD and GET** (`text/html`) — exists, bot-blocked:
  `/`, `/icse-specimen-question-papers`, `/isc-specimen-question-papers`,
  `/specimen-question-papers-icse-class-x-2027`,
  `/specimen-question-papers-isc-class-xii-2026`, `www.cisce.org/…` variant, and even the
  WordPress API (`/wp-json/wp/v2/pages?slug=…`). These pages are indexed by search engines,
  so they exist, but fetch-based tooling/link-checkers cannot enumerate them.
  However, **direct PDF uploads under `/wp-content/uploads/…` return 200 `application/pdf`**,
  so the three verified specimen PDFs are included as direct links (ICSE 2026 Physics 521,
  ICSE 2027 Physics 521 QP+MS, ISC 2026 Physics 861A — all Physics because those were the
  URLs confirmable via official-path search results; labels were cross-checked against the
  PDF headings in indexed copies).
- **Availability per class/subject:** Class X ICSE and Class XII ISC specimen sets exist for
  all subjects on the (bot-blocked) landing pages, but *fully enumerating* them requires a
  real browser session (search-index harvesting or manual capture) — that enumeration pass
  was out of scope/budget here. Do not fabricate subject PDF URLs; the upload naming
  (`{YEAR}-SPECIMEN-{CODE}-…pdf`) varies by subject/year.
- **Recommended path:** *direct PDF links now* for the verified specimens; do **not** deep-link
  the HTML specimen index pages in automated UI (link health checks will report 403, and
  human users may hit a bot challenge). Phase 2: one browser-assisted harvest to enumerate
  the full ICSE/ISC specimen catalogue into this JSON, then host/cache PDFs.
- **Risks:** specimen ≠ previous-year paper (format practice; questions are not the board
  paper), annual rollover (2026 specimen superseded by 2027), bot policy may also start
  covering `/wp-content/uploads/` — re-probe before each release.

## 3. UP Board — UPMSP (Uttar Pradesh Madhyamik Shiksha Parishad) ✅ model papers

- **Official domain:** `upmsp.edu.in` (ASP.NET / IIS site, Hindi-first UI).
- **Archive structure:** `https://upmsp.edu.in/Board_ModelPaper.aspx` lists model papers by
  class folder with subject codes in the filename:
  `/Downloads/ModelPaper/class10/{code}-{Subject}.pdf` and
  `/Downloads/ModelPaper/class12/{code}-{Subject}.pdf`
  (e.g. X Science 931, X Mathematics 928; XII Physics 151, XII Chemistry 152, XII Biology 153).
  Observed PDFs are the current cycle (2026-27) — the folder is overwritten each session.
- **Availability:** model papers for Class 9–12 across subjects on the index page. **No
  previous-year archive page was verified in this pass** on the official domain (third-party
  sites mirror old UP papers); treat UPMSP = model papers until/unless an official old-paper
  index is confirmed. Verified direct PDFs are small (0.45–1.0 MB, `application/pdf`).
- **Access issues:** none encountered (200 for HTML + PDFs).
- **Recommended path:** *link index + direct PDFs now* (ideal candidate for a hosted bank
  later — files are small and naming is code-stable within a cycle).
- **Risks:** annual folder overwrite (codes/URLs may be replaced each session — re-probe and
  update codes yearly), Hindi-first labels need English subject names added in our UI layer.

## 4. Maharashtra — MSBSHSE (State Board of Secondary & Higher Secondary Education) ✅ best machine-readable source

- **Official domains:** `mahahsscboard.in` / `www.mahahsscboard.in`. The public site is a
  **SvelteKit SPA** — the HTML route `/en/questionPaper` is only a 1,044-byte shell (200
  `text/html`); real content loads from the SvelteKit data endpoint
  `/en/questionPaper/__data.json` (200 `application/json`).
- **Archive structure:** that JSON feed returned **132 records** in this probe, each with
  `subCode`, `subjectName`, `type` (HSC = Class XII / SSC = Class X), `Session`
  (March/July/June — main + supplementary sessions, 2024–2026 observed), and
  English/Marathi/Hindi PDF URLs. PDFs are hosted on the board’s upload bucket
  `state-board-strapi-upload.blr1.digitaloceanspaces.com` (Strapi/S3-style storage),
  filenames like `J_287_3a6bdb5161.pdf` (HSC) / `N_840_2f3061701c.pdf` (SSC).
  A parse of this feed (devalue-flattened SvelteKit format) is what produced the verified
  March-2025 English PDFs in the JSON: HSC Physics 54, Chemistry 55, Biology 56; SSC
  Science & Technology-I 72, Mathematics-I (Algebra) 71 — all 200 `application/pdf`.
  The separate route `/model-question-papers` is also a 200 SPA shell whose `__data.json`
  is effectively empty in this probe, so the question-paper feed above is the actionable
  source.
- **Availability:** HSC science subjects and SSC Science/Maths are covered for March 2024,
  March 2025, March 2026 and supplementary July/June sessions in the feed; English-medium
  PDFs were selected here (Marathi/Hindi variants exist per record for phase 2).
- **Access issues:** none (200s throughout). Note the older static pages (`hscsub.htm` etc.)
  found via search are legacy; the SPA + JSON feed is current.
- **Recommended path:** *link now, hosted bank next.* This board is the easiest phase-2
  win: periodically fetch `__data.json`, unflatten it, and store `{type, session, subCode,
  subjectName, englishPdf, marathiPdf, hindiPdf}` as structured data, then either link the
  bucket PDFs or mirror them to our CDN.
- **Risks:** the `__data.json` format is undocumented and will change on redeploy (parser is
  brittle — keep the portal index link as fallback); PDFs live off-domain (DigitalOcean
  bucket) so attribution/labelling must say “Maharashtra Board (MSBSHSE)”; distinguish main
  March papers from supplementary July/June papers in UI labels.

## 5. Karnataka — KSEAB (formerly KSEEB) ⚠️ postback-gated downloads

- **Official domains:** the board now brands as Karnataka School Examination and Assessment
  Board (KSEAB) at `kseab.karnataka.gov.in`, while SSLC question-paper services still run on
  the legacy `kseeb.karnataka.gov.in` host — both are official and live (200). The brief’s
  `kseeb.karnataka.gov.in` expectation is satisfied; note the split in any UI attribution.
- **Archive structure:**
  - SSLC (Class X): `https://kseeb.karnataka.gov.in/QP2026/` — “2026-27 SSLC Model Question
    Papers”; `…/QP2026E1E2/SSLC2026Exam1_QP` and `…/SSLC2026Exam2_QP` — 2026 Exam-1/Exam-2
    papers (linked from the board’s SSLC-2026 hub page on `kseab`). Tables are organised by
    subject **and medium/code** (e.g. Science – English Medium 83E).
  - II PUC (Class XII): `https://kseab.karnataka.gov.in/552/question-paper---ii-puc/en` —
    portal page (“Question Papers & Model Answers”) linking onward to `dpue-exam.karnataka.gov.in`
    services (`PuModelQP27.aspx` probed GET 200 in this pass, plus question-bank/student-corner
    services). Those `dpue-exam` endpoints are ASP.NET pages like the SSLC ones and were
    **not** added to the JSON (kept to the verified index set; candidates for phase 2).
  - A guessed `kseab…/177/sslc-model-question-paper/en` returned 404 — excluded.
- **Access issues:** SSLC/PUC download buttons are **ASP.NET WebForms `__doPostBack`
  JavaScript links, not static PDF hrefs** — there are no direct PDF URLs to deep-link or
  link-check; users must open the index page and click through (ViewState session required).
  Quirk: the II-PUC page returns **404 to HEAD but 200 to GET** (Mozilla UA) — HEAD-based
  link checkers will false-fail it; it is included on its GET-200 verification.
- **Availability:** SSLC model papers + Exam-1/Exam-2 papers across subjects/languages/mediums;
  PUC model question papers/question bank via the DPUE services. Previous-year SSLC sets
  (2023–2025) also exist behind similar postback pages (`…/2023_QP/…` etc., seen linked from the
  SSLC hub) — phase-2 candidates, not included here.
- **Recommended path:** *link index pages only, now.* A hosted bank would require emulating
  the ASP.NET postback (session + ViewState) per subject/medium to retrieve each PDF — doable
  but the most brittle scraper of the six boards; defer until the link-index phase proves demand.
- **Risks:** postback/ViewState expiry, medium-wise codes (83E/83K/83U…) easy to mislabel,
  three-host split (`kseeb` / `kseab` / `dpue-exam`), HEAD-vs-GET inconsistency breaking
  naive monitoring.

## 6. Haryana — BSEH (Board of School Education Haryana, Bhiwani) ✅ model PDFs, ⚠️ old papers via Drive

- **Official domain:** `bseh.org.in`.
- **Archive structure — model papers:** hub
  `https://bseh.org.in/model-paper-stepwise-marking-scheme-classwise-202526` links to per-class
  pages (9/10/11/12); each class page is a table “Subject (Model Paper)” / “(Marking Scheme)” →
  `https://bseh.org.in/uploads/files/{32-hex}.pdf`. Filenames are opaque hashes — the
  subject↔file mapping exists **only in the table row**. In this research the mapping was
  extracted by parsing rows (e.g. Class X “Science (Model Paper)” →
  `10eea3f5dbca45e1b96fc71c6ed84826.pdf`; Class XII “Physics (Model Paper)” →
  `5d7a7e7245e0e1d697e6e3dcc0846801.pdf`), and both PDFs re-probed 200 `application/pdf`.
  Never label a BSEH hash PDF without reading its row.
- **Archive structure — old papers:** year-wise hubs
  (`/secondary-year-wise-old-question-paper`, `/sr-secondary-year-wise-old-question-paper`)
  link to per-year pages (`/secondary-old-question-paper-2025`,
  `/srsec-old-question-paper-march-2025`, …2026 variants; slug styles are inconsistent).
  Those pages list Set A–D per subject, but the file links point to **Google Drive**
  (`drive.google.com/file/d/…`), not to `bseh.org.in`. The JSON therefore includes the
  official BSEH March-2025 Sr. Secondary page (200 `text/html`) and **excludes the Drive
  file URLs** (not board-hosted; sharing/ownership can change and may prompt sign-in).
- **Availability:** Class 9–12 model papers + marking schemes (2025-26 verified for X Science
  and XII Physics); old papers by year (2021–2025 pages observed) behind the Drive links.
- **Access issues:** none for BSEH pages/PDFs (200s). Monitoring must use GET — some BSEH
  pages omit `Content-Length`.
- **Recommended path:** *direct model-PDF links now* (hash URLs stable until the next upload
  cycle; re-extract the row mapping each cycle). For old papers, link the official BSEH page
  now; phase 2 (hosted bank) would fetch the Drive files once, rehost as PDFs on our CDN with
  board attribution, and record set/subject metadata ourselves.
- **Risks:** opaque hash filenames (mislabel risk if scraped naively), Drive dependency for
  old sets, proliferating/inconsistent year slugs (2025 vs March-2025 vs 2026).

---

## Cross-cutting recommendation

1. **Phase 1 — link index now (from `db/board-paper-links.json`):** render grouped by
   board → class → subject, outbound `target=_blank rel=noopener`, with per-link form hints
   already in the labels (“ZIP, all sets”, “official index”, “postback click-through” where
   applicable). Show “Verified 2026-12-10 · source: <board>” under each group and a
   “papers open on the board’s website” disclaimer. This needs no storage, no scraping
   maintenance, and every link above is a verified 200.
2. **Phase 2 — hosted bank (selective):** mirror only small, stable, direct PDFs —
   Maharashtra (via its JSON feed, incl. Marathi/Hindi variants), UPMSP model papers,
   BSEH model papers, CISCE specimen PDFs. For CBSE, unpack ZIPs into per-set PDFs first.
   Karnataka postback emulation and Haryana Drive retrieval are later, brittler phases.
   Before hosting copies, confirm reuse/attribution expectations per board (papers are
   published for practice, but rehosting terms were not separately cleared in this pass).
3. **Maintenance:** re-run the same Mozilla-UA HEAD/GET probe over the JSON before each
   release / exam cycle; expect annual churn (CBSE adds a year folder; UPMSP/Haryana
   overwrite model folders; CISCE/Karnataka roll specimen/model years; Maharashtra feed
   format may change). Treat any non-200 as a data bug, not a silent retry.

## Excluded / not-in-JSON findings (for the record)

| URL / resource | Probe result | Disposition |
| --- | --- | --- |
| `cisce.org` HTML specimen pages (5 URLs in §2) + `wp-json` | 403 HEAD & GET, `text/html` | Exists, bot-blocked — excluded; direct PDFs used instead |
| `cbseacademic.nic.in/previous_question_paper.html` (guessed) | 404 | Excluded (wrong guess; CBSE previous papers are on `www.cbse.gov.in`) |
| `kseab.karnataka.gov.in/177/sslc-model-question-paper/en` (guessed) | 404 | Excluded |
| Haryana old-paper Set A–D files (`drive.google.com/file/d/…` linked from BSEH pages) | Not probed / not board-hosted | Excluded as file links; official BSEH page included instead |
| `dpue-exam.karnataka.gov.in/…/PuModelQP27.aspx` (linked from II-PUC page) | GET 200 `text/html` | Probed OK but postback service like the included KA indexes — phase-2 candidate, excluded for now |
| Maharashtra `/model-question-papers` route | 200 SPA shell; `__data.json` ~empty | Not included (question-paper feed is the actionable source) |

## Verification log (included URLs, abridged to status + type)

All 30 JSON URLs returned **200**. Types: CBSE index `text/html`, CBSE files
`application/x-zip-compressed`; CISCE/UP/Maharashtra/Haryana PDFs `application/pdf`;
Maharashtra portal, Karnataka and Haryana index pages `text/html` (Karnataka II-PUC by GET,
see §5). Sizes observed (Content-Length): CBSE ZIPs 29–74 MB; UP PDFs 0.46–0.99 MB;
Maharashtra PDFs 0.11–1.78 MB; CISCE PDFs 0.73–1.34 MB; Haryana PDFs 0.28 MB (X Science) and
1.76 MB (XII Physics). Full per-URL status/type pairs were recorded in the probe runs of
2026-12-10 summarised in §1–§6; re-probe the JSON file directly to reproduce this log.
