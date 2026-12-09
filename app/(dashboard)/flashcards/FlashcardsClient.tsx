'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Layers, Trophy, X } from 'lucide-react';
import { MathText } from '@/app/components/MathText';
import type { Flashcard } from '@/app/components/FlashcardDeck';

export interface SrsCard extends Flashcard {
  key: string;
}

interface SrsState {
  box: number; // 1..4 learning, 5 = mastered
  due: string; // yyyy-mm-dd
}

const STORAGE_KEY = 'cl-srs-v1';
const INTERVAL_DAYS: Record<number, number> = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 30 };

function todayStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function loadStore(): Record<string, SrsState> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, SrsState>) : {};
  } catch {
    return {};
  }
}

function saveStore(store: Record<string, SrsState>) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // storage unavailable — progress stays in-memory for this session
  }
}

const TAG_STYLES: Record<string, string> = {
  Formula: 'badge-cobalt',
  'Rapid recall': 'badge-sage',
  'NCERT trap': 'badge-amber',
  'Memory hook': 'badge-neutral',
  'Exam favourite': 'badge-terracotta',
};

/**
 * Spaced-repetition deck for one chapter (Leitner boxes):
 * new → due today; "I knew it" promotes (1d → 3d → 7d → mastered),
 * "Still learning" drops back to box 1 due tomorrow.
 */
export function FlashcardsClient({
  cards,
  chapterTitle,
  chapterHref,
}: {
  cards: SrsCard[];
  chapterTitle: string;
  chapterHref: string;
}) {
  const [store, setStore] = useState<Record<string, SrsState>>({});
  const [flipped, setFlipped] = useState(false);
  const [sessionDone, setSessionDone] = useState(0);
  const [sessionKnown, setSessionKnown] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setStore(loadStore()), 0);
    return () => window.clearTimeout(t);
  }, [cards]);

  const today = todayStr();
  const queue = useMemo(() => {
    const due = cards.filter((c) => {
      const s = store[c.key];
      return !s || s.due <= today;
    });
    return due.sort((a, b) => (store[a.key]?.box ?? 1) - (store[b.key]?.box ?? 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cards, store]);

  const masteredCount = useMemo(
    () => cards.filter((c) => (store[c.key]?.box ?? 0) >= 5).length,
    [cards, store],
  );
  const startedCount = useMemo(
    () => cards.filter((c) => store[c.key]).length,
    [cards, store],
  );

  const current = queue[0];

  const mark = (known: boolean) => {
    if (!current) return;
    const prevBox = store[current.key]?.box ?? 1;
    const nextBox = known ? Math.min(5, prevBox + 1) : 1;
    const nextDue = todayStr(known ? INTERVAL_DAYS[nextBox] : 1);
    const nextStore = { ...store, [current.key]: { box: nextBox, due: nextDue } };
    setStore(nextStore);
    saveStore(nextStore);
    setFlipped(false);
    setSessionDone((n) => n + 1);
    if (known) setSessionKnown((n) => n + 1);
  };

  if (cards.length === 0) {
    return (
      <div className="surface-card p-8 text-center text-sm" style={{ color: 'var(--text-3)' }}>
        No flashcards for this chapter yet.
      </div>
    );
  }

  if (!current) {
    return (
      <div className="surface-card p-8 text-center space-y-4">
        <span
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}
        >
          <Trophy className="w-7 h-7" />
        </span>
        <div>
          <p className="text-lg font-bold" style={{ color: 'var(--text-1)' }}>
            All caught up for today
          </p>
          <p className="text-sm mt-1 leading-relaxed" style={{ color: 'var(--text-3)' }}>
            You reviewed {sessionDone} card{sessionDone === 1 ? '' : 's'} this session
            {sessionKnown > 0 ? ` (${sessionKnown} known)` : ''}. {masteredCount} of {cards.length} cards
            are mastered — the rest are scheduled and will return on their due day.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href={chapterHref} className="btn btn-secondary text-xs py-2 px-4">
            Back to chapter notes
          </Link>
          <Link href="/flashcards" className="btn btn-primary text-xs py-2 px-4">
            Choose another chapter
          </Link>
        </div>
      </div>
    );
  }

  const box = store[current.key]?.box ?? 1;
  const progressPct = Math.round((startedCount / cards.length) * 100);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs font-mono-tabular font-semibold shrink-0" style={{ color: 'var(--text-3)' }}>
          {queue.length} due today · {masteredCount}/{cards.length} mastered
        </span>
        <div className="h-2 flex-1 min-w-24 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-inset)' }}>
          <div className="h-full rounded-full transition-all" style={{ width: `${progressPct}%`, backgroundColor: 'var(--brand)' }} />
        </div>
        <span className="badge badge-neutral shrink-0">Box {box} of 5</span>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? 'Show question' : 'Reveal answer'}
        className="block w-full text-left cursor-pointer"
        style={{ perspective: '1200px' }}
      >
        <div
          className="relative min-h-56 transition-transform duration-500"
          style={{ transformStyle: 'preserve-3d', transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
        >
          <div
            className="surface-card absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <span className={`badge ${TAG_STYLES[current.tag] ?? 'badge-neutral'}`}>{current.tag}</span>
            <p className="text-xl sm:text-2xl font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
              <MathText text={current.front} />
            </p>
            <span className="text-xs font-semibold inline-flex items-center gap-1.5" style={{ color: 'var(--text-4)' }}>
              <Layers className="w-3.5 h-3.5" /> Think, then tap to flip — {chapterTitle}
            </span>
          </div>
          <div
            className="surface-card absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', backgroundColor: 'var(--surface-inset)' }}
          >
            <span className={`badge ${TAG_STYLES[current.tag] ?? 'badge-neutral'}`}>{current.tag} · answer</span>
            <div className="text-base sm:text-lg leading-relaxed" style={{ color: 'var(--text-1)' }}>
              <MathText text={current.back} />
            </div>
          </div>
        </div>
      </button>

      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={() => mark(false)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-3 text-sm font-bold cursor-pointer transition-opacity hover:opacity-85"
          style={{ borderColor: 'var(--danger)', color: 'var(--danger)', backgroundColor: 'var(--danger-soft)' }}
        >
          <X className="w-4 h-4" /> Still learning → tomorrow
        </button>
        <button
          type="button"
          onClick={() => mark(true)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-3 text-sm font-bold cursor-pointer transition-opacity hover:opacity-85"
          style={{ borderColor: 'var(--sage)', color: 'var(--sage)', backgroundColor: 'var(--sage-soft)' }}
        >
          <Check className="w-4 h-4" /> I knew it → next level
        </button>
      </div>
      <p className="text-center text-[11px]" style={{ color: 'var(--text-4)' }}>
        Leitner boxes: known cards return after 1 → 3 → 7 days, then count as mastered. Progress is saved on this device.
      </p>
    </div>
  );
}
