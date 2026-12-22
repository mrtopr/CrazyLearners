import type { Metadata } from 'next';
import Link from 'next/link';
import {
  BookOpen,
  ArrowRight,
  Sigma,
  Zap,
  ShieldCheck,
  GraduationCap,
  Atom,
  FlaskConical,
  Calculator,
  Dna,
  Microscope,
} from 'lucide-react';
import {
  NOTES_TRACKS,
  NOTES_SUBJECT_LABELS,
  getManifestChaptersForTrackSubject,
  getNotesCoverageStats,
  SubjectSlug,
} from '@/lib/chapter-notes';

export const metadata: Metadata = {
  title: 'Complete Chapter-Wise Notes, Formulas & Rapid Revision (Class 9–12, JEE & NEET)',
  description:
    'Read complete chapter-wise Detailed Text Notes, KaTeX Formula Sheets, Solved Examples, and 5-Minute Rapid Revision Guides for Class 9, 10, 11, 12, JEE Main, JEE Advanced, and NEET UG.',
  keywords: [
    'Class 9 Science Notes',
    'Class 10 Maths Formulas',
    'Class 11 Physics Notes JEE',
    'Class 12 Chemistry Rapid Revision',
    'NEET Biology NCERT Text Notes',
  ],
  alternates: { canonical: 'https://crazylearners.in/notes' },
  openGraph: {
    type: 'website',
    url: 'https://crazylearners.in/notes',
    siteName: 'CrazyLearners',
    locale: 'en_IN',
    title: 'Chapter-Wise Readable Notes, Formulas & Rapid Revision | CrazyLearners',
    description:
      'Structured readable text study notes, formulas, solved examples, and 5-min revision sheets for Class 9–12, JEE, and NEET.',
  },
};

function SubjectMiniIcon({ slug }: { slug: SubjectSlug }) {
  switch (slug) {
    case 'physics':
      return <Atom className="w-3.5 h-3.5" />;
    case 'chemistry':
      return <FlaskConical className="w-3.5 h-3.5" />;
    case 'mathematics':
      return <Calculator className="w-3.5 h-3.5" />;
    case 'biology':
      return <Dna className="w-3.5 h-3.5" />;
    default:
      return <Microscope className="w-3.5 h-3.5" />;
  }
}

export default function NotesHubPage() {
  const { totalManifest, readyCount } = getNotesCoverageStats();

  return (
    <div className="page-container paper-bg pt-5 pb-8 md:py-12 space-y-6 md:space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-5 md:pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--brand)' }}>
            <BookOpen className="w-4 h-4" />
            100% Native Readable Text Study Hub
          </div>
          <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl lg:text-5xl" style={{ color: 'var(--text-1)' }}>
            Chapter-Wise Detailed Notes, Formulas &amp; Rapid Revision
          </h1>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-3)' }}>
            Read clean, structured NCERT-aligned chapter guides right on your screen—complete with KaTeX formula sheets, worked examples, and 5-minute revision cards across Class 9, 10, 11, 12, JEE, and NEET.
          </p>
        </div>

        <div className="surface-inset px-4 py-3 flex items-center gap-3 shrink-0">
          <ShieldCheck className="w-5 h-5" style={{ color: 'var(--sage)' }} />
          <div>
            <p className="font-mono-tabular text-sm font-bold" style={{ color: 'var(--text-1)' }}>
              {readyCount} / {totalManifest} Chapters Published
            </p>
            <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>
              Text Notes · Formulas · 5-Min Revision
            </p>
          </div>
        </div>
      </div>

      {/* 3 Pillars Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="surface-card p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--text-1)' }}>
            <BookOpen className="w-4 h-4" style={{ color: 'var(--brand)' }} />
            Complete Detailed Text Notes
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
            Step-by-step NCERT derivations, mechanisms, solved problems, and conceptual tables readable cleanly without external PDF lag.
          </p>
        </div>
        <div className="surface-card p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--text-1)' }}>
            <Sigma className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            KaTeX Formula Sheets &amp; Traps
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
            Every chapter pairs equations with SI units, physical constants, validity bounds, and frequent NTA exam pitfalls.
          </p>
        </div>
        <div className="surface-card p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--text-1)' }}>
            <Zap className="w-4 h-4" style={{ color: 'var(--sage)' }} />
            5-Minute Rapid Revision
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
            High-yield revision bullets, memory mnemonics, NCERT key-line highlights, and FAQ cards per chapter.
          </p>
        </div>
      </div>

      {/* Class & Exam Track Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {NOTES_TRACKS.map((track) => {
          const isExam = track.slug === 'jee' || track.slug === 'neet';
          return (
            <section key={track.slug} className="surface-card p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className={`badge ${isExam ? 'badge-terracotta' : 'badge-cobalt'}`}>
                      <GraduationCap className="w-3 h-3" />
                      {track.shortTitle}
                    </span>
                    <h2 className="font-display text-2xl tracking-tight pt-1" style={{ color: 'var(--text-1)' }}>
                      {track.title}
                    </h2>
                  </div>
                  <Link
                    href={`/notes/${track.slug}`}
                    className="btn btn-secondary text-xs py-1.5 px-3 shrink-0"
                  >
                    Explore
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
                  {track.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {track.subjects.map((subSlug) => {
                    const chapters = getManifestChaptersForTrackSubject(track.slug, subSlug);
                    return (
                      <Link
                        key={subSlug}
                        href={`/notes/${track.slug}/${subSlug}`}
                        className="surface-inset px-3.5 py-2.5 flex items-center justify-between gap-2 hover:border-[var(--brand)] transition-colors"
                      >
                        <span className="inline-flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--text-1)' }}>
                          <span style={{ color: 'var(--brand)' }}>
                            <SubjectMiniIcon slug={subSlug} />
                          </span>
                          {NOTES_SUBJECT_LABELS[subSlug]}
                        </span>
                        <span className="text-[11px] font-mono-tabular font-semibold" style={{ color: 'var(--text-3)' }}>
                          {chapters.length} Chs →
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
