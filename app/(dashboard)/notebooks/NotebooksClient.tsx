'use client';

import { useState } from 'react';
import { BookmarksClient } from '../bookmarks/BookmarksClient';
import { ReviewMistakesClient } from '../review-mistakes/ReviewMistakesClient';

type Tab = 'bookmarks' | 'mistakes';

export function NotebooksClient() {
  const [tab, setTab] = useState<Tab>('bookmarks');

  return (
    <div className="page-container py-6 md:py-8">
      <div className="max-w-5xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--text-4)' }}>Notebooks</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight" style={{ color: 'var(--text-1)' }}>Bookmarks and mistakes</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-3)' }}>Keep the questions worth revisiting in one place.</p>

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
                style={{
                  backgroundColor: active ? 'var(--brand-soft)' : 'transparent',
                  color: active ? 'var(--brand)' : 'var(--text-2)',
                }}
                aria-pressed={active}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 -mx-4 sm:-mx-6 lg:-mx-8">
        {tab === 'bookmarks' ? <BookmarksClient /> : <ReviewMistakesClient />}
      </div>
    </div>
  );
}