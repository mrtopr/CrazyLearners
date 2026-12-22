import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ExternalLink, GraduationCap } from 'lucide-react';
import { getAllExamCorners, getCbseSamplePapers } from '@/lib/exams';

export const metadata: Metadata = {
  title: 'Exam Corners: JEE Main, NEET, CUET, CBSE Boards, Olympiads & State Entrances | CrazyLearners',
  description:
    'Every major student exam in one place: official pattern, marking scheme and syllabus basis for JEE Main, JEE Advanced, NEET UG, CUET UG, CBSE Class 10/12 boards, Olympiads and state entrances (MHT-CET, KCET) — with direct links to notes, PYQs, mocks and official sample papers.',
  keywords: [
    'JEE Main 2026 pattern',
    'NEET UG 2026 pattern',
    'CUET UG syllabus 2026',
    'CBSE sample papers 2025-26',
    'MHT CET pattern',
    'IOQM olympiad preparation',
  ],
  alternates: { canonical: 'https://crazylearners.in/exams' },
  openGraph: {
    type: 'website',
    url: 'https://crazylearners.in/exams',
    siteName: 'CrazyLearners',
    locale: 'en_IN',
    title: 'Exam Corners — JEE, NEET, CUET, Boards, Olympiads & State Entrances',
    description:
      'Official patterns, marking schemes and preparation hubs for every major Indian student exam, wired into free notes, PYQs, flashcards and CBT mocks.',
  },
};

export default function ExamsHubPage() {
  const exams = getAllExamCorners();
  const papers = getCbseSamplePapers();
  const paperCount = papers.classes.reduce((n, c) => n + c.subjects.length, 0);

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Exam Corners — CrazyLearners',
    numberOfItems: exams.length,
    itemListElement: exams.map((e, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: `${e.name} — ${e.tagline}`,
      url: `https://crazylearners.in/exams/${e.slug}`,
    })),
  };

  return (
    <div className="page-container pt-5 pb-8 md:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />

      <header className="space-y-3 pb-5 md:pb-8 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--text-3)' }}>
          Exam Corners
        </p>
        <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl lg:text-5xl" style={{ color: 'var(--text-1)' }}>
          Every exam. One calm study desk.
        </h1>
        <p className="text-base leading-relaxed max-w-3xl" style={{ color: 'var(--text-2)' }}>
          Official pattern, marking scheme and syllabus for JEE Main, JEE Advanced, NEET UG, CUET UG,
          CBSE boards, Olympiads and state entrances — each corner wired straight into free notes,
          14,973 PYQs, flashcards, important questions and CBT mocks on CrazyLearners.
          Patterns summarise the official bulletins; always confirm on the linked source.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 mt-8">
        {exams.map((exam) => (
          <Link
            key={exam.slug}
            href={`/exams/${exam.slug}`}
            className="surface-card-interactive p-6 flex flex-col justify-between gap-5"
          >
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: 'var(--surface-inset)', color: 'var(--text-1)' }}>
                  <GraduationCap className="w-4.5 h-4.5" />
                </span>
                <span className="badge badge-neutral">{exam.conductingBody}</span>
              </div>
              <h2 className="font-display text-2xl" style={{ color: 'var(--text-1)' }}>{exam.name}</h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>{exam.tagline}</p>
              <p className="text-xs font-mono-tabular" style={{ color: 'var(--text-4)' }}>
                {exam.mode} · {exam.duration}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: 'var(--brand)' }}>
              Open {exam.shortName} corner <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        ))}

        {/* CBSE sample papers feature card */}
        <Link
          href="/exams/cbse-boards"
          className="surface-card-interactive p-6 flex flex-col justify-between gap-5"
          style={{ backgroundColor: 'var(--brand-soft)' }}
        >
          <div className="space-y-2.5">
            <span className="badge badge-terracotta">Official · 2025-26</span>
            <h2 className="font-display text-2xl" style={{ color: 'var(--text-1)' }}>
              CBSE Sample Papers + Marking Schemes
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
              {paperCount} subject papers for Class X &amp; XII, straight from cbseacademic.nic.in —
              solve timed, then self-mark with the board&apos;s own scheme.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: 'var(--brand)' }}>
            Browse sample papers <ArrowRight className="w-4 h-4" />
          </span>
        </Link>
      </div>

      <section className="mt-10 surface-inset p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-1)' }}>Not sure which exam fits you?</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-3)' }}>
            Compare streams and careers first, then come back and pick your corner.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link href="/blog/stream-selection-guide" className="btn btn-secondary text-xs px-4 py-2.5 inline-flex items-center gap-1.5">
            Stream selection guide <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <Link href="/dashboard" className="btn btn-primary text-xs px-4 py-2.5">
            Open Study Desk
          </Link>
        </div>
      </section>
    </div>
  );
}
