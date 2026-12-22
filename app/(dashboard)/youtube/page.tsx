'use client';

import { useState } from 'react';
import { PlaySquare, ExternalLink, Search, Users, ShieldCheck } from 'lucide-react';
import { YOUTUBE_CHANNELS } from '@/lib/catalog';

const TARGETS = ['All', 'JEE', 'NEET', 'Foundation'] as const;

export default function YouTubeHubPage() {
  const [target, setTarget] = useState<string>('All');
  const [search, setSearch] = useState('');

  const filtered = YOUTUBE_CHANNELS.filter((ch) => {
    const matchTarget = target === 'All' || ch.target.includes(target as 'JEE' | 'NEET' | 'Foundation');
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      ch.name.toLowerCase().includes(q) ||
      ch.subject.toLowerCase().includes(q) ||
      ch.desc.toLowerCase().includes(q);
    return matchTarget && matchSearch;
  });

  return (
    <div className="page-container pt-5 pb-8 md:py-10 space-y-5 md:space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-5 md:pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--text-1)' }}>
            Curated YouTube Educators
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-3)' }}>
            Trusted free JEE and NEET video lecture channels across India—organized by subject without algorithm distractions.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TARGETS.map((t) => {
            const active = target === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTarget(t)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--brand)' : 'var(--surface-card)',
                  borderColor: active ? 'var(--brand)' : 'var(--border-2)',
                  color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
                }}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }} />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search educator, subject, or channel…"
          className="input-base pl-10"
          aria-label="Search YouTube channels"
        />
      </div>

      {/* Channel Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((ch) => (
          <article key={ch.id} className="surface-card-interactive p-5 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: ch.isCL ? 'var(--brand-soft)' : 'var(--danger-soft)',
                    color: ch.isCL ? 'var(--brand)' : 'var(--danger)',
                  }}
                >
                  <PlaySquare className="w-5 h-5" />
                </div>

                <div className="flex flex-wrap gap-1.5 justify-end">
                  {ch.isCL && (
                    <span className="badge badge-terracotta">
                      <ShieldCheck className="w-3 h-3" /> Official
                    </span>
                  )}
                  {ch.target.map((t) => (
                    <span key={t} className={`badge ${t === 'JEE' ? 'badge-cobalt' : t === 'NEET' ? 'badge-sage' : 'badge-amber'}`}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-base font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                  {ch.name}
                </h2>
                <p className="text-xs font-mono-tabular mt-0.5" style={{ color: 'var(--text-3)' }}>
                  {ch.handle} · {ch.subject}
                </p>
              </div>

              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                {ch.desc}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t" style={{ borderColor: 'var(--border-1)' }}>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono-tabular font-semibold" style={{ color: 'var(--text-3)' }}>
                <Users className="w-3.5 h-3.5" />
                {ch.subs}
              </span>
              <a
                href={ch.link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary text-xs py-2 px-3.5"
              >
                Open Channel
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
