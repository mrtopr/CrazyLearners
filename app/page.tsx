'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  BookOpenCheck,
  FileText,
  MonitorCheck,
  BrainCircuit,
  CalendarCheck,
  Library,
  PlaySquare,
  Send,
  ShieldCheck,
  ArrowUpRight,
  CheckCircle2,
  Atom,
  FlaskConical,
  Calculator,
  Dna,
  BookOpen,
} from 'lucide-react';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { CountdownTicker } from './components/CountdownTicker';
import { NCERT_BOOKS, PYQ_DNA_HIGH_YIELD, PYQ_PAPERS } from '@/lib/catalog';
import { useStudyStore, StreamType } from '@/lib/study-store';

type TrackKey = 'JEE' | 'NEET' | 'Boards' | 'Foundation';

const TRACK_DETAILS: Record<
  TrackKey,
  {
    label: string;
    summary: string;
    primaryHref: string;
    primaryCta: string;
    subjects: { name: string; focus: string; href: string; icon: typeof Atom }[];
    featuredPaperId: string;
  }
> = {
  JEE: {
    label: 'JEE Main & Advanced',
    summary: 'NTA-pattern CBT mock simulator, 2021–2024 PYQ papers, and Physics/Chemistry/Maths high-yield drills.',
    primaryHref: '/cbt',
    primaryCta: 'Launch JEE CBT Mock',
    featuredPaperId: 'jee-2024-s1',
    subjects: [
      { name: 'Physics', focus: 'Mechanics, Electrostatics, Modern Physics', href: '/pyqs', icon: Atom },
      { name: 'Chemistry', focus: 'Equilibrium, Coordination, GOC & Carbonyls', href: '/ncert', icon: FlaskConical },
      { name: 'Mathematics', focus: 'Calculus, Vectors & 3D, Matrices', href: '/cbt', icon: Calculator },
    ],
  },
  NEET: {
    label: 'NEET UG Medical',
    summary: 'Line-by-line NCERT Biology mastery, Genetics & Physiology mindmaps, and 200-question timed sprints.',
    primaryHref: '/ncert',
    primaryCta: 'Open NEET NCERT Hub',
    featuredPaperId: 'neet-2023',
    subjects: [
      { name: 'Biology', focus: 'Genetics, Biotech, Human & Plant Physiology', href: '/ncert', icon: Dna },
      { name: 'Chemistry', focus: 'NCERT Inorganic Tables & Organic Named Rxns', href: '/library', icon: FlaskConical },
      { name: 'Physics', focus: 'Formula-first Optics, Current & Mechanics', href: '/cbt', icon: Atom },
    ],
  },
  Boards: {
    label: 'Class 11 & 12 Boards',
    summary: 'Official Class 11–12 NCERT textbooks in-browser, CBSE sample papers, and balanced daily study blocks.',
    primaryHref: '/ncert',
    primaryCta: 'Read Class 11–12 NCERT',
    featuredPaperId: 'cbse-12-phy-2023',
    subjects: [
      { name: 'Physics I & II', focus: 'Derivations, Ray Optics & Semiconductor Basics', href: '/ncert', icon: Atom },
      { name: 'Chemistry I & II', focus: 'Electrochemistry, Solutions & Biomolecules', href: '/ncert', icon: FlaskConical },
      { name: 'Maths & Biology', focus: 'NCERT Exercises & Board Answer Structure', href: '/planner', icon: BookOpen },
    ],
  },
  Foundation: {
    label: 'Class 9 & 10 Foundation',
    summary: 'Build early scientific reasoning across NCERT Science and Mathematics before the Class 11 jump.',
    primaryHref: '/ncert',
    primaryCta: 'Explore Foundation Books',
    featuredPaperId: 'cbse-12-phy-2023',
    subjects: [
      { name: 'Science (Class 9–10)', focus: 'Motion, Light, Acids & Bases, Life Processes', href: '/ncert', icon: Atom },
      { name: 'Mathematics', focus: 'Quadratics, Trigonometry & Coordinate Geometry', href: '/ncert', icon: Calculator },
      { name: 'Study Habits', focus: 'Stream Selection Guide & Weekly Revision Loop', href: '/blog/stream-selection-guide', icon: BookOpen },
    ],
  },
};

export default function HomePage() {
  const [activeTrack, setActiveTrack] = useState<TrackKey>('JEE');
  const { updateProfile } = useStudyStore();

  const currentTrack = TRACK_DETAILS[activeTrack];
  const matchedBooks = NCERT_BOOKS.filter((b) => {
    if (activeTrack === 'Foundation') return b.classGrade === 9 || b.classGrade === 10;
    if (activeTrack === 'NEET') return b.tag === 'NEET' || b.tag === 'JEE & NEET';
    if (activeTrack === 'JEE') return b.tag === 'JEE' || b.tag === 'JEE & NEET';
    return b.classGrade === 11 || b.classGrade === 12;
  }).slice(0, 3);

  const featuredPaper = PYQ_PAPERS.find((p) => p.id === currentTrack.featuredPaperId) || PYQ_PAPERS[0];

  const handleSelectTrack = (track: TrackKey) => {
    setActiveTrack(track);
    const streamMap: Record<TrackKey, StreamType> = {
      JEE: 'JEE',
      NEET: 'NEET',
      Boards: 'Both',
      Foundation: 'Foundation',
    };
    updateProfile({ stream: streamMap[track] });
  };

  return (
    <div className="min-h-dvh flex flex-col" style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}>
      <SiteHeader showBulletin={true} />

      <main className="flex-1">
        {/* ══ HERO: EDITORIAL OPENING + WORKING TRACK LAUNCHER ══ */}
        <section className="pt-10 pb-14 md:pt-16 md:pb-20 border-b" style={{ borderColor: 'var(--border-1)' }}>
          <div className="page-container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Editorial Column */}
              <div className="lg:col-span-7 space-y-7">
                <h1
                  className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] leading-[1.06] tracking-[-0.02em]"
                  style={{ color: 'var(--text-1)' }}
                >
                  Everything you need to{' '}
                  <span className="italic" style={{ color: 'var(--brand)' }}>
                    master
                  </span>{' '}
                  JEE, NEET &amp; Class 9–12 — in one calm study desk.
                </h1>

                <p className="text-base sm:text-lg leading-relaxed max-w-2xl" style={{ color: 'var(--text-2)' }}>
                  Official NCERT textbooks, verified past year papers, an authentic NTA-style CBT mock simulator, and burnout-aware daily planning. Zero paywalls, zero login gates.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Link href="/notes" className="btn btn-primary px-6 py-3 text-sm">
                    Read Chapter Notes &amp; Formulas
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link href="/dashboard" className="btn btn-secondary px-5 py-3 text-sm">
                    Open Study Desk
                  </Link>
                  <Link href="/cbt" className="btn btn-secondary px-5 py-3 text-sm">
                    <MonitorCheck className="w-4 h-4" />
                    Start CBT Mock
                  </Link>
                  <Link href="/ncert" className="btn btn-ghost px-4 py-3 text-sm">
                    Browse NCERT PDFs
                  </Link>
                </div>

                {/* Working Interactive Track Launcher inside the opening */}
                <div className="surface-card p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b" style={{ borderColor: 'var(--border-1)' }}>
                    <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                      Configure your focus track
                    </span>
                    <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Select exam track">
                      {(['JEE', 'NEET', 'Boards', 'Foundation'] as TrackKey[]).map((track) => {
                        const selected = activeTrack === track;
                        return (
                          <button
                            key={track}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            onClick={() => handleSelectTrack(track)}
                            className="px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer"
                            style={{
                              backgroundColor: selected ? 'var(--brand)' : 'var(--surface-inset)',
                              color: selected ? 'var(--brand-contrast)' : 'var(--text-2)',
                            }}
                          >
                            {track}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-7 space-y-2">
                      <p className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                        {currentTrack.label}
                      </p>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
                        {currentTrack.summary}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {matchedBooks.map((book) => (
                          <Link
                            key={book.id}
                            href={`/reader?book=${encodeURIComponent(book.bookCode)}&ch=1&chapters=${book.chapters}&title=${encodeURIComponent(book.title)}`}
                            className="badge badge-neutral hover:underline"
                          >
                            <BookOpenCheck className="w-3 h-3" style={{ color: 'var(--brand)' }} />
                            {book.title}
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="md:col-span-5 surface-inset p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-3)' }}>
                        <span className="font-semibold">Recommended Paper</span>
                        <span className="font-mono-tabular font-semibold">{featuredPaper.questions} Qs</span>
                      </div>
                      <p className="text-xs font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                        {featuredPaper.title}
                      </p>
                      <Link
                        href={`/cbt?paperId=${featuredPaper.id}`}
                        className="btn btn-primary w-full text-xs py-2"
                      >
                        {currentTrack.primaryCta}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Visual Column */}
              <div className="lg:col-span-5 space-y-4">
                <div
                  className="relative rounded-2xl overflow-hidden border aspect-[4/3] lg:aspect-[5/5]"
                  style={{
                    backgroundColor: 'var(--surface-inset)',
                    borderColor: 'var(--border-2)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <Image
                    src="/images/student_study_hero.png"
                    alt="Indian student preparing at a calm digital study desk"
                    fill
                    className="object-cover object-center"
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                  />
                </div>

                <div className="surface-inset px-4 py-3 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-2" style={{ color: 'var(--sage)' }}>
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span className="font-semibold">Verified Official Sources Only</span>
                  </div>
                  <span className="font-mono-tabular font-semibold" style={{ color: 'var(--text-3)' }}>
                    NCERT · NTA · PYQs
                  </span>
                </div>
              </div>
            </div>

            {/* Live 2027 Exam Countdown Band */}
            <div className="mt-10">
              <CountdownTicker />
            </div>
          </div>
        </section>

        {/* ══ ASYMMETRIC WORKBENCH: PYQ DNA LEDGER + RESOURCE FOLIO ══ */}
        <section className="py-16 md:py-24">
          <div className="page-container">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: 'var(--text-1)' }}>
                  High-yield preparation, mapped by exam weightage.
                </h2>
                <p className="text-sm sm:text-base mt-2 max-w-2xl" style={{ color: 'var(--text-3)' }}>
                  Stop guessing which chapters repeat. Combine multi-year PYQ frequency data with direct NCERT PDFs and NTA-mode testing.
                </p>
              </div>
              <Link href="/pyqs" className="btn btn-secondary text-xs shrink-0">
                Explore Full PYQ Bank
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 7 cols: PYQ DNA Weightage Ledger */}
              <div className="lg:col-span-7 surface-card overflow-hidden">
                <div
                  className="px-5 py-4 border-b flex items-center justify-between"
                  style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-inset)' }}
                >
                  <div>
                    <h3 className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                      PYQ DNA — Most Repeated Chapters
                    </h3>
                    <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                      Based on 2019–2024 JEE Main &amp; NEET UG papers
                    </p>
                  </div>
                  <Link href="/cbt" className="text-xs font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
                    Practice in CBT →
                  </Link>
                </div>

                <div className="divide-y" style={{ borderColor: 'var(--border-1)' }}>
                  {PYQ_DNA_HIGH_YIELD.map((row) => (
                    <div
                      key={row.chapter}
                      className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span
                            className={`badge ${
                              row.subject === 'Physics'
                                ? 'badge-terracotta'
                                : row.subject === 'Chemistry'
                                ? 'badge-cobalt'
                                : row.subject === 'Biology'
                                ? 'badge-sage'
                                : 'badge-amber'
                            }`}
                          >
                            {row.subject}
                          </span>
                          <span className="text-[11px] font-medium" style={{ color: 'var(--text-3)' }}>
                            {row.exam}
                          </span>
                        </div>
                        <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-1)' }}>
                          {row.chapter}
                        </p>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right">
                          <span className="font-mono-tabular text-sm font-bold block" style={{ color: 'var(--text-1)' }}>
                            {row.sharePct}%
                          </span>
                          <span className="text-[11px]" style={{ color: 'var(--text-3)' }}>
                            {row.avgQuestions}
                          </span>
                        </div>
                        <div className="w-20 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-inset)' }}>
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${Math.min(100, row.sharePct * 4.5)}%`, backgroundColor: 'var(--brand)' }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 5 cols: Stacked Workspace Tools */}
              <div className="lg:col-span-5 space-y-5">
                <Link href="/ncert" className="block surface-card-interactive p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'var(--sage-soft)', color: 'var(--sage)' }}
                    >
                      <BookOpenCheck className="w-5 h-5" />
                    </div>
                    <ArrowUpRight className="w-4 h-4 shrink-0" style={{ color: 'var(--text-3)' }} />
                  </div>
                  <h3 className="text-base font-bold mt-4" style={{ color: 'var(--text-1)' }}>
                    Official NCERT Hub &amp; In-Browser Reader
                  </h3>
                  <p className="text-sm mt-1.5 leading-relaxed" style={{ color: 'var(--text-3)' }}>
                    All 19 Class 9–12 Science, Maths, Physics, Chemistry, and Biology textbooks linked directly to ncert.nic.in with bookmarking.
                  </p>
                </Link>

                <Link href="/doubts" className="block surface-card-interactive p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}
                    >
                      <BrainCircuit className="w-5 h-5" />
                    </div>
                    <ArrowUpRight className="w-4 h-4 shrink-0" style={{ color: 'var(--text-3)' }} />
                  </div>
                  <h3 className="text-base font-bold mt-4" style={{ color: 'var(--text-1)' }}>
                    Concept-Linked Doubt Solver
                  </h3>
                  <p className="text-sm mt-1.5 leading-relaxed" style={{ color: 'var(--text-3)' }}>
                    Get structured conceptual breakdowns paired with related PYQ practice and save resolved doubts to your personal log.
                  </p>
                </Link>

                <Link href="/planner" className="block surface-card-interactive p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      <CalendarCheck className="w-5 h-5" />
                    </div>
                    <ArrowUpRight className="w-4 h-4 shrink-0" style={{ color: 'var(--text-3)' }} />
                  </div>
                  <h3 className="text-base font-bold mt-4" style={{ color: 'var(--text-1)' }}>
                    Burnout-Aware Syllabus &amp; Daily Planner
                  </h3>
                  <p className="text-sm mt-1.5 leading-relaxed" style={{ color: 'var(--text-3)' }}>
                    Check off Physics, Chemistry, Maths, and Biology chapters as you master them and balance daily study blocks with recovery breaks.
                  </p>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ══ SUBJECT CURRICULUM DIRECTORY ══ */}
        <section
          className="py-16 md:py-20 border-t"
          style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-inset)' }}
        >
          <div className="page-container">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: 'var(--text-1)' }}>
                  Curated by stream &amp; subject.
                </h2>
                <p className="text-sm sm:text-base mt-2" style={{ color: 'var(--text-3)' }}>
                  Jump straight into the subject path that matches your active {currentTrack.label} preparation.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['JEE', 'NEET', 'Boards', 'Foundation'] as TrackKey[]).map((track) => (
                  <button
                    key={track}
                    type="button"
                    onClick={() => handleSelectTrack(track)}
                    className="px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
                    style={{
                      backgroundColor: activeTrack === track ? 'var(--brand)' : 'var(--surface-card)',
                      borderColor: activeTrack === track ? 'var(--brand)' : 'var(--border-2)',
                      color: activeTrack === track ? 'var(--brand-contrast)' : 'var(--text-2)',
                    }}
                  >
                    {track}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {currentTrack.subjects.map((sub) => {
                const Icon = sub.icon;
                return (
                  <Link key={sub.name} href={sub.href} className="surface-card-interactive p-6 flex flex-col justify-between gap-5">
                    <div>
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                        style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-bold" style={{ color: 'var(--text-1)' }}>
                        {sub.name}
                      </h3>
                      <p className="text-sm mt-1.5 leading-relaxed" style={{ color: 'var(--text-3)' }}>
                        {sub.focus}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--brand)' }}>
                      Open Subject Resources <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Quick Directory Strip for Ecosystem Hubs */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link href="/library" className="surface-card p-4 flex items-center gap-3 hover:border-[var(--brand)] transition-colors">
                <Library className="w-5 h-5 shrink-0" style={{ color: 'var(--brand)' }} />
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate" style={{ color: 'var(--text-1)' }}>Books &amp; Smart Notes</p>
                  <p className="text-xs truncate" style={{ color: 'var(--text-3)' }}>HC Verma, Cengage, MTG &amp; sheets</p>
                </div>
              </Link>
              <Link href="/youtube" className="surface-card p-4 flex items-center gap-3 hover:border-[var(--brand)] transition-colors">
                <PlaySquare className="w-5 h-5 shrink-0" style={{ color: 'var(--danger)' }} />
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate" style={{ color: 'var(--text-1)' }}>YouTube Educators</p>
                  <p className="text-xs truncate" style={{ color: 'var(--text-3)' }}>PW, Physics Galaxy, Mohit Tyagi</p>
                </div>
              </Link>
              <Link href="/telegram" className="surface-card p-4 flex items-center gap-3 hover:border-[var(--brand)] transition-colors">
                <Send className="w-5 h-5 shrink-0" style={{ color: 'var(--accent)' }} />
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate" style={{ color: 'var(--text-1)' }}>Telegram Network</p>
                  <p className="text-xs truncate" style={{ color: 'var(--text-3)' }}>Live subscriber counts &amp; PDFs</p>
                </div>
              </Link>
              <Link href="/blog" className="surface-card p-4 flex items-center gap-3 hover:border-[var(--brand)] transition-colors">
                <FileText className="w-5 h-5 shrink-0" style={{ color: 'var(--sage)' }} />
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate" style={{ color: 'var(--text-1)' }}>Strategy Guides</p>
                  <p className="text-xs truncate" style={{ color: 'var(--text-3)' }}>Roadmaps, routines &amp; weightage</p>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* ══ EDITORIAL CONTRAST SHOWCASE BAND ══ */}
        <section className="py-16 md:py-24 bg-[#0B1120] text-[#F8FAFC]">
          <div className="page-container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <h2 className="font-display text-3xl sm:text-5xl leading-[1.08] tracking-tight text-[#F8FAFC]">
                  Learn smarter. <span className="italic text-[#60A5FA]">Achieve bigger.</span>
                </h2>
                <p className="text-base sm:text-lg leading-relaxed max-w-xl text-[#CBD5E1]">
                  Join thousands of Class 9–12, JEE, and NEET aspirants studying daily with CrazyLearners&apos; verified resource index, CBT mock tests, and Telegram study network.
                </p>

                <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
                    <span>Zero mandatory login — bookmarks, planner, and CBT history save locally</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
                    <span>Official links only — NCERT, NTA, JEE Archive &amp; NEET Archive</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
                    <span>Built for late-night study with midnight slate dark mode and crisp typography</span>
                  </li>
                </ul>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link href="/dashboard" className="btn btn-primary px-6 py-3 text-sm">
                    Enter Study Desk
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <a
                    href="https://t.me/xCrazyLearners"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn px-6 py-3 text-sm border border-[#334155] text-[#F8FAFC] hover:border-[#60A5FA]"
                  >
                    <Send className="w-4 h-4" />
                    Join @CrazyLearners
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#1E293B]">
                  <Image
                    src="/images/students_group_study.png"
                    alt="Students collaborating on JEE and NEET preparation"
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
