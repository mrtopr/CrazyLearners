import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  ShieldCheck,
  MonitorCheck,
  BookOpenCheck,
} from 'lucide-react';
import {
  getTrackConfig,
  getChapterNote,
  getStaticChapterParams,
  getManifestChaptersForTrackSubject,
  getCanonicalChapterPath,
  NOTES_SUBJECT_LABELS,
  SubjectSlug,
} from '@/lib/chapter-notes';
import ChapterReaderClient from './ChapterReaderClient';
import { MathText } from '@/app/components/MathText';

export function generateStaticParams() {
  return getStaticChapterParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string; subject: string; chapterSlug: string }>;
}): Promise<Metadata> {
  const { track, subject, chapterSlug } = await params;
  const cfg = getTrackConfig(track);
  const subLabel = NOTES_SUBJECT_LABELS[subject as SubjectSlug];
  const res = getChapterNote(track, subject, chapterSlug);

  if (!cfg || !subLabel || !res) return { title: 'Chapter Not Found' };
  const { meta, note } = res;

  const canonicalUrl = `https://crazy-learners.pages.dev${getCanonicalChapterPath(meta)}`;
  const title = `${meta.title} Class ${meta.classGrade} ${subLabel} Notes, Formulas & Rapid Revision | CrazyLearners`;
  const description =
    note?.excerpt ||
    `Read complete readable Class ${meta.classGrade} ${subLabel} notes, KaTeX formula sheet, solved examples, and 5-minute rapid revision for ${meta.title}.`;

  return {
    title,
    description,
    keywords: [
      `${meta.title} notes`,
      `Class ${meta.classGrade} ${subLabel} Chapter ${meta.chapterNumber}`,
      `${meta.title} formulas`,
      `${meta.title} rapid revision`,
      ...meta.examTags,
    ],
    authors: [{ name: 'Sachin Kumar', url: 'https://crazy-learners.pages.dev' }],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'article',
      url: `https://crazy-learners.pages.dev/notes/${cfg.slug}/${subject}/${meta.slug}`,
      siteName: 'CrazyLearners',
      locale: 'en_IN',
      title,
      description,
      section: `${cfg.shortTitle} ${subLabel}`,
      tags: meta.examTags,
      authors: ['Sachin Kumar'],
      images: [{ url: '/logo.png', width: 512, height: 512, alt: meta.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/logo.png'],
    },
  };
}

function collectStrings(value: unknown, out: string[]): void {
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
  } else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (key !== 'svg' && key !== 'type' && key !== 'kind') collectStrings(item, out);
    }
  }
}

function estimateWordCount(note: NonNullable<ReturnType<typeof getChapterNote>>['note']): number {
  if (!note) return 0;
  const chunks: string[] = [
    note.title,
    note.excerpt,
    note.keyTakeaway,
    ...(note.quickSummary ?? []),
    ...(note.rapidRevision ?? []),
    ...(note.ncertHighlights ?? []),
    ...(note.mnemonics ?? []),
    ...(note.checklist ?? []),
    ...(note.faqs ?? []).flatMap((q) => [q.question, q.answer]),
  ];
  collectStrings(
    [
      note.overview,
      note.sections,
      note.conceptNotes,
      note.subjectComponents,
      note.formulaSheet,
      note.formulas,
      note.solvedExamples,
      note.flashcards,
    ],
    chunks,
  );
  return chunks.join(' ').trim().split(/\s+/).length;
}

export default async function ChapterNotesPage({
  params,
}: {
  params: Promise<{ track: string; subject: string; chapterSlug: string }>;
}) {
  const { track, subject, chapterSlug } = await params;
  const cfg = getTrackConfig(track);
  const subLabel = NOTES_SUBJECT_LABELS[subject as SubjectSlug];
  const res = getChapterNote(track, subject, chapterSlug);

  if (!cfg || !subLabel || !res) notFound();
  const { meta, note } = res;

  const allSubjectChapters = getManifestChaptersForTrackSubject(track, subject);
  const currentIdx = allSubjectChapters.findIndex((c) => c.slug === meta.slug);
  const prevChapter = currentIdx > 0 ? allSubjectChapters[currentIdx - 1] : null;
  const nextChapter = currentIdx < allSubjectChapters.length - 1 ? allSubjectChapters[currentIdx + 1] : null;

  const currentPath = `/notes/${cfg.slug}/${subject}/${meta.slug}`;
  const canonicalUrl = `https://crazy-learners.pages.dev${getCanonicalChapterPath(meta)}`;
  const wordCount = estimateWordCount(note);

  const learningResourceJsonLd = {
    '@context': 'https://schema.org',
    '@type': ['LearningResource', 'Article'],
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
    headline: `${meta.title} — Class ${meta.classGrade} ${subLabel} Detailed Notes, Formulas & Rapid Revision`,
    name: meta.title,
    description: note?.excerpt || `Detailed text notes and formulas for ${meta.title}.`,
    educationalLevel: `Class ${meta.classGrade} / ${meta.examTags.join(', ')}`,
    learningResourceType: 'Study Notes & Formula Sheet',
    teaches: meta.title,
    inLanguage: 'en-IN',
    ...(wordCount > 0 ? { wordCount } : {}),
    datePublished: note?.updatedAt || '2026-12-06',
    dateModified: note?.updatedAt || '2026-12-06',
    author: { '@type': 'Person', name: 'Sachin Kumar', url: 'https://crazy-learners.pages.dev' },
    publisher: {
      '@type': 'Organization',
      name: 'CrazyLearners',
      url: 'https://crazy-learners.pages.dev',
      logo: { '@type': 'ImageObject', url: 'https://crazy-learners.pages.dev/logo.png' },
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://crazy-learners.pages.dev' },
      { '@type': 'ListItem', position: 2, name: 'Notes Hub', item: 'https://crazy-learners.pages.dev/notes' },
      { '@type': 'ListItem', position: 3, name: cfg.shortTitle, item: `https://crazy-learners.pages.dev/notes/${cfg.slug}` },
      { '@type': 'ListItem', position: 4, name: subLabel, item: `https://crazy-learners.pages.dev/notes/${cfg.slug}/${subject}` },
      { '@type': 'ListItem', position: 5, name: meta.title, item: `https://crazy-learners.pages.dev${currentPath}` },
    ],
  };

  const faqJsonLd =
    note && (note.faqs?.length ?? 0) > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: (note.faqs ?? []).map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        }
      : null;

  return (
    <div className="page-container paper-bg pt-5 pb-8 md:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(learningResourceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {faqJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      )}

      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs" aria-label="Breadcrumb" style={{ color: 'var(--text-3)' }}>
        <Link href={`/notes/${cfg.slug}/${subject}`} className="inline-flex items-center gap-1.5 font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
          <ArrowLeft className="w-3.5 h-3.5" />
          {cfg.shortTitle} {subLabel}
        </Link>
        <span>/</span>
        <span>Chapter {meta.chapterNumber}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <main className="lg:col-span-8 space-y-6">
          <header className="chapter-header space-y-3.5 pb-5 md:pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge badge-cobalt font-mono-tabular">
                Class {meta.classGrade} · Ch {meta.chapterNumber}
              </span>
              <span className={`badge ${meta.weightage === 'High' ? 'badge-terracotta' : 'badge-neutral'}`}>
                {meta.weightage} Exam Weightage
              </span>
              <span className="badge badge-sage">
                <ShieldCheck className="w-3 h-3" />
                NCERT &amp; Exam Aligned
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.12] tracking-tight" style={{ color: 'var(--text-1)' }}>
              {meta.title} — Detailed Notes, Formulas &amp; Rapid Revision
            </h1>

            {note && (
              <>
                <p className="text-base leading-relaxed" style={{ color: 'var(--text-2)' }}>
                  <MathText text={note.excerpt} />
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono-tabular pt-1" style={{ color: 'var(--text-3)' }}>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {note.readTime} read · ~{wordCount} words
                  </span>
                  <span>Exams: {meta.examTags.join(' · ')}</span>
                </div>
              </>
            )}
          </header>

          {note ? (
            <>
              <div
                className="relative rounded-lg p-5 pt-6 space-y-1.5 shadow-sm no-print"
                role="note"
                aria-label="Chapter Key Takeaway"
                style={{
                  backgroundColor: 'var(--amber-soft)',
                  border: '1px solid var(--border-1)',
                  transform: 'rotate(-0.6deg)',
                  color: 'var(--text-1)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-3 left-8 h-6 w-24 -rotate-2 rounded-sm bg-amber-200/70 shadow-sm dark:bg-amber-500/25"
                />
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--amber)' }}>
                  Quick Summary · Key Takeaway
                </p>
                <p className="text-sm sm:text-base font-medium leading-relaxed">
                  <MathText text={note.keyTakeaway} />
                </p>
              </div>

              <ChapterReaderClient note={note} currentHref={currentPath} />
            </>
          ) : (
            <div className="surface-card p-8 space-y-4">
              <h2 className="text-xl font-bold" style={{ color: 'var(--text-1)' }}>
                Chapter {meta.chapterNumber}: {meta.title}
              </h2>
              {meta.additionalPdfs.length > 0 && (
                <div className="pt-2 flex flex-wrap gap-2">
                  {meta.additionalPdfs.map((pdf) => (
                    <Link key={pdf.label} href={pdf.readerHref} className="btn btn-primary text-xs py-2 px-4">
                      {pdf.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Prev / Next Chapter Nav */}
          <nav className="pt-8 border-t grid grid-cols-1 sm:grid-cols-2 gap-4" style={{ borderColor: 'var(--border-1)' }}>
            {prevChapter ? (
              <Link
                href={`/notes/${cfg.slug}/${subject}/${prevChapter.slug}`}
                className="surface-card p-4 hover:border-[var(--brand)] transition-colors"
              >
                <span className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-3)' }}>
                  ← Previous Chapter (Ch {prevChapter.chapterNumber})
                </span>
                <span className="text-sm font-bold line-clamp-2" style={{ color: 'var(--text-1)' }}>
                  {prevChapter.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {nextChapter && (
              <Link
                href={`/notes/${cfg.slug}/${subject}/${nextChapter.slug}`}
                className="surface-card p-4 text-right hover:border-[var(--brand)] transition-colors"
              >
                <span className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-3)' }}>
                  Next Chapter (Ch {nextChapter.chapterNumber}) →
                </span>
                <span className="text-sm font-bold line-clamp-2" style={{ color: 'var(--text-1)' }}>
                  {nextChapter.title}
                </span>
              </Link>
            )}
          </nav>
        </main>

        {/* Right Sticky Outline Rail */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          {note && (
            <div className="surface-card p-5 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                Chapter Sections
              </h2>
              {(() => {
                const outline =
                  note.conceptNotes?.map((section) => section.heading) ??
                  note.sections?.map((section) => section.heading) ??
                  [];
                const formulaCount = note.formulaSheet?.length ?? note.formulas?.length ?? 0;
                const quickRevisionCount =
                  (note.rapidRevision?.length ?? 0) +
                  (note.ncertHighlights?.length ?? 0) +
                  (note.mnemonics?.length ?? 0);
                return (
                  <ul className="space-y-2 text-sm">
                    {outline.map((heading, i) => (
                      <li key={i}>
                        <a href={`#section-${i}`} className="block font-medium hover:underline" style={{ color: 'var(--text-2)' }}>
                          <MathText text={heading} />
                        </a>
                      </li>
                    ))}
                    {outline.length > 0 && (
                      <li>
                        <a href="#detailed-notes" className="block font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
                          → Full Concept Notes
                        </a>
                      </li>
                    )}
                    {formulaCount > 0 && (
                      <li>
                        <a href="#formula-sheet" className="block font-semibold hover:underline" style={{ color: 'var(--accent)' }}>
                          → Formulas, Rules &amp; Definitions ({formulaCount})
                        </a>
                      </li>
                    )}
                    {(note.importantQuestions?.length ?? 0) > 0 && (
                      <li>
                        <a href="#important-questions" className="block font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
                          → Important Questions ({note.importantQuestions?.length})
                        </a>
                      </li>
                    )}
                    {(note.mcqs?.length ?? 0) > 0 && (
                      <li>
                        <a href="#mcq-practice" className="block font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
                          → MCQ Practice ({note.mcqs?.length})
                        </a>
                      </li>
                    )}
                    {quickRevisionCount > 0 && (
                      <li>
                        <a href="#rapid-revision" className="block font-semibold hover:underline" style={{ color: 'var(--sage)' }}>
                          → Rapid Revision ({quickRevisionCount} points)
                        </a>
                      </li>
                    )}
                    {note.checklist && note.checklist.length > 0 && (
                      <li>
                        <a href="#chapter-checklist" className="block font-semibold hover:underline" style={{ color: 'var(--sage)' }}>
                          → Chapter Checklist
                        </a>
                      </li>
                    )}
                  </ul>
                );
              })()}
            </div>
          )}

          <div className="surface-inset p-5 space-y-3">
            <h2 className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
              Test Yourself Now
            </h2>
            <div className="flex flex-col gap-2">
              <Link href="/cbt" className="btn btn-primary text-xs py-2 justify-between">
                <span className="inline-flex items-center gap-2"><MonitorCheck className="w-3.5 h-3.5" /> Practice in CBT</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href={`/notes/${cfg.slug}/${subject}`} className="btn btn-secondary text-xs py-2 justify-between">
                <span className="inline-flex items-center gap-2"><BookOpenCheck className="w-3.5 h-3.5" /> All {subLabel} Chapters</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
