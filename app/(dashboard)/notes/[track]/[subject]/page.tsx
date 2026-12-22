import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, Sigma, Zap, CheckCircle2, Clock } from 'lucide-react';
import {
  getTrackConfig,
  getStaticTrackSubjectParams,
  getManifestChaptersForTrackSubject,
  getReadyNotesMapForTrackSubject,
  NOTES_SUBJECT_LABELS,
  SubjectSlug,
} from '@/lib/chapter-notes';

export function generateStaticParams() {
  return getStaticTrackSubjectParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string; subject: string }>;
}): Promise<Metadata> {
  const { track, subject } = await params;
  const cfg = getTrackConfig(track);
  const subLabel = NOTES_SUBJECT_LABELS[subject as SubjectSlug];
  if (!cfg || !subLabel) return { title: 'Subject Not Found' };

  const canonical = `https://crazylearners.in/notes/${cfg.slug}/${subject}`;
  return {
    title: `${cfg.shortTitle} ${subLabel} Chapter-Wise Notes, Formulas & Rapid Revision`,
    description: `Read every ${cfg.shortTitle} ${subLabel} NCERT chapter online: detailed text notes, KaTeX formula sheets, solved examples, and rapid revision summaries.`,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      url: canonical,
      siteName: 'CrazyLearners',
      title: `${cfg.shortTitle} ${subLabel} Notes | CrazyLearners`,
      description: `All chapters of ${cfg.shortTitle} ${subLabel} in clean readable web text format.`,
    },
  };
}

export default async function SubjectNotesDirectoryPage({
  params,
}: {
  params: Promise<{ track: string; subject: string }>;
}) {
  const { track, subject } = await params;
  const cfg = getTrackConfig(track);
  const subLabel = NOTES_SUBJECT_LABELS[subject as SubjectSlug];
  if (!cfg || !subLabel) notFound();

  const chapters = getManifestChaptersForTrackSubject(cfg.slug, subject);
  if (chapters.length === 0) notFound();

  const readyMap = getReadyNotesMapForTrackSubject(cfg.slug, subject);
  const readyCount = chapters.filter((c) => readyMap.has(c.slug)).length;

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://crazylearners.in' },
      { '@type': 'ListItem', position: 2, name: 'Notes Hub', item: 'https://crazylearners.in/notes' },
      { '@type': 'ListItem', position: 3, name: cfg.shortTitle, item: `https://crazylearners.in/notes/${cfg.slug}` },
      { '@type': 'ListItem', position: 4, name: subLabel, item: `https://crazylearners.in/notes/${cfg.slug}/${subject}` },
    ],
  };

  return (
    <div className="page-container paper-bg pt-5 pb-8 md:py-10 space-y-5 md:space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-3)' }}>
        <Link href={`/notes/${cfg.slug}`} className="inline-flex items-center gap-1.5 font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
          <ArrowLeft className="w-3.5 h-3.5" />
          {cfg.shortTitle}
        </Link>
        <span>/</span>
        <span>{subLabel}</span>
      </nav>

      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 md:pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--text-1)' }}>
            {cfg.shortTitle} {subLabel} — Complete Chapter Directory
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-3)' }}>
            Select any chapter to read complete Detailed Text Notes, Important Formulas &amp; Traps, Solved Examples, and Rapid Revision Sheets directly in your browser.
          </p>
        </div>

        <span className="badge badge-sage font-mono-tabular shrink-0">
          {readyCount} / {chapters.length} Chapters Ready
        </span>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {chapters.map((ch) => {
          const note = readyMap.get(ch.slug);
          return (
            <Link
              key={ch.id}
              href={`/notes/${cfg.slug}/${subject}/${ch.slug}`}
              className="surface-card-interactive p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="badge badge-neutral font-mono-tabular">
                      Class {ch.classGrade} · Ch {ch.chapterNumber}
                    </span>
                    <span className={`badge ${ch.weightage === 'High' ? 'badge-terracotta' : ch.weightage === 'Medium' ? 'badge-cobalt' : 'badge-neutral'}`}>
                      {ch.weightage} Yield
                    </span>
                  </div>
                  {note ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold" style={{ color: 'var(--sage)' }}>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Published
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold" style={{ color: 'var(--text-4)' }}>
                      <Clock className="w-3.5 h-3.5" /> Queued
                    </span>
                  )}
                </div>

                <h2 className="text-base sm:text-lg font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                  {ch.title}
                </h2>

                {note && (
                  <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--text-3)' }}>
                    {note.excerpt}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t text-[11px]" style={{ borderColor: 'var(--border-1)' }}>
                <div className="flex flex-wrap items-center gap-3 font-semibold" style={{ color: 'var(--text-2)' }}>
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="w-3 h-3" style={{ color: 'var(--brand)' }} /> Notes
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Sigma className="w-3 h-3" style={{ color: 'var(--accent)' }} /> {note ? note.formulas.length : '—'} Formulas
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Zap className="w-3 h-3" style={{ color: 'var(--sage)' }} /> 5-Min Rev
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 font-bold" style={{ color: 'var(--brand)' }}>
                  Read <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
