'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { Search, FileText, BookOpen, Megaphone, X, PlaySquare, Send, Compass, MonitorCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { NCERT_BOOKS, PYQ_PAPERS, LIBRARY_ITEMS, BLOG_POSTS, YOUTUBE_CHANNELS, TELEGRAM_CHANNELS } from '@/lib/catalog';
import { getAllManifestChapters } from '@/scripts/notes-manifest.mjs';

interface SearchEntry {
  title: string;
  subtitle: string;
  type: 'Tool' | 'NCERT' | 'PYQ' | 'Library' | 'Article' | 'YouTube' | 'Telegram';
  href: string;
}

export function SearchCommand() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const entries = useMemo<SearchEntry[]>(() => {
    const tools: SearchEntry[] = [
      { title: 'Student Dashboard & Progress', subtitle: 'Daily targets, bookmarks, CBT analytics', type: 'Tool', href: '/dashboard' },
      { title: 'Chapter-Wise Text Notes, Formulas & Revision', subtitle: 'Class 9–12, JEE & NEET complete readable notes', type: 'Tool', href: '/notes' },
      { title: 'NTA CBT Mock Test Simulator', subtitle: 'Timed Physics, Chemistry, Maths & Biology test', type: 'Tool', href: '/cbt' },
      { title: 'Burnout-Aware Study Planner', subtitle: 'Chapter syllabus checklist & daily blocks', type: 'Tool', href: '/planner' },
      { title: 'Concept-Linked Doubt Solver', subtitle: 'Ask doubts & view verified step-by-step notes', type: 'Tool', href: '/doubts' },
      { title: 'Live NTA & Exam Notices', subtitle: 'Official circulars from NTA, CBSE & JEE Adv', type: 'Tool', href: '/announcements' },
    ];
    const ncert: SearchEntry[] = NCERT_BOOKS.map((b) => ({
      title: b.title,
      subtitle: `Class ${b.classGrade} · ${b.subject} · ${b.chapters} chapters`,
      type: 'NCERT',
      href: `/reader?book=${encodeURIComponent(b.bookCode)}&ch=1&chapters=${b.chapters}&title=${encodeURIComponent(b.title)}`,
    }));
    const pyqs: SearchEntry[] = PYQ_PAPERS.map((p) => ({
      title: p.title,
      subtitle: `${p.type} · ${p.questions} Qs · ${p.difficulty}`,
      type: 'PYQ',
      href: `/cbt?paperId=${p.id}`,
    }));
    const library: SearchEntry[] = LIBRARY_ITEMS.map((item) => ({
      title: item.title,
      subtitle: `${item.author} · ${item.subject} (${item.target})`,
      type: 'Library',
      href: '/library',
    }));
    const articles: SearchEntry[] = BLOG_POSTS.map((post) => ({
      title: post.title,
      subtitle: `${post.category} · ${post.readTime} read`,
      type: 'Article',
      href: `/blog/${post.slug}`,
    }));
    const youtube: SearchEntry[] = YOUTUBE_CHANNELS.map((ch) => ({
      title: ch.name,
      subtitle: `${ch.subject} · ${ch.subs}`,
      type: 'YouTube',
      href: '/youtube',
    }));
    const telegram: SearchEntry[] = TELEGRAM_CHANNELS.map((ch) => ({
      title: ch.name,
      subtitle: `@${ch.handle} · ${ch.members}`,
      type: 'Telegram',
      href: '/telegram',
    }));
    const chapterNotes: SearchEntry[] = getAllManifestChapters().map((ch) => ({
      title: `${ch.title} — Class ${ch.classGrade} ${ch.subject} Notes`,
      subtitle: `Readable Notes · Formulas · 5-Min Revision (Ch ${ch.chapterNumber})`,
      type: 'NCERT',
      href: `/notes/class-${ch.classGrade}/${ch.subjectSlug}/${ch.slug}`,
    }));
    return [...tools, ...chapterNotes, ...ncert, ...pyqs, ...library, ...articles, ...youtube, ...telegram];
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 8);
    return entries
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [entries, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const handleSelect = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIdx]) {
      e.preventDefault();
      handleSelect(results[activeIdx].href);
    }
  };

  const renderIcon = (type: SearchEntry['type']) => {
    switch (type) {
      case 'NCERT':
        return <BookOpen className="w-4 h-4" />;
      case 'PYQ':
        return <FileText className="w-4 h-4" />;
      case 'Tool':
        return <MonitorCheck className="w-4 h-4" />;
      case 'Article':
        return <Compass className="w-4 h-4" />;
      case 'YouTube':
        return <PlaySquare className="w-4 h-4" />;
      case 'Telegram':
        return <Send className="w-4 h-4" />;
      default:
        return <Megaphone className="w-4 h-4" />;
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer active:scale-95"
        style={{
          backgroundColor: 'var(--surface-input)',
          borderColor: 'var(--border-2)',
          color: 'var(--text-3)',
        }}
        aria-label="Search study resources"
      >
        <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-3)' }} />
        <span className="hidden lg:inline">Search books, PYQs, guides…</span>
        <span className="lg:hidden">Search</span>
        <kbd
          className="hidden md:inline-block ml-1 px-1.5 py-0.5 rounded border text-[10px] font-mono-tabular"
          style={{
            backgroundColor: 'var(--surface-inset)',
            borderColor: 'var(--border-1)',
            color: 'var(--text-3)',
          }}
        >
          Ctrl K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Global resource search"
        >
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0"
            style={{ backgroundColor: 'var(--surface-overlay)', backdropFilter: 'blur(4px)' }}
          />

          <div
            className="relative w-full max-w-xl rounded-2xl overflow-hidden border"
            style={{
              backgroundColor: 'var(--surface-card)',
              borderColor: 'var(--border-2)',
              boxShadow: 'var(--shadow-pop)',
            }}
          >
            <div className="flex items-center px-4 py-3.5 border-b" style={{ borderColor: 'var(--border-1)' }}>
              <Search className="w-4 h-4 mr-3 shrink-0" style={{ color: 'var(--brand)' }} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Search NCERT, JEE/NEET PYQs, syllabus, or articles…"
                className="flex-1 bg-transparent outline-none text-sm font-medium"
                style={{ color: 'var(--text-1)' }}
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                style={{ color: 'var(--text-3)' }}
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[58vh] overflow-y-auto p-2">
              {results.length > 0 ? (
                <div className="space-y-1">
                  {results.map((item, i) => {
                    const isActive = i === activeIdx;
                    return (
                      <button
                        key={`${item.type}-${item.title}-${i}`}
                        type="button"
                        onClick={() => handleSelect(item.href)}
                        onMouseEnter={() => setActiveIdx(i)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer"
                        style={{
                          backgroundColor: isActive ? 'var(--surface-hover)' : 'transparent',
                        }}
                      >
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: isActive ? 'var(--brand-soft)' : 'var(--surface-inset)',
                            color: isActive ? 'var(--brand)' : 'var(--text-3)',
                          }}
                        >
                          {renderIcon(item.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-1)' }}>
                            {item.title}
                          </p>
                          <p className="text-xs truncate" style={{ color: 'var(--text-3)' }}>
                            {item.subtitle}
                          </p>
                        </div>
                        <span className="badge badge-neutral shrink-0">{item.type}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <Search className="w-7 h-7 mx-auto mb-2.5" style={{ color: 'var(--text-4)' }} />
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>
                    No matches for &ldquo;{query}&rdquo;
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-3)' }}>
                    Try Physics, Rotational Motion, NCERT Class 11, or NEET Biology.
                  </p>
                </div>
              )}
            </div>

            <div
              className="px-4 py-2.5 border-t flex items-center justify-between text-[11px]"
              style={{
                borderColor: 'var(--border-1)',
                backgroundColor: 'var(--surface-inset)',
                color: 'var(--text-3)',
              }}
            >
              <div className="flex items-center gap-4">
                <span>Enter to open</span>
                <span>Arrow keys to navigate</span>
              </div>
              <span className="font-semibold">CrazyLearners Index</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
