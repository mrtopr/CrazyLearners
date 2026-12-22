'use client';

import { useState, useEffect } from 'react';
import { Send, ExternalLink, Search, Users, ShieldCheck } from 'lucide-react';
import { TELEGRAM_CHANNELS } from '@/lib/catalog';

export default function TelegramHubPage() {
  const [category, setCategory] = useState<string>('All');
  const [tag, setTag] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [liveCounts, setLiveCounts] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    const targets = TELEGRAM_CHANNELS.filter((c) => c.scrapeKey);
    Promise.allSettled(
      targets.map(async (c) => {
        const res = await fetch(`/api/telegram?channel=${encodeURIComponent(c.scrapeKey!)}`);
        const json = await res.json();
        if (active && json?.success && json?.subscribers && json.subscribers !== 'Unknown' && json.subscribers !== 'N/A') {
          setLiveCounts((prev) => ({ ...prev, [c.id]: json.subscribers }));
        }
      })
    );
    return () => {
      active = false;
    };
  }, []);

  const filtered = TELEGRAM_CHANNELS.filter((ch) => {
    const matchCat = category === 'All' || ch.category === category;
    const matchTag = tag === 'All' || ch.tags.includes(tag) || ch.tags.includes('All');
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q || ch.name.toLowerCase().includes(q) || ch.desc.toLowerCase().includes(q) || ch.handle.toLowerCase().includes(q);
    return matchCat && matchTag && matchSearch;
  });

  return (
    <div className="page-container pt-5 pb-8 md:py-10 space-y-5 md:space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-5 md:pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--text-1)' }}>
            CrazyLearners Telegram Network
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-3)' }}>
            Direct access to CrazyLearners&apos; JEE, NEET, and Mindmaps Telegram channels for instant PDF drops and daily exam alerts.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', 'CrazyLearners', 'Partner'].map((c) => {
            const active = category === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--brand)' : 'var(--surface-card)',
                  borderColor: active ? 'var(--brand)' : 'var(--border-2)',
                  color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
                }}
              >
                {c === 'CrazyLearners' ? 'Official CL' : c}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search channels by stream or handle…"
            className="input-base pl-10"
            aria-label="Search Telegram channels"
          />
        </div>

        <div className="flex gap-1.5">
          {['All', 'JEE', 'NEET'].map((t) => {
            const active = tag === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTag(t)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--text-1)' : 'var(--surface-inset)',
                  borderColor: active ? 'var(--text-1)' : 'var(--border-1)',
                  color: active ? 'var(--surface-bg)' : 'var(--text-2)',
                }}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((ch) => {
          const members = liveCounts[ch.id] || ch.members;
          return (
            <article key={ch.id} className="surface-card-interactive p-5 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <Send className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {ch.isCL && (
                      <span className="badge badge-sage">
                        <ShieldCheck className="w-3 h-3" /> Verified CL
                      </span>
                    )}
                    <span className="badge badge-neutral">{ch.category === 'CrazyLearners' ? 'Official' : 'Partner'}</span>
                  </div>
                </div>

                <div>
                  <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>
                    {ch.name}
                  </h2>
                  <p className="text-xs font-mono-tabular mt-0.5" style={{ color: 'var(--accent)' }}>
                    @{ch.handle}
                  </p>
                </div>

                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                  {ch.desc}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t" style={{ borderColor: 'var(--border-1)' }}>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono-tabular font-semibold" style={{ color: 'var(--text-3)' }}>
                  <Users className="w-3.5 h-3.5" />
                  {members}
                </span>
                <a
                  href={ch.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary text-xs py-2 px-3.5"
                >
                  Join Channel
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
