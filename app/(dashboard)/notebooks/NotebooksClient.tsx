'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Bookmark, AlertTriangle, ExternalLink } from 'lucide-react';
import { useStudyStore } from '@/lib/study-store';

type Tab = 'bookmarks' | 'mistakes';

export function NotebooksClient() {
  const { mounted, bookmarks, mistakes } = useStudyStore();
  const TAG_LABELS: Record<string, string> = { concept: 'Concept gap', calculation: 'Calculation slip', time: 'Time pressure' };
  const [tab, setTab] = useState<Tab>('bookmarks');

  const sorted = useMemo(() => [...bookmarks].sort((a, b) => (b.savedAt || '').localeCompare(a.savedAt || '')), [bookmarks]);

  if (!mounted) {
    return <div className="page-container py-8"><div className="h-24 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--surface-inset)' }} /></div>;
  }

  return (
    <div className="page-container py-6 md:py-8">
      <div className="max-w-5xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--text-4)' }}>Notebooks</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight" style={{ color: 'var(--text-1)' }}>Bookmarks and mistakes</h1>

        <div className="mt-6 inline-flex rounded-xl border p-1 gap-1" style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-card)' }}>
          {([
            { id: 'bookmarks', label: 'Bookmarks' },
            { id: 'mistakes', label: 'My mistakes' },
          ] as const).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                style={{ backgroundColor: active ? 'var(--brand-soft)' : 'transparent', color: active ? 'var(--brand)' : 'var(--text-2)' }}
                aria-pressed={active}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        {tab === 'bookmarks' ? (
          sorted.length === 0 ? (
            <div className="surface-card p-8 text-center max-w-xl">
              <Bookmark className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--text-4)' }} />
              <h2 className="text-lg font-semibold" style={{ color: 'var(--text-1)' }}>No bookmarks yet</h2>
              <Link href="/library" className="btn btn-primary mt-5 inline-flex">Browse resources</Link>
            </div>
          ) : (
            <div className="space-y-3 max-w-4xl">
              {sorted.map((b) => (
                <Link key={b.id} href={b.href} className="surface-card-interactive p-4 flex items-center justify-between gap-4 block">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--text-1)' }}>{b.title}</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-3)' }}>{b.type} · {b.subject}{b.savedAt ? ` · ${b.savedAt}` : ''}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 shrink-0" style={{ color: 'var(--text-4)' }} />
                </Link>
              ))}
            </div>
          )
        ) : mistakes.length === 0 ? (
          <div className="surface-card p-8 text-center max-w-xl">
            <AlertTriangle className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--text-4)' }} />
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-1)' }}>No mistakes collected yet</h2>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-3)' }}>Wrong and skipped questions from mocks and practice appear here automatically.</p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <Link href="/pyqs" className="btn btn-primary">Start practice</Link>
              <Link href="/cbt" className="btn btn-secondary">Take a mock</Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3 max-w-4xl">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <p className="text-sm" style={{ color: 'var(--text-3)' }}>
                {mistakes.filter((m) => !m.resolved).length} open · {mistakes.filter((m) => m.tag).length} tagged
              </p>
              <Link href="/review-mistakes" className="text-sm font-semibold hover:underline" style={{ color: 'var(--brand)' }}>Open Mistake Vault →</Link>
            </div>
            {mistakes.slice(0, 8).map((m) => (
              <div key={m.id} className="surface-card p-4 space-y-1.5" style={m.resolved ? { opacity: 0.75 } : undefined}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap break-words line-clamp-3" style={{ color: 'var(--text-1)' }}>{m.question}</p>
                <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                  {m.subject} · {m.chapter} · {m.source} · {m.result === 'wrong' ? 'Wrong' : 'Skipped'}
                  {m.tag ? ` · ${TAG_LABELS[m.tag]}` : ' · Untagged'}
                  {m.resolved ? ' · Understood' : ''}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
