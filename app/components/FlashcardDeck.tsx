'use client';

import { useMemo, useState } from 'react';
import { Check, Layers, RotateCcw, Shuffle, Trophy, X } from 'lucide-react';
import { MathText } from './MathText';

export interface Flashcard {
  front: string;
  back: string;
  tag: string;
}

const TAG_STYLES: Record<string, string> = {
  Formula: 'badge-cobalt',
  'Rapid recall': 'badge-sage',
  'NCERT trap': 'badge-amber',
  'Memory hook': 'badge-neutral',
  'Exam favourite': 'badge-terracotta',
};

/**
 * Active-recall flashcard deck for a chapter. Cards flip on click;
 * the student self-marks Know / Still learning and the deck tracks
 * mastery per card with a completion summary.
 */
export function FlashcardDeck({ cards }: { cards: Flashcard[] }) {
  const [order, setOrder] = useState<number[]>(() => cards.map((_, i) => i));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [results, setResults] = useState<Record<number, boolean>>({});
  const [seed, setSeed] = useState(0);

  const knownCount = useMemo(() => Object.values(results).filter(Boolean).length, [results]);
  const done = Object.keys(results).length >= cards.length && cards.length > 0;
  const current = cards[order[index]];

  if (cards.length === 0) {
    return (
      <div className="surface-card p-8 text-center text-sm" style={{ color: 'var(--text-3)' }}>
        No flashcards available for this chapter yet.
      </div>
    );
  }

  const restart = (shuffle: boolean) => {
    const idxs = cards.map((_, i) => i);
    if (shuffle) {
      for (let i = idxs.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [idxs[i], idxs[j]] = [idxs[j], idxs[i]];
      }
    }
    setOrder(idxs);
    setIndex(0);
    setFlipped(false);
    setResults({});
    setSeed((s) => s + 1);
  };

  const mark = (known: boolean) => {
    const cardIdx = order[index];
    setResults((prev) => ({ ...prev, [cardIdx]: known }));
    setFlipped(false);
    if (index < cards.length - 1) {
      window.setTimeout(() => setIndex((i) => i + 1), 120);
    }
  };

  if (done) {
    const pct = Math.round((knownCount / cards.length) * 100);
    return (
      <div className="surface-card p-8 text-center space-y-4" key={seed}>
        <span
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}
        >
          <Trophy className="w-7 h-7" />
        </span>
        <div>
          <p className="text-lg font-bold" style={{ color: 'var(--text-1)' }}>
            Deck complete — {knownCount}/{cards.length} known ({pct}%)
          </p>
          <p className="text-sm mt-1" style={{ color: 'var(--text-3)' }}>
            {pct === 100
              ? 'Perfect recall. Move on to a timed mock while it is fresh.'
              : 'Re-run the deck shuffled — the cards you miss are exactly what to revise next in the notes above.'}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => restart(true)} className="btn btn-primary text-xs py-2 px-4 inline-flex items-center gap-1.5">
            <Shuffle className="w-3.5 h-3.5" /> Shuffle &amp; retry
          </button>
          <button type="button" onClick={() => restart(false)} className="btn btn-secondary text-xs py-2 px-4 inline-flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" /> Restart in order
          </button>
        </div>
      </div>
    );
  }

  if (!current) return null;
  const progressPct = Math.round(((index + (results[order[index]] !== undefined ? 1 : 0)) / cards.length) * 100);

  return (
    <div className="space-y-4" key={seed}>
      {/* Progress */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-mono-tabular font-semibold shrink-0" style={{ color: 'var(--text-3)' }}>
          Card {index + 1} / {cards.length}
        </span>
        <div className="h-2 flex-1 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-inset)' }}>
          <div className="h-full rounded-full transition-all" style={{ width: `${progressPct}%`, backgroundColor: 'var(--brand)' }} />
        </div>
        <span className="text-xs font-mono-tabular shrink-0" style={{ color: 'var(--sage)' }}>
          {knownCount} known
        </span>
        <button
          type="button"
          onClick={() => restart(true)}
          className="inline-flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer shrink-0"
          style={{ color: 'var(--text-3)' }}
        >
          <Shuffle className="w-3.5 h-3.5" /> Shuffle
        </button>
      </div>

      {/* Flip card */}
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? 'Show question' : 'Reveal answer'}
        className="block w-full text-left cursor-pointer"
        style={{ perspective: '1200px' }}
      >
        <div
          className="relative min-h-56 transition-transform duration-500"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* Front */}
          <div
            className="surface-card absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <span className={`badge ${TAG_STYLES[current.tag] ?? 'badge-neutral'}`}>{current.tag}</span>
            <p className="text-xl sm:text-2xl font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
              <MathText text={current.front} />
            </p>
            <span className="text-xs font-semibold inline-flex items-center gap-1.5" style={{ color: 'var(--text-4)' }}>
              <Layers className="w-3.5 h-3.5" /> Think of the answer, then tap to flip
            </span>
          </div>
          {/* Back */}
          <div
            className="surface-card absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              backgroundColor: 'var(--surface-inset)',
            }}
          >
            <span className={`badge ${TAG_STYLES[current.tag] ?? 'badge-neutral'}`}>{current.tag} · answer</span>
            <div className="text-base sm:text-lg leading-relaxed" style={{ color: 'var(--text-1)' }}>
              <MathText text={current.back} />
            </div>
          </div>
        </div>
      </button>

      {/* Self-mark */}
      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={() => mark(false)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-3 text-sm font-bold cursor-pointer transition-opacity hover:opacity-85"
          style={{ borderColor: 'var(--danger)', color: 'var(--danger)', backgroundColor: 'var(--danger-soft)' }}
        >
          <X className="w-4 h-4" /> Still learning
        </button>
        <button
          type="button"
          onClick={() => mark(true)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-3 text-sm font-bold cursor-pointer transition-opacity hover:opacity-85"
          style={{ borderColor: 'var(--sage)', color: 'var(--sage)', backgroundColor: 'var(--sage-soft)' }}
        >
          <Check className="w-4 h-4" /> I knew it
        </button>
      </div>
      <p className="text-center text-[11px]" style={{ color: 'var(--text-4)' }}>
        Honest self-marking beats slow re-reading — active recall is how memory sticks.
      </p>
    </div>
  );
}
