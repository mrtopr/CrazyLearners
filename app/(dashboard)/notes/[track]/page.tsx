import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock } from 'lucide-react';
import {
  getTrackConfig,
  getStaticTrackParams,
  getManifestChaptersForTrackSubject,
  getReadyNotesMapForTrackSubject,
  NOTES_SUBJECT_LABELS,
} from '@/lib/chapter-notes';

export function generateStaticParams() {
  return getStaticTrackParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string }>;
}): Promise<Metadata> {
  const { track } = await params;
  const cfg = getTrackConfig(track);
  if (!cfg) return { title: 'Track Not Found' };

  const canonical = `https://crazy-learners.pages.dev/notes/${cfg.slug}`;
  return {
    title: `${cfg.title} Chapter-Wise Notes, Formulas & Rapid Revision`,
    description: cfg.description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      url: canonical,
      siteName: 'CrazyLearners',
      title: `${cfg.title} Study Notes | CrazyLearners`,
      description: cfg.description,
    },
  };
}

export default async function TrackNotesPage({
  params,
}: {
  params: Promise<{ track: string }>;
}) {
  const { track } = await params;
  const cfg = getTrackConfig(track);
  if (!cfg) notFound();

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://crazy-learners.pages.dev' },
      { '@type': 'ListItem', position: 2, name: 'Notes Hub', item: 'https://crazy-learners.pages.dev/notes' },
      { '@type': 'ListItem', position: 3, name: cfg.title, item: `https://crazy-learners.pages.dev/notes/${cfg.slug}` },
    ],
  };

  return (
    <div className="page-container paper-bg pt-5 pb-8 md:py-10 space-y-5 md:space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-3)' }}>
        <Link href="/notes" className="inline-flex items-center gap-1.5 font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
          <ArrowLeft className="w-3.5 h-3.5" />
          All Tracks
        </Link>
        <span>/</span>
        <span>{cfg.shortTitle}</span>
      </nav>

      <header className="pb-5 md:pb-6 border-b space-y-2 max-w-3xl" style={{ borderColor: 'var(--border-1)' }}>
        <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--text-1)' }}>
          {cfg.title} — Complete Study Notes
        </h1>
        <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-3)' }}>
          {cfg.description}
        </p>
      </header>

      <div className="space-y-8">
        {cfg.subjects.map((subSlug) => {
          const chapters = getManifestChaptersForTrackSubject(cfg.slug, subSlug);
          const readyMap = getReadyNotesMapForTrackSubject(cfg.slug, subSlug);
          const readyInSubject = chapters.filter((c) => readyMap.has(c.slug)).length;

          return (
            <section key={subSlug} className="surface-card p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--border-1)' }}>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: 'var(--text-1)' }}>
                    {NOTES_SUBJECT_LABELS[subSlug]}
                  </h2>
                  <p className="text-xs font-mono-tabular mt-0.5" style={{ color: 'var(--text-3)' }}>
                    {readyInSubject} / {chapters.length} chapters with full text notes, formulas &amp; rapid revision
                  </p>
                </div>
                <Link
                  href={`/notes/${cfg.slug}/${subSlug}`}
                  className="btn btn-primary text-xs py-2 px-4 shrink-0"
                >
                  Open {NOTES_SUBJECT_LABELS[subSlug]} Index
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {chapters.map((ch) => {
                  const isReady = readyMap.has(ch.slug);
                  return (
                    <Link
                      key={ch.id}
                      href={`/notes/${cfg.slug}/${subSlug}/${ch.slug}`}
                      className="surface-inset px-4 py-3 flex items-center justify-between gap-3 hover:border-[var(--brand)] transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[11px] font-mono-tabular font-bold block" style={{ color: 'var(--text-3)' }}>
                          Cl {ch.classGrade} · Ch {ch.chapterNumber}
                        </span>
                        <p className="text-xs sm:text-sm font-bold truncate" style={{ color: 'var(--text-1)' }}>
                          {ch.title}
                        </p>
                      </div>
                      {isReady ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--sage)' }} />
                      ) : (
                        <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--text-4)' }} />
                      )}
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
