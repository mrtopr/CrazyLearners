# CrazyLearners Expansion Plan — Research, Gaps & Execution Roadmap

*Researched 2026-12-09. Rule adopted for all phases: **real/verified data only** — official
sources (NTA, CBSE, NCERT, CISCE, state CET cells), openly-licensed content with licence
checks, or content authored from the site's own verified notes. No fabricated dates,
scores, testimonials, or unverified scraped question banks.*

---

## 1. What students search for most (research findings)

Google search behaviour in India is dominated by exams and results ("Sarkari Result"
alone draws ~100M searches/month). For school/college students the perennial top
clusters, confirmed across 2025–26 search-trend reporting and coaching-site demand:

| # | Search cluster | Example queries | Current coverage on CrazyLearners |
|---|---|---|---|
| 1 | **Board exams (CBSE)** | "CBSE sample paper 2026", "class 10 maths important questions", "95% kaise laye" | ✅ Notes (157 ch), important-Qs (628), 100 guides — ❌ **no official SQP/MS index** |
| 2 | **JEE Main** | "JEE Main 2026 pattern", "most important chapters", "mock test" | ✅ 14,973 PYQs, CBT, notes (jee track), guides — ⚠️ pattern/attempt strategy in blog only |
| 3 | **NEET UG** | "NEET most scoring topics", "NCERT Biology line by line" | ✅ Notes (neet track), guides — ❌ **no NEET PYQ bank** (biggest gap) |
| 4 | **CUET UG** | "CUET syllabus 2026", "CUET domain subjects list" | ❌ **nothing** — high search volume, zero pages |
| 5 | **JEE Advanced** | "JEE Advanced pattern", "multi-correct partial marking" | ⚠️ Blog only; no corner, few papers |
| 6 | **State entrances** | "MHT CET pattern", "KCET syllabus", "WBJEE" | ❌ nothing (MHT-CET was partly built then superseded by PYQ CBT) |
| 7 | **Olympiads / NTSE / scholarships** | "IOQM pattern", "NSO syllabus class 9" | ❌ nothing |
| 8 | **Study skills & mindset** | "how to concentrate", "exam anxiety", "phone addiction" | ✅ 100 guides |
| 9 | **Syllabus / weightage / dates** | "Class 12 physics weightage", "exam date 2026" | ⚠️ Weightage inside notes; dates only via announcements feed |
| 10 | **Sample papers & PYQs everywhere** | "class 12 chemistry sample paper with marking scheme" | ⚠️ JEE Main PYQs only; boards = links inside reader |

## 2. Current inventory (verified counts)

- **Notes:** 157 chapters / 12 bundles (Class 9–12 Science & Maths; 11–12 PCMB), each with
  sections, formula cutouts, worked examples, flashcards, FAQs and now **important questions**
- **PYQs:** 14,973 JEE Main questions (Physics 5,097 · Chemistry 5,088 · Maths 4,788) via
  `/api/questions` + CBT window; curated practice bank (43) in `/cbt` + 15 official shift papers
- **Blog:** 122 posts (22 original + 100 student guides), categories incl. Board Exams,
  Study Habits, JEE Main, NEET, Mindset & Future (`db/student-guides.json`)
- **Tools:** Study Desk (tasks, focus timer, planner), Doubt Solver, NCERT hub + reader,
  Library (formula sheets, OpenStax/NIOS links), Announcements (NTA feed), Telegram/YouTube hubs
- **Important questions:** 628 across all 157 chapters (`db/important-questions.json`)

## 3. Coverage matrix & top gaps

| Exam / section | Notes | PYQ bank | Sample papers | CBT/mock | Flashcards | Important Qs | Guides |
|---|---|---|---|---|---|---|---|
| CBSE Class 9–10 | ✅ | ⚠️ curated only | ❌ | ⚠️ | ✅ | ✅ | ✅ |
| CBSE Class 11–12 | ✅ | ⚠️ | ❌ | ⚠️ | ✅ | ✅ | ✅ |
| JEE Main | ✅ (jee track) | ✅ 14,973 | ✅ shift papers | ✅ | ✅ | ✅ | ✅ |
| JEE Advanced | ⚠️ (shared) | ❌ | ❌ (few) | ⚠️ | ✅ | ⚠️ | ⚠️ |
| NEET UG | ✅ (neet track) | ❌ | ❌ | ⚠️ (curated) | ✅ | ✅ | ✅ |
| CUET UG | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Olympiads (IOQM/NSE/IMO/NSO) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ⚠️ |
| State entrances (MHT-CET/KCET/WBJEE…) | ⚠️ (state-board aligned notes overlap) | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ |
| ICSE / State boards | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ⚠️ (1 guide) |

**Top gaps ranked by student value:** ① no exam-wise corners (pattern/syllabus/official links) ② no CBSE
official SQP + marking-scheme index ③ no NEET PYQ bank ④ no CUET corner at all ⑤ no Olympiad corner
⑥ JEE Advanced corner missing ⑦ state-entrance corners missing ⑧ no "search by exam" entry point in nav.

## 4. Open-source content landscape (researched, licence-checked)

| Source | Content | Licence | Verdict for CrazyLearners |
|---|---|---|---|
| NTA official sites (jeemain.nta.nic.in, neet.nta.nic.in, cuet.nta.nic.in) | Bulletins, patterns, syllabus PDFs, papers | Official; link, don't mirror | ✅ **Link in Exam Corners** |
| CBSE Academic (cbseacademic.nic.in) | SQP + marking schemes, all subjects, Class X/XII | Official; link | ✅ **Index in Boards corner (Phase 1)** |
| NCERT (ncert.nic.in) | Textbooks, exemplars | Govt.; free distribution via official links | ✅ Already linked via Reader/NCERT hub |
| CISCE (cisce.org) | ICSE/ISC sample papers & syllabi | Official; link | Phase 3 |
| OpenStax (Rice Univ.) | Textbooks: Physics, Chemistry, Biology, Maths… | **CC BY-NC-SA 4.0** (standardised) | ✅ Link (already in Library); do **not** copy content wholesale (ShareAlike) |
| LibreTexts | Peer-reviewed OER textbooks | Mixed CC BY / BY-NC-SA per page | ⚠️ Link selected pages only, check per-page licence |
| CK-12 | FlexBooks, simulations | CC BY-NC-SA | ⚠️ Link only |
| Khan Academy | Courses/videos | CC BY-NC-SA (content varies) | ⚠️ Link only |
| Wikibooks / Wikiversity | Textbooks, courses | CC BY-SA | ⚠️ Reference links; heavy — Phase 3 selective |
| DIKSHA / SWAYAM / NPTEL (Govt. of India) | Courses, lectures | Govt. platforms; link | Phase 3 curated links |
| HF `Kshitij-PES/NEET_Dataset` | NEET PYQs w/ explanations | **Unspecified** | ❌ Do not bulk-import (unverified licence + AI-generated explanations contradict "verified data" rule) |
| HF `Nalandadata/NalandaJEENEETBench` | 116k JEE/NEET Qs sample (785) | Proprietary/gated | ❌ Commercial; skip |
| HF `jee-neet-benchmark` (MIT claim) | NEET/JEE question **images** + answers | MIT claimed; images are exam scans | ⚠️ Phase 2 candidate: OCR+verify pipeline needed before any use |
| GitHub NCERT bulk downloaders | Scripts → ncert.nic.in PDFs | Copyright stays NCERT | ✅ Link the official PDFs (already done) |
| `jee-data-base` (current PYQ source) | 14,973 JEE Main Qs | Community dataset of official papers | ✅ In use; regenerate via `scripts/export_pyqs.py` |

**Licensing rule adopted:** link official/open sources; ingest content only when licence is
permissive **and** provenance is verifiable; derivations from our own verified notes are
always safe (important-questions, flashcards and guides already follow this).

## 5. Official exam patterns (researched 2026-12-09, for Exam Corners)

- **JEE Main 2026 (Paper 1, B.E./B.Tech):** CBT; Physics/Chemistry/Maths; current pattern
  25 questions/subject to attempt (20 MCQ + 10 numerical-value, attempt 5 of 10 in Section B
  per NTA bulletin), 300 marks, 3 h, +4/−1 on MCQs. Source: NTA bulletin via jeemain.nta.nic.in.
  (Older 90-attempt/75 pattern variants exist in third-party summaries — corner pages cite the
  bulletin and link it, and the footer warns to re-check.)
- **NEET UG 2026:** OMR pen-and-paper, single shift; 180 compulsory MCQs (Physics 45,
  Chemistry 45, Biology 90), 720 marks, 3 h, +4/−1. Source: NTA Information Bulletin NEET (UG) 2026.
- **CUET UG 2026:** CBT; Section I languages (13 mediums + 20 languages), Section II 23 domain
  subjects (Class-12 NCERT based), Section III General Aptitude Test; up to 5 subjects;
  +5/−1 per NTA pattern summaries. Source: cuet.nta.nic.in syllabus page.
- **CBSE Class X/XII 2025-26:** subject-wise SQP + marking schemes on cbseacademic.nic.in
  (competency-based pattern); Class XII science theory 70 + practical 30 (Maths 80+20).
- **MHT-CET:** State CET Cell Maharashtra; PCM 150 Q/200 marks (Maths 2 marks/Q), PCB 200 Q/200;
  no negative marking; ~20% Class 11 + 80% Class 12 (Maharashtra board ≈ NCERT-aligned).
- **Olympiads:** IOQM (MTA/IAPT+HBCSE, Class 8–12, integer answers), NSEJS/NSEP/NSEC/NSEB/NSEA
  (IAPT), SOF IMO/ISO(Science)/IEO (Class 1–12). NTSE: NCERT scholarship exam (Class 10) —
  status fluctuates; corners will link NCERT and advise checking the current cycle.

## 6. Implementation roadmap

### Phase 1 — Exam Corners hub + Boards sample-paper index *(executed this cycle)*
- `db/exam-corners.json` — verified pattern/official-link data for 7 corners:
  JEE Main, JEE Advanced, NEET UG, CUET UG, CBSE Boards (X & XII), Olympiads, State Entrances (MHT-CET first)
- `db/cbse-sample-papers.json` — official 2025-26 SQP + marking-scheme links (Class X 12 subjects, Class XII 18 subjects)
- Pages: `/exams` hub + `/exams/[exam]` corners (SEO metadata, JSON-LD, internal links into
  existing notes/PYQ/CBT/blog/library, official-source buttons)
- Nav: "Exams" in header; sitemap updated; dashboard tile swap (Guides tile → Exams on large screens? keep both: tiles become 7 → grid handles)
- 8 new blog guides (CUET strategy, Olympiad roadmap IOQM/NSEJS, MHT-CET vs JEE, ICSE vs CBSE,
  NEET PYQ strategy, JEE Advanced shift plan, sample-paper mastery, state-entrance choice)

### Phase 2 — Content aggregation pipelines (next)
- **NEET PYQ bank:** license-clean route — source official NTA NEET papers (public PDFs), OCR +
  human-verifiable answer keys from NTA final answer keys; store like JEE dataset, serve via API.
  Evaluate `jee-neet-benchmark` (MIT) images only through the same verification pipeline.
- **CBSE PYQ papers index:** previous-year official papers (ncert/cbseacademic archives) linked per subject.
- **JEE Advanced papers:** official IIT/JEE papers index + partial-marking practice in CBT.
- OpenStax/LibreTexts chapter deep-links mapped to our tracks inside Library (link, don't copy).

### Phase 3 — Depth (later)
- ICSE corner (CISCE sample papers/syllabus links), state-board corners (UP/Maharashtra/Karnataka…),
  KCET/WBJEE/NEET-state corners, NTSE/MAT reasoning pack, CUET domain-wise notes for humanities
  (History/PolySci/Geography/Economics) using NCERT Class 11-12 PDFs, DIKSHA/SWAYAM course links,
  annual "top searched topics" refresh (this document re-run every admission cycle).

## 7. Guardrails
1. Every externally-sourced claim links its official source; dates are never guessed.
2. No bulk scraping of unclear-licence datasets (HF/Kaggle) without licence + provenance review.
3. Generated content must be ≥70% smaller than source (conversion, not mirroring) and pass the
   merge-validation seen in earlier pipelines (schema, word counts, coverage 100%).
4. All new pages ship with metadata + JSON-LD + sitemap entries, and link *into* existing
   verified sections rather than duplicating them.
