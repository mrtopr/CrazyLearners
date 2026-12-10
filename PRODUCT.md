# CrazyLearners — Product Truth

## Product Summary
CrazyLearners is a free, mobile-first JEE, NEET, and Class 9–12 Foundation study command center created by Sachin Kumar. It aggregates legally compliant official NCERT textbooks, Past Year Question Papers (PYQs), curated reference books, smart notes, NTA-style CBT mock testing, curated YouTube & Telegram study channels, live NTA notices, and a structured study blog under one unified, zero-friction student experience.

## Platform & Stack
- **Platform:** Web (responsive desktop + mobile-first Next.js App Router PWA)
- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling & Motion:** Tailwind CSS v4 + CSS design tokens + Framer Motion + Lucide Icons + Recharts
- **Data & Auth:** Zero-friction guest-first experience backed by `localStorage` persistence (bookmarks, study planner, syllabus progress, CBT test state & history, student preferences, doubt log) with optional Supabase Auth & Postgres sync when configured.
- **Live Feeds:** `/api/notices` (NTA NoticeBoard scraper with resilient fallback) and `/api/telegram` (Telegram channel subscriber preview scraper).

## Primary Users & Jobs
1. **Class 9–10 Foundation Students:** Build NCERT fundamentals, explore Maths/Science early, track syllabus progress.
2. **Class 11–12 & JEE/NEET Aspirants:** Practice chapter-wise PYQs, simulate NTA-accurate Computer-Based Tests (CBT), read NCERT PDFs in-browser, follow curated free YouTube/Telegram educators, track daily targets without burnout, and resolve concept doubts.
3. **Brand Owner (Sachin Kumar):** Deliver verified, cleanly attributed resources ("Crazy Learners Verified") with transparent sourcing and DPDP/copyright compliance.

## Core Surfaces & Visitor Modes
- **Persuade:** `/` (Home landing page — immediate value clarity, interactive Stream & Subject quick-launcher, live 2027 exam countdowns, resource showcase, and community links)
- **Operate:** `/dashboard` (Command Center), `/cbt` (NTA CBT Mock Simulator & Decision-Fatigue Analytics), `/pyqs` (PYQ Bank & DNA Weightage), `/ncert` (NCERT Textbooks Hub), `/library` (Books & Notes Hub), `/planner` (Syllabus & Study Planner), `/doubts` (Concept-Linked Doubt Solver), `/announcements` (Live NTA Notices), `/youtube`, `/telegram`, `/reader` (In-browser PDF Reader), `/profile`, `/settings`, `/auth`, `/admin`
- **Read:** `/blog` and `/blog/[slug]` (Study strategy guides & exam analysis), `/terms`, `/privacy`

## Constraints & Commitments
- **Zero login gate:** All tools (CBT simulator, PYQs, NCERT reader, planner, bookmarks, doubts) work immediately for guests via local persistence.
- **Copyright & attribution:** Never rehost copyrighted coaching PDFs; link to official portals (`ncert.nic.in`, `nta.ac.in`, `jeearchive.in`, `neetarchive.in`, Amazon affiliate/reference links). Preserve CrazyLearners attribution (`© 2026 CrazyLearners by Sachin Kumar`) and Telegram/YouTube links (`https://t.me/xCrazyLearners` main, `https://t.me/RoyalBenchers` backup, `https://youtube.com/@CrazyLearnersofficial`).
- **Dark mode essential:** Full light and dark mode support for late-night study sessions, meeting WCAG AA contrast (`>= 4.5:1` body, `>= 3:1` large text).
