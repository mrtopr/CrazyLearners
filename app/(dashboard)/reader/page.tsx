'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Bookmark,
  BookmarkCheck,
  Maximize2,
  Minimize2,
  AlertCircle,
  BrainCircuit,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';
import { useStudyStore } from '@/lib/study-store';
import { Spinner, SkeletonBlock } from '@/app/components/Loaders';

function parseNcertTextbookPhpUrl(rawUrl: string | null): { code: string; totalChapters: number } | null {
  if (!rawUrl || !rawUrl.includes('ncert.nic.in/textbook.php')) return null;
  try {
    const parsed = new URL(rawUrl);
    for (const [key, value] of parsed.searchParams.entries()) {
      const match = value.match(/^\d+-(\d+)$/);
      if (/^[a-z0-9]{4,6}$/i.test(key) && match) {
        return { code: key.toLowerCase(), totalChapters: Math.max(1, Number(match[1])) };
      }
    }
  } catch {
    // Ignore invalid URL
  }
  return null;
}

function buildChapterPdfUrl(bookCode: string, chapter: number): string {
  const suffix = chapter === 0 ? 'ps' : String(chapter).padStart(2, '0');
  return `https://ncert.nic.in/textbook/pdf/${bookCode}${suffix}.pdf`;
}

function ReaderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const rawUrl = searchParams.get('url');
  const bookParam = searchParams.get('book')?.trim().toLowerCase() || '';
  const chParam = Number(searchParams.get('ch') || '1');
  const chaptersParam = Number(searchParams.get('chapters') || '0');
  const baseTitle = searchParams.get('title') || 'NCERT Study Document';

  // Auto-resolve NCERT textbook.php?kemh1=1-14 URLs if passed in ?url=
  const parsedPhp = parseNcertTextbookPhpUrl(rawUrl);
  const activeBookCode = bookParam || parsedPhp?.code || '';
  const totalChapters = chaptersParam || parsedPhp?.totalChapters || 0;
  const activeChapter = activeBookCode ? Math.max(0, Number.isFinite(chParam) ? chParam : 1) : 1;

  const resolvedPdfUrl = activeBookCode
    ? buildChapterPdfUrl(activeBookCode, activeChapter)
    : rawUrl || '';

  const officialPortalUrl = activeBookCode
    ? `https://ncert.nic.in/textbook.php?${activeBookCode}=1-${Math.max(1, totalChapters || 14)}`
    : resolvedPdfUrl;

  const displayTitle = activeBookCode
    ? `${baseTitle} — ${activeChapter === 0 ? 'Prelims' : `Chapter ${activeChapter}`}`
    : baseTitle;

  const [viewerMode, setViewerMode] = useState<'proxy' | 'gdocs'>('proxy');
  const [expanded, setExpanded] = useState(false);
  const [iframeLoading, setIframeLoading] = useState(true);
  const { bookmarks, toggleBookmark } = useStudyStore();

  const viewerSrc = resolvedPdfUrl
    ? viewerMode === 'proxy'
      ? `/api/pdf-proxy?url=${encodeURIComponent(resolvedPdfUrl)}`
      : `https://docs.google.com/viewer?url=${encodeURIComponent(resolvedPdfUrl)}&embedded=true`
    : '';

  useEffect(() => {
    setIframeLoading(true);
  }, [viewerSrc]);

  if (!resolvedPdfUrl) {
    return (
      <div className="page-container py-20 flex flex-col items-center justify-center text-center space-y-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}
        >
          <AlertCircle className="w-6 h-6" />
        </div>
        <h1 className="font-display text-3xl" style={{ color: 'var(--text-1)' }}>
          No document selected
        </h1>
        <p className="text-sm max-w-md" style={{ color: 'var(--text-3)' }}>
          Select any official NCERT textbook, chapter PDF, or Exemplar unit from the NCERT Hub to read directly inline.
        </p>
        <Link href="/ncert" className="btn btn-primary text-xs px-5 py-2.5">
          Browse NCERT Hub
        </Link>
      </div>
    );
  }

  const currentHref = activeBookCode
    ? `/reader?book=${encodeURIComponent(activeBookCode)}&ch=${activeChapter}&chapters=${totalChapters}&title=${encodeURIComponent(baseTitle)}`
    : `/reader?url=${encodeURIComponent(resolvedPdfUrl)}&title=${encodeURIComponent(baseTitle)}`;

  const bookmarkId = `reader-${displayTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const isSaved = bookmarks.some((b) => b.id === bookmarkId);

  const navigateChapter = (nextCh: number) => {
    if (!activeBookCode) return;
    router.push(
      `/reader?book=${encodeURIComponent(activeBookCode)}&ch=${nextCh}&chapters=${totalChapters}&title=${encodeURIComponent(baseTitle)}`
    );
  };

  return (
    <div
      className={`flex flex-col ${expanded ? 'fixed inset-0 z-[90]' : 'h-[calc(100dvh-110px)]'} overflow-hidden`}
      style={{ backgroundColor: 'var(--surface-bg)' }}
    >
      {/* Toolbar */}
      <div
        className="h-14 border-b flex items-center justify-between px-4 sm:px-6 shrink-0 gap-3"
        style={{
          backgroundColor: 'var(--surface-card)',
          borderColor: 'var(--border-1)',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/ncert"
            className="btn btn-ghost p-2 rounded-lg shrink-0"
            aria-label="Back to NCERT Hub"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-sm font-bold truncate" style={{ color: 'var(--text-1)' }}>
            {displayTitle}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setViewerMode((m) => (m === 'proxy' ? 'gdocs' : 'proxy'))}
            className="hidden sm:inline-flex btn btn-secondary text-xs py-1.5 px-3"
          >
            {viewerMode === 'proxy' ? 'Switch to Docs Viewer' : 'Switch to Native PDF'}
          </button>

          {activeBookCode && (
            <a
              href={officialPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex btn btn-secondary text-xs py-1.5 px-3"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              NCERT Portal
            </a>
          )}

          <button
            type="button"
            onClick={() =>
              toggleBookmark({
                id: bookmarkId,
                title: displayTitle,
                type: 'NCERT',
                href: currentHref,
                subject: 'NCERT',
              })
            }
            className="btn btn-secondary text-xs py-1.5 px-2.5"
            aria-label={isSaved ? 'Remove bookmark' : 'Bookmark document'}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" style={{ color: 'var(--brand)' }} /> : <Bookmark className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="hidden sm:inline-flex btn btn-secondary text-xs py-1.5 px-2.5"
            aria-label={expanded ? 'Exit full viewport' : 'Expand full viewport'}
          >
            {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <Link href="/doubts" className="btn btn-secondary text-xs py-1.5 px-3">
            <BrainCircuit className="w-3.5 h-3.5" style={{ color: 'var(--brand)' }} />
            <span className="hidden md:inline">Ask Doubt</span>
          </Link>

          <a
            href={resolvedPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary text-xs py-1.5 px-3"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download PDF</span>
            <ExternalLink className="w-3 h-3 sm:hidden" />
          </a>
        </div>
      </div>

      {/* NCERT Chapter Selector Strip */}
      {activeBookCode && totalChapters > 0 && (
        <div
          className="border-b px-4 sm:px-6 py-2 flex items-center justify-between gap-3 shrink-0"
          style={{
            backgroundColor: 'var(--surface-inset)',
            borderColor: 'var(--border-1)',
          }}
        >
          <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
            <button
              type="button"
              onClick={() => navigateChapter(0)}
              className="px-2.5 py-1 rounded-md text-[11px] font-mono-tabular font-semibold border shrink-0 cursor-pointer transition-colors"
              style={{
                backgroundColor: activeChapter === 0 ? 'var(--brand)' : 'var(--surface-card)',
                borderColor: activeChapter === 0 ? 'var(--brand)' : 'var(--border-1)',
                color: activeChapter === 0 ? 'var(--brand-contrast)' : 'var(--text-2)',
              }}
            >
              Prelims
            </button>
            {Array.from({ length: totalChapters }, (_, idx) => idx + 1).map((chNum) => {
              const active = activeChapter === chNum;
              return (
                <button
                  key={chNum}
                  type="button"
                  onClick={() => navigateChapter(chNum)}
                  className="px-2.5 py-1 rounded-md text-[11px] font-mono-tabular font-semibold border shrink-0 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--brand)' : 'var(--surface-card)',
                    borderColor: active ? 'var(--brand)' : 'var(--border-1)',
                    color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
                  }}
                >
                  Ch {chNum}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={activeChapter <= 1}
              onClick={() => navigateChapter(Math.max(1, activeChapter - 1))}
              className="btn btn-secondary text-[11px] py-1 px-2"
              aria-label="Previous chapter"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={activeChapter >= totalChapters}
              onClick={() => navigateChapter(Math.min(totalChapters, activeChapter + 1))}
              className="btn btn-secondary text-[11px] py-1 px-2"
              aria-label="Next chapter"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Native Embedded PDF Surface */}
      <div className="flex-1 relative" style={{ backgroundColor: 'var(--surface-inset)' }}>
        {iframeLoading && (
          <div
            className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6"
            style={{ backgroundColor: 'var(--surface-inset)' }}
          >
            <div className="surface-card w-full max-w-2xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--border-1)' }}>
                <Spinner size="sm" label={`Loading ${displayTitle}…`} />
                <SkeletonBlock className="h-4 w-24" />
              </div>
              <SkeletonBlock className="h-6 w-2/3" />
              <div className="space-y-2.5">
                <SkeletonBlock className="h-3.5 w-full" />
                <SkeletonBlock className="h-3.5 w-11/12" />
                <SkeletonBlock className="h-3.5 w-4/5" />
              </div>
              <SkeletonBlock className="h-40 w-full rounded-xl" />
            </div>
          </div>
        )}
        <iframe
          key={viewerSrc}
          src={viewerSrc}
          onLoad={() => setIframeLoading(false)}
          className="w-full h-full border-none"
          title={displayTitle}
        />
      </div>
    </div>
  );
}

export default function PDFReaderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <Spinner size="md" label="Opening PDF Reader…" />
        </div>
      }
    >
      <ReaderContent />
    </Suspense>
  );
}
