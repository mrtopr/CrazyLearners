'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  BookOpenCheck,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Search,
  Atom,
  FlaskConical,
  Calculator,
  Dna,
  Microscope,
  Languages,
  ShieldCheck,
  Layers,
  FileText,
} from 'lucide-react';
import {
  NCERT_BOOKS,
  NCERTBook,
  GITHUB_MERGED_NCERT_PDFS,
  GITHUB_NCERT_CHAPTER_SETS,
  GITHUB_EXEMPLAR_SETS,
  TENTHNOTES_CURATED,
} from '@/lib/catalog';
import { useStudyStore } from '@/lib/study-store';
import { Spinner, SkeletonBlock } from '@/app/components/Loaders';

const CLASSES = ['All', '9', '10', '11', '12'] as const;
const SUBJECTS = ['All', 'Physics', 'Chemistry', 'Maths', 'Biology', 'Science', 'English'] as const;
type HubMode = 'volumes' | 'chapters' | 'exemplars' | 'merged' | 'notes';

function SubjectIcon({ subject }: { subject: NCERTBook['subject'] }) {
  switch (subject) {
    case 'Physics':
      return <Atom className="w-5 h-5" />;
    case 'Chemistry':
      return <FlaskConical className="w-5 h-5" />;
    case 'Maths':
      return <Calculator className="w-5 h-5" />;
    case 'Biology':
      return <Dna className="w-5 h-5" />;
    case 'Science':
      return <Microscope className="w-5 h-5" />;
    default:
      return <Languages className="w-5 h-5" />;
  }
}

function getSubjectTone(subject: NCERTBook['subject']) {
  switch (subject) {
    case 'Physics':
      return { bg: 'var(--brand-soft)', color: 'var(--brand)', badge: 'badge-terracotta' };
    case 'Chemistry':
      return { bg: 'var(--accent-soft)', color: 'var(--accent)', badge: 'badge-cobalt' };
    case 'Biology':
    case 'Science':
      return { bg: 'var(--sage-soft)', color: 'var(--sage)', badge: 'badge-sage' };
    case 'Maths':
      return { bg: 'var(--amber-soft)', color: 'var(--amber)', badge: 'badge-amber' };
    default:
      return { bg: 'var(--surface-inset)', color: 'var(--text-2)', badge: 'badge-neutral' };
  }
}

export default function NCERTHubClient() {
  const [hubMode, setHubMode] = useState<HubMode>('volumes');
  const [activeClass, setActiveClass] = useState<string>('All');
  const [activeSubject, setActiveSubject] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [activeNotePreview, setActiveNotePreview] = useState<{ title: string; content: string } | null>(null);
  const [loadingNote, setLoadingNote] = useState(false);

  const { bookmarks, toggleBookmark } = useStudyStore();

  const filtered = NCERT_BOOKS.filter((b) => {
    const matchClass = activeClass === 'All' || b.classGrade === Number(activeClass);
    const matchSubject = activeSubject === 'All' || b.subject === activeSubject;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.subject.toLowerCase().includes(q) ||
      b.tag.toLowerCase().includes(q);
    return matchClass && matchSubject && matchSearch;
  });

  const filteredMerged = GITHUB_MERGED_NCERT_PDFS.filter((b) => {
    const matchClass = activeClass === 'All' || b.classGrade === Number(activeClass);
    const q = search.trim().toLowerCase();
    const matchSearch = !q || b.title.toLowerCase().includes(q) || b.subject.toLowerCase().includes(q);
    return matchClass && matchSearch;
  });

  const filteredChapterSets = GITHUB_NCERT_CHAPTER_SETS.filter((c) => {
    const matchClass = activeClass === 'All' || c.classGrade === Number(activeClass);
    const matchSubject = activeSubject === 'All' || c.subject === activeSubject;
    const q = search.trim().toLowerCase();
    const matchSearch = !q || c.title.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q);
    return matchClass && matchSubject && matchSearch;
  });

  const filteredExemplarSets = GITHUB_EXEMPLAR_SETS.filter((ex) => {
    const matchClass = activeClass === 'All' || ex.classGrade === Number(activeClass);
    const q = search.trim().toLowerCase();
    const matchSearch = !q || ex.title.toLowerCase().includes(q) || ex.subject.toLowerCase().includes(q);
    return matchClass && matchSearch;
  });

  const isSaved = (id: string) => bookmarks.some((b) => b.id === id);

  const openTenthNote = async (title: string, rawUrl: string) => {
    setLoadingNote(true);
    setActiveNotePreview({ title, content: 'Loading revision note…' });
    try {
      const res = await fetch(rawUrl);
      const text = await res.text();
      setActiveNotePreview({ title, content: text });
    } catch {
      setActiveNotePreview({ title, content: 'Could not load note right now. Check connection or open raw source.' });
    } finally {
      setLoadingNote(false);
    }
  };

  return (
    <div className="page-container pt-5 pb-8 md:py-10 space-y-5 md:space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-5 md:pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--text-1)' }}>
            NCERT Textbooks &amp; Chapter PDFs
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-3)' }}>
            Read complete Class 9–12 NCERT volumes, merged GitHub mirror PDFs, individual chapter PDFs, and Class 10 Markdown notes inline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="surface-inset px-3.5 py-2 flex items-center gap-2">
            <BookOpenCheck className="w-4 h-4" style={{ color: 'var(--brand)' }} />
            <span className="font-mono-tabular font-bold" style={{ color: 'var(--text-1)' }}>
              {NCERT_BOOKS.length + GITHUB_MERGED_NCERT_PDFS.length}
            </span>
            <span style={{ color: 'var(--text-3)' }}>Full Books &amp; Exemplars</span>
          </div>
          <div className="surface-inset px-3.5 py-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" style={{ color: 'var(--sage)' }} />
            <span className="font-semibold" style={{ color: 'var(--text-2)' }}>Native Inline PDF Embed</span>
          </div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="NCERT resource view">
        {[
          { id: 'volumes', label: `Official Volumes (${NCERT_BOOKS.length})`, icon: BookOpen },
          { id: 'chapters', label: `Chapter PDFs (${GITHUB_NCERT_CHAPTER_SETS.length} sets)`, icon: Layers },
          { id: 'exemplars', label: `NCERT Exemplars (Cl 9–12)`, icon: ShieldCheck },
          { id: 'merged', label: `Class 9–10 Merged (${GITHUB_MERGED_NCERT_PDFS.length})`, icon: BookOpenCheck },
          { id: 'notes', label: `Class 10 Notes (${TENTHNOTES_CURATED.length})`, icon: FileText },
        ].map(({ id, label, icon: Icon }) => {
          const active = hubMode === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setHubMode(id as HubMode)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--brand)' : 'var(--surface-card)',
                borderColor: active ? 'var(--brand)' : 'var(--border-2)',
                color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
              }}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Filter Toolbar */}
      <div className="surface-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by book title, subject, or class…"
              className="input-base pl-10"
              aria-label="Search NCERT textbooks"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Filter by class">
            {CLASSES.map((cls) => {
              const active = activeClass === cls;
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setActiveClass(cls)}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--brand)' : 'var(--surface-inset)',
                    borderColor: active ? 'var(--brand)' : 'var(--border-1)',
                    color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
                  }}
                >
                  {cls === 'All' ? 'All Classes' : `Class ${cls}`}
                </button>
              );
            })}
          </div>
        </div>

        {(hubMode === 'volumes' || hubMode === 'chapters') && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t" style={{ borderColor: 'var(--border-1)' }}>
            {SUBJECTS.map((sub) => {
              const active = activeSubject === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setActiveSubject(sub)}
                  className="px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--text-1)' : 'transparent',
                    color: active ? 'var(--surface-bg)' : 'var(--text-3)',
                  }}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* View 1: Official Volumes */}
      {hubMode === 'volumes' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((book) => {
            const tone = getSubjectTone(book.subject);
            const readerHref = `/reader?book=${encodeURIComponent(book.bookCode)}&ch=1&chapters=${book.chapters}&title=${encodeURIComponent(book.title)}`;
            const bookmarked = isSaved(book.id);

            return (
              <article key={book.id} className="surface-card-interactive p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: tone.bg, color: tone.color }}
                    >
                      <SubjectIcon subject={book.subject} />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className={`badge ${tone.badge}`}>{book.tag}</span>
                      <button
                        type="button"
                        onClick={() =>
                          toggleBookmark({
                            id: book.id,
                            title: book.title,
                            type: 'NCERT',
                            href: readerHref,
                            subject: book.subject,
                          })
                        }
                        className="p-1.5 rounded-lg border transition-colors cursor-pointer"
                        style={{
                          borderColor: bookmarked ? 'var(--brand)' : 'var(--border-1)',
                          backgroundColor: bookmarked ? 'var(--brand-soft)' : 'transparent',
                          color: bookmarked ? 'var(--brand)' : 'var(--text-3)',
                        }}
                        aria-label={bookmarked ? `Remove ${book.title} bookmark` : `Bookmark ${book.title}`}
                      >
                        {bookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-base font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                      {book.title}
                    </h2>
                    <p className="text-xs mt-1 font-mono-tabular" style={{ color: 'var(--text-3)' }}>
                      Class {book.classGrade} · {book.subject} · {book.chapters} Chapters · Code {book.bookCode}
                    </p>
                  </div>

                  {/* Direct Chapter Jump Strip */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {Array.from({ length: book.chapters }, (_, i) => i + 1).map((chNum) => (
                      <Link
                        key={chNum}
                        href={`/reader?book=${encodeURIComponent(book.bookCode)}&ch=${chNum}&chapters=${book.chapters}&title=${encodeURIComponent(book.title)}`}
                        className="px-2 py-1 rounded-md border text-[11px] font-mono-tabular font-semibold hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors"
                        style={{
                          backgroundColor: 'var(--surface-inset)',
                          borderColor: 'var(--border-1)',
                          color: 'var(--text-2)',
                        }}
                        title={`Open ${book.title} Chapter ${chNum}`}
                      >
                        Ch {chNum}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t" style={{ borderColor: 'var(--border-1)' }}>
                  <Link
                    href={`/notes/class-${book.classGrade}/${book.subject === 'Science' ? 'science' : book.subject === 'Maths' ? 'mathematics' : book.subject === 'English' ? 'science' : book.subject.toLowerCase()}`}
                    className="btn btn-primary flex-1 text-xs py-2"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Text Notes
                  </Link>
                  <Link href={readerHref} className="btn btn-secondary text-xs py-2 px-3" title={`Read Chapter 1 PDF inline`}>
                    <BookOpen className="w-3.5 h-3.5" />
                    PDF Ch 1
                  </Link>
                  <a
                    href={book.officialLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost text-xs py-2 px-2.5"
                    title={`Open ${book.title} on ncert.nic.in`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* View 2: Chapter-by-Chapter Direct Embed PDFs (gadepall/ncert-textbooks) */}
      {hubMode === 'chapters' && (
        <div className="space-y-4">
          {filteredChapterSets.map((set) => (
            <section key={set.id} className="surface-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>
                    {set.title}
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                    Class {set.classGrade} · {set.subject} · Direct inline PDF per chapter via GitHub mirror
                  </p>
                </div>
                <span className="badge badge-sage">Embed Ready</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {Array.from({ length: set.chapterCount }, (_, idx) => idx + 1).map((chNum) => {
                  const url = set.buildChapterUrl(chNum);
                  const title = `${set.title} — Chapter ${chNum}`;
                  const href = `/reader?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`;
                  return (
                    <Link
                      key={chNum}
                      href={href}
                      className="px-3 py-1.5 rounded-lg border text-xs font-mono-tabular font-semibold hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors"
                      style={{
                        backgroundColor: 'var(--surface-inset)',
                        borderColor: 'var(--border-1)',
                        color: 'var(--text-1)',
                      }}
                    >
                      Ch {chNum}
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* View 3: NCERT Exemplars (gadepall/ncert-exemplar GPL-3.0) */}
      {hubMode === 'exemplars' && (
        <div className="space-y-4">
          {filteredExemplarSets.map((ex) => (
            <section key={ex.id} className="surface-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>
                    {ex.title}
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                    Class {ex.classGrade} · {ex.subject} · High-yield conceptual problems (gadepall/ncert-exemplar)
                  </p>
                </div>
                <span className="badge badge-terracotta">JEE &amp; NEET High-Yield</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {Array.from({ length: ex.chapterCount }, (_, idx) => idx + 1).map((uNum) => {
                  const url = ex.buildChapterUrl(uNum);
                  const title = `${ex.title} — Unit ${uNum}`;
                  const href = `/reader?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`;
                  return (
                    <Link
                      key={uNum}
                      href={href}
                      className="px-3 py-1.5 rounded-lg border text-xs font-mono-tabular font-semibold hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors"
                      style={{
                        backgroundColor: 'var(--surface-inset)',
                        borderColor: 'var(--border-1)',
                        color: 'var(--text-1)',
                      }}
                    >
                      Unit {uNum}
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* View 4: Merged Full-Book & Exemplar PDFs (avallark/NCERT-TextBooks) */}
      {hubMode === 'merged' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMerged.map((book) => {
            const readerHref = `/reader?url=${encodeURIComponent(book.url)}&title=${encodeURIComponent(book.title)}`;
            const bookmarked = isSaved(book.id);
            return (
              <article key={book.id} className="surface-card-interactive p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="badge badge-cobalt">Class {book.classGrade} · {book.subject}</span>
                    <button
                      type="button"
                      onClick={() =>
                        toggleBookmark({
                          id: book.id,
                          title: book.title,
                          type: 'NCERT',
                          href: readerHref,
                          subject: book.subject,
                        })
                      }
                      className="p-1.5 rounded-lg border cursor-pointer"
                      style={{
                        borderColor: bookmarked ? 'var(--brand)' : 'var(--border-1)',
                        color: bookmarked ? 'var(--brand)' : 'var(--text-3)',
                      }}
                    >
                      {bookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>
                  <h2 className="text-base font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                    {book.title}
                  </h2>
                  <p className="text-xs font-mono-tabular" style={{ color: 'var(--text-3)' }}>
                    Mirror: {book.sourceRepo}
                  </p>
                </div>

                <div className="flex gap-2 pt-3 border-t" style={{ borderColor: 'var(--border-1)' }}>
                  <Link href={readerHref} className="btn btn-primary flex-1 text-xs py-2">
                    <BookOpen className="w-3.5 h-3.5" />
                    Read Inline PDF
                  </Link>
                  <a
                    href={book.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary text-xs py-2 px-3"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* View 4: Class 10 Markdown Quick Notes (moiSentineL/tenthnotes MIT) */}
      {hubMode === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-2.5">
            {TENTHNOTES_CURATED.map((note) => (
              <button
                key={note.title}
                type="button"
                onClick={() => openTenthNote(note.title, note.rawUrl)}
                className="w-full surface-card p-4 text-left flex items-center justify-between gap-3 hover:border-[var(--brand)] transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <span className="badge badge-terracotta mb-1">{note.subject}</span>
                  <p className="text-sm font-bold truncate" style={{ color: 'var(--text-1)' }}>{note.title}</p>
                </div>
                <FileText className="w-4 h-4 shrink-0" style={{ color: 'var(--brand)' }} />
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 surface-card p-6 min-h-[340px]">
            {activeNotePreview ? (
              <div className="space-y-4">
                <div className="pb-3 border-b flex items-center justify-between gap-2" style={{ borderColor: 'var(--border-1)' }}>
                  <h2 className="text-lg font-bold" style={{ color: 'var(--text-1)' }}>
                    {activeNotePreview.title}
                  </h2>
                  <span className="badge badge-sage">MIT · tenthnotes</span>
                </div>
                {loadingNote ? (
                  <div className="space-y-3 py-2">
                    <Spinner size="sm" label="Loading Markdown revision note…" />
                    <SkeletonBlock className="h-4 w-3/4" />
                    <SkeletonBlock className="h-3.5 w-full" />
                    <SkeletonBlock className="h-3.5 w-5/6" />
                  </div>
                ) : (
                  <pre
                    className="whitespace-pre-wrap font-editorial text-sm leading-relaxed overflow-x-auto"
                    style={{ color: 'var(--text-2)' }}
                  >
                    {activeNotePreview.content}
                  </pre>
                )}
              </div>
            ) : (
              <div className="h-full py-16 text-center space-y-2">
                <FileText className="w-8 h-8 mx-auto" style={{ color: 'var(--text-4)' }} />
                <p className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                  Select any Class 10 topic on the left
                </p>
                <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                  Structured Physics, Chemistry, and Maths revision notes sourced from MIT-licensed moiSentineL/tenthnotes.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
