'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  BookOpen,
  FileText,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  ShieldCheck,
  Star,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { LIBRARY_ITEMS, LibraryItem, OPEN_REFERENCE_TEXTBOOKS, FORMULA_SHEETS } from '@/lib/catalog';
import { useStudyStore } from '@/lib/study-store';

const TARGET_TABS = ['All', 'JEE Prep', 'NEET Prep', 'Class 11', 'Class 12', 'Class 9-10 Foundation', 'Smart Notes'] as const;
const FORMULA_SUBJECTS = ['All', 'Physics', 'Chemistry', 'Maths', 'Biology'] as const;

export default function LibraryPage() {
  const [activeTab, setActiveTab] = useState<string>('All');
  const [formulaSubject, setFormulaSubject] = useState<string>('All');
  const [search, setSearch] = useState('');
  const { bookmarks, toggleBookmark } = useStudyStore();

  const filtered = LIBRARY_ITEMS.filter((item) => {
    const matchTab =
      activeTab === 'All' ||
      (activeTab === 'Smart Notes' ? item.type === 'notes' : item.target === activeTab);
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q) ||
      item.subject.toLowerCase().includes(q) ||
      item.keyChapters.toLowerCase().includes(q);
    return matchTab && matchSearch;
  });

  const isSaved = (id: string) => bookmarks.some((b) => b.id === id);

  const badgeTone = (subject: LibraryItem['subject']) => {
    switch (subject) {
      case 'Physics':
        return 'badge-terracotta';
      case 'Chemistry':
        return 'badge-cobalt';
      case 'Biology':
        return 'badge-sage';
      default:
        return 'badge-amber';
    }
  };

  return (
    <div className="page-container pt-5 pb-8 md:py-10 space-y-5 md:space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-5 md:pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--text-1)' }}>
            Books &amp; Smart Notes Library
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-3)' }}>
            Curated textbooks (HC Verma, Cengage, Irodov, MTG) paired with CrazyLearners 1-page formula sheets and trust verification metadata.
          </p>
        </div>

        <div className="surface-inset px-4 py-2.5 flex items-center gap-2 text-xs shrink-0">
          <ShieldCheck className="w-4 h-4" style={{ color: 'var(--sage)' }} />
          <span className="font-semibold" style={{ color: 'var(--text-1)' }}>
            CrazyLearners Verified Attribution
          </span>
        </div>
      </div>

      {/* Featured Editorial Revision Pack */}
      <section
        className="surface-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        style={{ backgroundColor: 'var(--surface-inset)' }}
      >
        <div className="space-y-2.5 max-w-2xl">
          <span className="badge badge-terracotta">Featured Revision Pack</span>
          <h2 className="font-display text-2xl sm:text-3xl tracking-tight" style={{ color: 'var(--text-1)' }}>
            High-Yield Physics &amp; NCERT Biology Revision Compendium
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
            Combine chapter-wise weightage breakdowns with official NCERT PDFs and timed CBT drills—verified and attributed by Sachin Kumar.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link href="/blog/jee-main-chapter-wise-weightage-physics-2025" className="btn btn-primary text-xs px-5 py-2.5">
            Read Physics Weightage
          </Link>
          <Link href="/ncert" className="btn btn-secondary text-xs px-5 py-2.5">
            Open NCERT Hub
          </Link>
        </div>
      </section>

      {/* Search & Category Tabs */}
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search books, authors, or key chapters…"
            className="input-base pl-10"
            aria-label="Search library resources"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1" role="tablist">
          {TARGET_TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--brand)' : 'var(--surface-card)',
                  borderColor: active ? 'var(--brand)' : 'var(--border-1)',
                  color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
                }}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Library Grid */}
      {filtered.length === 0 ? (
        <div className="surface-card p-12 text-center space-y-2">
          <BookOpen className="w-8 h-8 mx-auto" style={{ color: 'var(--text-4)' }} />
          <p className="text-base font-bold" style={{ color: 'var(--text-1)' }}>No books or notes match your filter</p>
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>Try switching category tabs or clearing your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const saved = isSaved(item.id);
            return (
              <article key={item.id} className="surface-card-interactive p-5 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`badge ${badgeTone(item.subject)}`}>{item.subject}</span>
                      <span className="badge badge-neutral">{item.target}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        toggleBookmark({
                          id: item.id,
                          title: item.title,
                          type: item.type === 'notes' ? 'Blog' : 'Book',
                          href: item.isExternal ? '/library' : item.link,
                          subject: item.subject,
                        })
                      }
                      className="p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0"
                      style={{
                        borderColor: saved ? 'var(--brand)' : 'var(--border-1)',
                        backgroundColor: saved ? 'var(--brand-soft)' : 'transparent',
                        color: saved ? 'var(--brand)' : 'var(--text-3)',
                      }}
                      aria-label={saved ? `Remove ${item.title} bookmark` : `Bookmark ${item.title}`}
                    >
                      {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>

                  <div>
                    <h3 className="text-base font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                      {item.title}
                    </h3>
                    <p className="text-xs mt-1 font-medium" style={{ color: 'var(--text-3)' }}>
                      {item.author}
                    </p>
                  </div>

                  <div className="surface-inset p-3 text-xs space-y-1">
                    <span className="font-semibold block" style={{ color: 'var(--text-2)' }}>
                      Key Focus Chapters:
                    </span>
                    <span className="block leading-relaxed" style={{ color: 'var(--text-3)' }}>
                      {item.keyChapters}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t" style={{ borderColor: 'var(--border-1)' }}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold" style={{ color: 'var(--sage)' }}>
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Trust {item.trustScore}% · {item.lastVerified}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold" style={{ color: 'var(--amber)' }}>
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {item.rating}
                    </span>
                  </div>

                  {item.isExternal ? (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary w-full text-xs py-2"
                    >
                      View Official Reference Book
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <Link href={item.link} className="btn btn-primary w-full text-xs py-2">
                      {item.type === 'notes' ? <FileText className="w-3.5 h-3.5" /> : <BookOpen className="w-3.5 h-3.5" />}
                      {item.type === 'notes' ? 'Open Smart Notes' : 'Read NCERT Inline'}
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Formula & Mechanism Cheat Sheets Studio */}
      <section className="pt-8 border-t space-y-5" style={{ borderColor: 'var(--border-1)' }}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold mb-1" style={{ color: 'var(--brand)' }}>
              <Sparkles className="w-3.5 h-3.5" />
              High-Yield Quick Revision
            </div>
            <h2 className="font-display text-2xl sm:text-3xl tracking-tight" style={{ color: 'var(--text-1)' }}>
              Formula &amp; Concept Trap Cheat Sheets
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-3)' }}>
              Distilled equations, NCERT numerical constants, and classic NTA exam traps across Physics, Chemistry, Maths &amp; Biology.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter formula sheets by subject">
            {FORMULA_SUBJECTS.map((sub) => {
              const active = formulaSubject === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setFormulaSubject(sub)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--brand)' : 'var(--surface-card)',
                    borderColor: active ? 'var(--brand)' : 'var(--border-1)',
                    color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
                  }}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {FORMULA_SHEETS.filter((s) => formulaSubject === 'All' || s.subject === formulaSubject).map((sheet) => (
            <article key={sheet.id} className="surface-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className={`badge ${badgeTone(sheet.subject)}`}>{sheet.subject}</span>
                  <h3 className="text-base font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                    {sheet.title}
                  </h3>
                </div>
                <span className="badge badge-neutral font-mono-tabular shrink-0">{sheet.examFocus}</span>
              </div>

              <ul className="space-y-1.5 rounded-xl p-3.5 border font-mono-tabular text-xs" style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--border-1)', color: 'var(--text-1)' }}>
                {sheet.formulas.map((line) => (
                  <li key={line} className="leading-relaxed">
                    • {line}
                  </li>
                ))}
              </ul>

              <div
                className="rounded-xl p-3 border flex items-start gap-2.5 text-xs"
                style={{ backgroundColor: 'var(--amber-soft)', borderColor: 'rgba(217, 119, 6, 0.25)', color: 'var(--text-1)' }}
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--amber)' }} />
                <div>
                  <span className="font-bold">Exam Trap: </span>
                  <span style={{ color: 'var(--text-2)' }}>{sheet.examTrap}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Open-Access Direct PDF Textbooks (NIOS Official & OpenStax CC-BY) */}
      <section className="pt-8 border-t space-y-5" style={{ borderColor: 'var(--border-1)' }}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl tracking-tight" style={{ color: 'var(--text-1)' }}>
              Open-Access Full Textbooks (NIOS &amp; OpenStax CC-BY)
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-3)' }}>
              100% free, legally open-licensed Physics, Chemistry, Maths, and Biology textbooks for deep self-study.
            </p>
          </div>
          <span className="badge badge-sage shrink-0">Direct PDF &amp; Open Licences</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {OPEN_REFERENCE_TEXTBOOKS.map((book) => {
            const href = book.inlinePdf
              ? `/reader?url=${encodeURIComponent(book.url)}&title=${encodeURIComponent(book.title)}`
              : book.url;
            return (
              <article key={book.id} className="surface-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`badge ${book.inlinePdf ? 'badge-cobalt' : 'badge-sage'}`}>
                      {book.provider}
                    </span>
                    <span className="text-[11px] font-semibold" style={{ color: 'var(--text-3)' }}>
                      {book.subject}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                    {book.title}
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
                    {book.desc}
                  </p>
                  {book.mapsTo && (
                    <p className="text-[11px] font-semibold" style={{ color: 'var(--text-2)' }}>
                      Maps to: {book.mapsTo}
                    </p>
                  )}
                </div>

                {book.inlinePdf ? (
                  <Link href={href} className="btn btn-primary w-full text-xs py-2">
                    <BookOpen className="w-3.5 h-3.5" />
                    Read PDF Inline
                  </Link>
                ) : (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary w-full text-xs py-2"
                  >
                    Open on OpenStax
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
