'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  BellRing,
  ExternalLink,
  Calendar,
  RefreshCw,
  ShieldCheck,
  Search,
  ArrowUpRight,
} from 'lucide-react';
import { NoticesSkeleton, Spinner } from '@/app/components/Loaders';

interface NoticeItem {
  id: string | number;
  title: string;
  authority?: string;
  date: string;
  type?: string;
  tag?: string;
  tags?: string[];
  isNew?: boolean;
  link: string;
}

const FALLBACK_NOTICES: NoticeItem[] = [
  {
    id: 1,
    title: 'JEE Main 2027 Session 1 — Official Information Bulletin & Syllabus',
    authority: 'NTA',
    date: 'Nov 2026',
    tag: 'JEE Main',
    isNew: true,
    link: 'https://jeemain.nta.ac.in/',
  },
  {
    id: 2,
    title: 'NEET UG Official Portal — Syllabus & Eligibility Circulars',
    authority: 'NTA',
    date: 'Nov 2026',
    tag: 'NEET',
    isNew: true,
    link: 'https://neet.nta.nic.in/',
  },
  {
    id: 3,
    title: 'CBSE Class 12 & Class 10 Academic Sample Question Papers',
    authority: 'CBSE',
    date: 'Oct 2026',
    tag: 'Boards',
    isNew: false,
    link: 'https://cbseacademic.nic.in/',
  },
  {
    id: 4,
    title: 'JEE Advanced Past Question Papers & Official Mock Interface',
    authority: 'IIT',
    date: 'Oct 2026',
    tag: 'JEE Advanced',
    isNew: false,
    link: 'https://jeeadv.ac.in/',
  },
];

const OFFICIAL_PORTALS = [
  { label: 'JEE Main (NTA)', sub: 'jeemain.nta.ac.in', href: 'https://jeemain.nta.ac.in/' },
  { label: 'NEET UG (NTA)', sub: 'neet.nta.nic.in', href: 'https://neet.nta.nic.in/' },
  { label: 'NTA Archive', sub: 'nta.ac.in', href: 'https://nta.ac.in/' },
  { label: 'NCERT Textbooks', sub: 'ncert.nic.in', href: 'https://ncert.nic.in/textbook.php' },
];

const FILTERS = ['All', 'JEE', 'NEET', 'Boards', 'NTA'] as const;

export default function AnnouncementsClient() {
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [notices, setNotices] = useState<NoticeItem[]>(FALLBACK_NOTICES);
  const [isFetching, setIsFetching] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [lastSynced, setLastSynced] = useState<string>('');
  const [liveOk, setLiveOk] = useState<boolean>(false);

  const loadNotices = useCallback(async () => {
    setIsFetching(true);
    try {
      const res = await fetch('/api/notices');
      const json = await res.json();
      if (Array.isArray(json.data) && json.data.length > 0) {
        setNotices(json.data);
        setLiveOk(Boolean(json.success));
      }
    } catch {
      setLiveOk(false);
    } finally {
      setIsFetching(false);
      setHasLoadedOnce(true);
      setLastSynced(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    }
  }, []);

  useEffect(() => {
    loadNotices();
  }, [loadNotices]);

  const filtered = notices.filter((n) => {
    const tagStr = [n.tag || '', ...(n.tags || []), n.title].join(' ').toLowerCase();
    const matchFilter = activeFilter === 'All' || tagStr.includes(activeFilter.toLowerCase());
    const q = search.trim().toLowerCase();
    const matchSearch = !q || n.title.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  return (
    <div className="page-container py-8 md:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: 'var(--text-1)' }}>
            Official NTA &amp; Exam Notices
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-3)' }}>
            Direct exam circulars, registration bulletins, and official portals sourced from NTA, CBSE, and IIT websites.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isFetching && hasLoadedOnce ? (
            <Spinner size="xs" label="Syncing NTA feed…" />
          ) : (
            lastSynced && (
              <span className="text-xs font-mono-tabular" style={{ color: 'var(--text-3)' }}>
                {liveOk ? 'Synced' : 'Cached'} · {lastSynced}
              </span>
            )
          )}
          <button
            type="button"
            onClick={loadNotices}
            disabled={isFetching}
            className="btn btn-secondary text-xs py-2 px-3.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh Feed
          </button>
        </div>
      </div>

      {/* Quick Portals */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {OFFICIAL_PORTALS.map((p) => (
          <a
            key={p.label}
            href={p.href}
            target="_blank"
            rel="noopener noreferrer"
            className="surface-card-interactive p-4 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-sm font-bold truncate" style={{ color: 'var(--text-1)' }}>{p.label}</p>
              <p className="text-xs font-mono-tabular truncate" style={{ color: 'var(--text-3)' }}>{p.sub}</p>
            </div>
            <ArrowUpRight className="w-4 h-4 shrink-0" style={{ color: 'var(--brand)' }} />
          </a>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="surface-card p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search circulars by keyword (admit card, syllabus, date sheet)…"
            className="input-base pl-10"
            aria-label="Search exam circulars"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => {
            const active = activeFilter === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setActiveFilter(f)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--brand)' : 'var(--surface-inset)',
                  borderColor: active ? 'var(--brand)' : 'var(--border-1)',
                  color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
                }}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notices List */}
      {isFetching && !hasLoadedOnce ? (
        <NoticesSkeleton />
      ) : (
      <div className="surface-card divide-y overflow-hidden" style={{ borderColor: 'var(--border-1)' }}>
        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <BellRing className="w-7 h-7 mx-auto" style={{ color: 'var(--text-4)' }} />
            <p className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>No matching circulars found</p>
            <p className="text-xs" style={{ color: 'var(--text-3)' }}>Try clearing your search or selecting All.</p>
          </div>
        ) : (
          filtered.map((notice) => {
            const label = notice.tag || notice.tags?.[0] || 'NTA';
            return (
              <div
                key={notice.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--surface-hover)] transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge badge-terracotta">{label}</span>
                    {notice.isNew && <span className="badge badge-sage">Recent</span>}
                    <span className="inline-flex items-center gap-1 text-xs font-mono-tabular" style={{ color: 'var(--text-3)' }}>
                      <Calendar className="w-3.5 h-3.5" />
                      {notice.date}
                    </span>
                  </div>
                  <h2 className="text-sm sm:text-base font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                    {notice.title}
                  </h2>
                </div>

                <a
                  href={notice.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary text-xs py-2 px-3.5 shrink-0"
                >
                  Open Circular
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            );
          })
        )}
      </div>
      )}

      <div className="surface-inset px-5 py-3.5 flex items-center gap-2.5 text-xs" style={{ color: 'var(--text-3)' }}>
        <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--sage)' }} />
        <span>Always cross-check final exam schedules and admit cards directly on official NTA/CBSE domains before exam day.</span>
      </div>
    </div>
  );
}
