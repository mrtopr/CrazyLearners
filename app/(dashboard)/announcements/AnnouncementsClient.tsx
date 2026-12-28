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
  dateISO?: string;
  type?: string;
  tag?: string;
  tags?: string[];
  isNew?: boolean;
  link: string;
}

const SEEN_NOTICES_KEY = 'cl-notices-seen-v1';
const POLL_MS = 60_000;

function loadSeenIds(): string[] | null {
  try {
    const raw = window.localStorage.getItem(SEEN_NOTICES_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : null;
  } catch {
    return null;
  }
}

function saveSeenIds(ids: string[]) {
  try {
    window.localStorage.setItem(SEEN_NOTICES_KEY, JSON.stringify(ids.slice(-200)));
    // Tell any mounted notification bell right away: these are read now,
    // so its toast/badge must clear instead of popping up again.
    ids.slice(-200).forEach((id) => {
      window.dispatchEvent(new CustomEvent('cl-notices-update', { detail: { id, source: 'announcements-page' } }));
    });
  } catch {
    // storage unavailable — new-arrival badges simply won't persist
  }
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
  const [freshIds, setFreshIds] = useState<string[]>([]);
  const [showNewOnly, setShowNewOnly] = useState(false);

  const loadNotices = useCallback(async (opts?: { fresh?: boolean; silent?: boolean }) => {
    if (!opts?.silent) setIsFetching(true);
    try {
      const url = opts?.fresh ? '/api/notices?fresh=1' : '/api/notices';
      const res = await fetch(url, { cache: opts?.fresh ? 'no-store' : 'default' });
      const json = await res.json();
      if (Array.isArray(json.data) && json.data.length > 0) {
        const incoming = json.data as NoticeItem[];
        // Genuinely-new detection: ids not in the seen set from previous
        // visits/polls. First-ever visit just seeds the set (no badges).
        const seen = loadSeenIds();
        const incomingIds = incoming.map((n) => String(n.id));
        if (seen !== null) {
          const unseen = incomingIds.filter((id) => !seen.includes(id));
          setFreshIds((prev) => Array.from(new Set([...prev, ...unseen])));
        }
        saveSeenIds(Array.from(new Set([...(seen || []), ...incomingIds])));
        setNotices(incoming);
        setLiveOk(Boolean(json.success));
        const stamp = json.fetchedAt
          ? new Date(json.fetchedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
          : new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        setLastSynced(stamp);
      }
    } catch {
      setLiveOk(false);
    } finally {
      if (!opts?.silent) setIsFetching(false);
      setHasLoadedOnce(true);
    }
  }, []);

  // Initial load + realtime polling while the page stays open: a new
  // NTA circular appears within ~a minute, no reload or manual refresh.
  useEffect(() => {
    loadNotices();
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadNotices({ silent: true });
      }
    }, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        void loadNotices({ silent: true });
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [loadNotices]);

  const filtered = notices.filter((n) => {
    const tagStr = [n.tag || '', ...(n.tags || []), n.title].join(' ').toLowerCase();
    const matchFilter = activeFilter === 'All' || tagStr.includes(activeFilter.toLowerCase());
    const q = search.trim().toLowerCase();
    const matchSearch = !q || n.title.toLowerCase().includes(q);
    const matchNew = !showNewOnly || n.isNew || freshIds.includes(String(n.id));
    return matchFilter && matchSearch && matchNew;
  });

  return (
    <div className="page-container pt-5 pb-8 md:py-10 space-y-5 md:space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-5 md:pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--text-1)' }}>
            Official NTA &amp; Exam Notices
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {isFetching && hasLoadedOnce ? (
            <Spinner size="xs" label="Syncing NTA feed…" />
          ) : (
            lastSynced && (
              <span className="text-right">
                <span className="block text-xs font-mono-tabular" style={{ color: 'var(--text-3)' }}>
                  {liveOk ? 'Live · synced' : 'Fallback portals'} · {lastSynced}
                </span>
                <span className="block text-[10px]" style={{ color: 'var(--text-4)' }}>
                  Auto-syncs every 60s
                </span>
              </span>
            )
          )}
          <button
            type="button"
            onClick={() => void loadNotices({ fresh: true })}
            disabled={isFetching}
            className="btn btn-secondary text-xs py-2 px-3.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh Feed
          </button>
        </div>
      </div>

      {/* New arrivals since last visit */}
      {freshIds.length > 0 && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm"
          style={{ borderColor: 'var(--amber)', backgroundColor: 'var(--amber-soft)', color: 'var(--text-1)' }}
        >
          <span className="inline-flex items-center gap-2 font-semibold">
            <BellRing className="h-4 w-4" style={{ color: 'var(--amber)' }} />
            {freshIds.length} new notice{freshIds.length === 1 ? '' : 's'} arrived since your last visit
          </span>
          <button
            type="button"
            onClick={() => setShowNewOnly((v) => !v)}
            className="text-xs font-bold hover:underline"
            style={{ color: 'var(--amber)' }}
          >
            {showNewOnly ? 'Show all notices' : 'Show only new'}
          </button>
        </div>
      )}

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
                    {(notice.isNew || freshIds.includes(String(notice.id))) && (
                      <span className="badge badge-sage">NEW</span>
                    )}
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
