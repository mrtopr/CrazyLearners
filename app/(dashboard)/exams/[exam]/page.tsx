import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ExternalLink, FileText, Search } from 'lucide-react';
import { getAllExamCorners, getBoardPaperLinks, getCbseSamplePapers, getExamCorner } from '@/lib/exams';

export function generateStaticParams() {
  return getAllExamCorners().map((e) => ({ exam: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ exam: string }>;
}): Promise<Metadata> {
  const { exam } = await params;
  const corner = getExamCorner(exam);
  if (!corner) return { title: 'Exam Corner Not Found' };

  const title = `${corner.name} 2026: Pattern, Marking Scheme, Syllabus & Free PYQs | CrazyLearners`;
  const description = `${corner.name} (${corner.tagline}) — official pattern and marking scheme, most-searched preparation topics, and free notes, PYQs, flashcards and CBT mocks. Conducted by ${corner.conductingBody}.`;
  const canonicalUrl = `https://crazylearners.in/exams/${corner.slug}`;

  return {
    title,
    description,
    keywords: [
      `${corner.name} pattern 2026`,
      `${corner.name} marking scheme`,
      `${corner.name} syllabus`,
      ...corner.searchTopics,
    ],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      siteName: 'CrazyLearners',
      locale: 'en_IN',
      title,
      description,
      section: 'Exam Corners',
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function ExamCornerPage({
  params,
}: {
  params: Promise<{ exam: string }>;
}) {
  const { exam } = await params;
  const corner = getExamCorner(exam);
  if (!corner) notFound();

  const papers = getCbseSamplePapers();
  const showPapers = corner.slug === 'cbse-boards';
  const boardLinks = getBoardPaperLinks();
  const boardLinkGroups: { heading: string; links: { label: string; url: string }[] }[] =
    corner.slug === 'cbse-boards'
      ? [{ heading: 'CBSE previous years — official papers', links: boardLinks.cbsePrevious }]
      : corner.slug === 'icse-isc'
        ? [{ heading: 'ICSE / ISC official papers & specimens', links: boardLinks.icse }]
        : corner.slug === 'state-boards'
          ? Array.from(new Map(boardLinks.stateBoards.map((l) => [l.board || 'State Board', l])).entries()).map(
              ([board]) => ({
                heading: board,
                links: boardLinks.stateBoards.filter((l) => (l.board || 'State Board') === board),
              }),
            )
          : [];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: corner.pattern.map((row) => ({
      '@type': 'Question',
      name: `${corner.name} — ${row.label}?`,
      acceptedAnswer: { '@type': 'Answer', text: row.value },
    })),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://crazylearners.in' },
      { '@type': 'ListItem', position: 2, name: 'Exam Corners', item: 'https://crazylearners.in/exams' },
      { '@type': 'ListItem', position: 3, name: corner.name, item: `https://crazylearners.in/exams/${corner.slug}` },
    ],
  };

  return (
    <div className="page-container pt-5 pb-8 md:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <nav className="mb-6 flex items-center gap-2 text-xs" aria-label="Breadcrumb" style={{ color: 'var(--text-3)' }}>
        <Link href="/exams" className="inline-flex items-center gap-1.5 font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
          <ArrowLeft className="w-3.5 h-3.5" /> Exam Corners
        </Link>
        <span>/</span>
        <span>{corner.shortName}</span>
      </nav>

      <header className="space-y-3 pb-5 md:pb-8 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge badge-terracotta">{corner.name}</span>
          <span className="badge badge-neutral">{corner.conductingBody}</span>
          <span className="badge badge-sage">Verified pattern · Dec 2026</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.12] tracking-tight" style={{ color: 'var(--text-1)' }}>
          {corner.name} — pattern, marking scheme &amp; free preparation
        </h1>
        <p className="text-base leading-relaxed max-w-3xl" style={{ color: 'var(--text-2)' }}>
          {corner.tagline}. {corner.mode} · {corner.duration}. Everything below is summarised from the
          official bulletin — open the source before applying, and use CrazyLearners&apos; free notes,
          PYQs, flashcards and CBT mocks to prepare.
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <a href={corner.officialUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary text-xs px-4 py-2.5 inline-flex items-center gap-1.5">
            Official site — {corner.officialLabel} <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <Link href="/dashboard" className="btn btn-secondary text-xs px-4 py-2.5">
            Open Study Desk
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8 items-start">
        <main className="lg:col-span-8 space-y-8">
          {/* Pattern table */}
          <section className="surface-card overflow-hidden">
            <h2 className="text-sm font-bold uppercase tracking-wider px-5 py-4 border-b" style={{ borderColor: 'var(--border-1)', color: 'var(--text-1)' }}>
              {corner.name} pattern &amp; marking scheme
            </h2>
            <table className="w-full text-sm">
              <tbody>
                {corner.pattern.map((row) => (
                  <tr key={row.label} className="border-b last:border-0" style={{ borderColor: 'var(--border-1)' }}>
                    <th scope="row" className="text-left font-semibold px-5 py-3.5 w-2/5 align-top" style={{ color: 'var(--text-1)' }}>
                      {row.label}
                    </th>
                    <td className="px-5 py-3.5 leading-relaxed" style={{ color: 'var(--text-2)' }}>
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* CBSE official Question Bank + latest SQP cycle */}
          {showPapers && (
            <section className="surface-card p-5 sm:p-6 space-y-3">
              <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>
                Official CBSE Question Bank &amp; latest sample papers
              </h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
                Topic-wise official question banks and the newest (2026-27) sample papers live on
                cbseacademic.nic.in — the board&apos;s own practice sets, marked with official schemes.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a href="https://cbseacademic.nic.in/qbclass10.html" target="_blank" rel="noopener noreferrer" className="btn btn-primary text-xs py-2 px-3.5 inline-flex items-center gap-1.5">
                  Class X Question Bank <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a href="https://cbseacademic.nic.in/qbclass12.html" target="_blank" rel="noopener noreferrer" className="btn btn-primary text-xs py-2 px-3.5 inline-flex items-center gap-1.5">
                  Class XII Question Bank <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a href="https://cbseacademic.nic.in/SQP_CLASSX_2026-27.html" target="_blank" rel="noopener noreferrer" className="btn btn-secondary text-xs py-2 px-3.5 inline-flex items-center gap-1.5">
                  SQP 2026-27 · Class X <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a href="https://cbseacademic.nic.in/SQP_CLASSXII_2026-27.html" target="_blank" rel="noopener noreferrer" className="btn btn-secondary text-xs py-2 px-3.5 inline-flex items-center gap-1.5">
                  SQP 2026-27 · Class XII <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </section>
          )}

          {/* CBSE official sample papers */}
          {showPapers && (
            <section className="space-y-6">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
                  <FileText className="w-5 h-5" style={{ color: 'var(--brand)' }} />
                  Official Sample Papers + Marking Schemes (2025-26)
                </h2>
                <p className="text-xs mt-1" style={{ color: 'var(--text-3)' }}>{papers.note}</p>
              </div>
              {papers.classes.map((cls) => (
                <div key={cls.classLabel} className="surface-card overflow-hidden">
                  <h3 className="text-sm font-bold px-5 py-3.5 border-b" style={{ borderColor: 'var(--border-1)', color: 'var(--text-1)' }}>
                    {cls.classLabel} — {cls.subjects.length} subjects (solve timed, self-mark with MS)
                  </h3>
                  <div className="divide-y" style={{ borderColor: 'var(--border-1)' }}>
                    {cls.subjects.map((s) => (
                      <div key={s.name} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                        <span className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>{s.name}</span>
                        <span className="flex gap-2">
                          <a href={s.sqpUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary text-[11px] px-3 py-1.5 inline-flex items-center gap-1">
                            Sample Paper <ExternalLink className="w-3 h-3" />
                          </a>
                          <a href={s.msUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary text-[11px] px-3 py-1.5 inline-flex items-center gap-1">
                            Marking Scheme <ExternalLink className="w-3 h-3" />
                          </a>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Official board previous/model papers (verified links) */}
          {boardLinkGroups.length > 0 && (
            <section className="surface-card p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
                  <FileText className="w-4 h-4" style={{ color: 'var(--brand)' }} />
                  Official board papers &amp; model papers
                </h2>
                <p className="text-xs mt-1" style={{ color: 'var(--text-3)' }}>
                  {boardLinks.note}
                </p>
              </div>
              {boardLinkGroups.map((group) => (
                <div key={group.heading} className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                    {group.heading}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {group.links.map((link) => (
                      <a
                        key={link.url + link.label}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary text-[11px] py-1.5 px-3 inline-flex items-center gap-1.5"
                      >
                        {link.label} <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Most-searched topics */}
          <section className="surface-inset p-6 space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
              <Search className="w-4 h-4" style={{ color: 'var(--brand)' }} />
              Most-searched {corner.shortName} topics right now
            </h2>
            <div className="flex flex-wrap gap-2">
              {corner.searchTopics.map((t) => (
                <Link key={t} href="/blog" className="badge badge-neutral hover:border-[var(--text-3)] transition-colors">
                  {t}
                </Link>
              ))}
            </div>
            <p className="text-xs" style={{ color: 'var(--text-3)' }}>
              Tap any topic to open the full guide library with matching study material.
            </p>
          </section>
        </main>

        {/* Rail */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="surface-card p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
              Prepare free on CrazyLearners
            </h2>
            <div className="flex flex-col gap-2">
              {corner.internalLinks.map((link) => (
                <Link key={link.href + link.label} href={link.href} className="btn btn-secondary text-xs py-2.5 px-4 justify-between w-full">
                  <span>{link.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ))}
            </div>
          </div>

          <div className="surface-card p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
              Other exam corners
            </h2>
            <ul className="space-y-1.5 text-sm">
              {getAllExamCorners()
                .filter((e) => e.slug !== corner.slug)
                .map((e) => (
                  <li key={e.slug}>
                    <Link href={`/exams/${e.slug}`} className="block font-medium hover:underline" style={{ color: 'var(--text-2)' }}>
                      → {e.name}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>

          <div className="surface-inset p-5 space-y-2">
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
              Patterns change between cycles. This corner summarises the official bulletin
              researched in Dec 2026 — always confirm dates, eligibility and marking on{' '}
              <a href={corner.officialUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline" style={{ color: 'var(--brand)' }}>
                {corner.officialLabel}
              </a>{' '}
              before applying.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
