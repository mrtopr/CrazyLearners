'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, RotateCcw, RotateCw, Shuffle, Trophy, X } from 'lucide-react';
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

const TAG_ACCENTS: Record<string, string> = {
  Formula: 'var(--accent)',
  'Rapid recall': 'var(--sage)',
  'NCERT trap': 'var(--amber)',
  'Memory hook': 'var(--text-4)',
  'Exam favourite': 'var(--brand)',
};

export type FlashcardExitDir = 'know' | 'learn' | null;

/**
 * A physical-card style flashcard: paper-stock front with a printed frame,
 * dot grid and oversized watermark numeral; an inverted ink answer face on
 * the reverse; two fanned cards peeking from the deck behind it; a soft
 * spring flip (CSS classes in globals.css) and a slide-out exit when graded.
 */
export function PhysicalFlashcard({
  card,
  flipped,
  onFlip,
  counterLabel,
  watermark,
  footerLabel,
  exitDir,
  stackCount,
}: {
  card: Flashcard;
  flipped: boolean;
  onFlip: () => void;
  counterLabel: string;
  watermark?: string;
  footerLabel?: string;
  exitDir: FlashcardExitDir;
  /** 0–2 spare cards peeking behind the top card. */
  stackCount: number;
}) {
  const accent = TAG_ACCENTS[card.tag] ?? 'var(--brand)';
  const stack = Math.max(0, Math.min(2, stackCount));

  return (
    <div className="relative mx-auto w-full max-w-[680px] pt-1 pb-7">
      {/* Ground shadow under the whole deck */}
      <div
        aria-hidden
        className="absolute inset-x-10 bottom-0 h-6 rounded-[100%]"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--text-1) 16%, transparent)',
          filter: 'blur(14px)',
        }}
      />
      {/* Fanned spare cards behind the top card */}
      {stack > 1 && (
        <div
          aria-hidden
          className="absolute"
          style={{
            top: 4,
            bottom: 28,
            left: 0,
            right: 0,
            borderRadius: 20,
            border: '1px solid var(--border-1)',
            backgroundColor: 'var(--surface-inset)',
            opacity: 0.55,
            transform: 'translateY(20px) rotate(1.6deg) scale(0.94)',
          }}
        />
      )}
      {stack > 0 && (
        <div
          aria-hidden
          className="absolute"
          style={{
            top: 4,
            bottom: 28,
            left: 0,
            right: 0,
            borderRadius: 20,
            border: '1px solid var(--border-1)',
            backgroundColor: 'var(--surface-card)',
            opacity: 0.85,
            transform: 'translateY(10px) rotate(-1.8deg) scale(0.97)',
          }}
        />
      )}

      {/* Enter animation + graded slide-out live on this wrapper so they
          never fight the inner 3D flip transform. */}
      <div
        className="flashcard-enter relative"
        style={{
          transition:
            'transform 0.3s cubic-bezier(0.5, 0, 0.8, 0.4), opacity 0.3s ease-in',
          transform:
            exitDir === 'know'
              ? 'translateX(58%) rotate(5deg)'
              : exitDir === 'learn'
                ? 'translateX(-58%) rotate(-5deg)'
                : 'translateX(0) rotate(0deg)',
          opacity: exitDir ? 0 : 1,
        }}
      >
        <button
          type="button"
          onClick={onFlip}
          aria-label={flipped ? 'Show question' : 'Reveal answer'}
          aria-pressed={flipped}
          className="flashcard-scene block w-full cursor-pointer rounded-[20px] text-left transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.995]"
        >
          <div
            className="flashcard-inner relative"
            style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
          >
            {/* ── Front: printed question card ── */}
            <div
              className="flashcard-face flashcard-paper relative flex h-[320px] flex-col sm:h-[348px]"
              style={{ color: 'var(--text-1)' }}
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-[5px]"
                style={{ backgroundColor: accent }}
              />
              <span
                aria-hidden
                className="flashcard-frame absolute inset-2.5 rounded-[14px]"
              />
              {watermark && (
                <span
                  aria-hidden
                  className="font-display pointer-events-none absolute -bottom-5 right-3 select-none text-[104px] leading-none font-bold"
                  style={{ opacity: 0.055 }}
                >
                  {watermark}
                </span>
              )}
              <div className="relative flex items-center justify-between gap-3 px-5 pt-5 sm:px-7">
                <span className={`badge ${TAG_STYLES[card.tag] ?? 'badge-neutral'}`}>
                  {card.tag}
                </span>
                <span
                  className="font-mono-tabular text-[10px] font-semibold tracking-[0.16em] uppercase sm:text-[11px]"
                  style={{ color: 'var(--text-3)' }}
                >
                  {counterLabel}
                </span>
              </div>
              <div
                className="relative mx-5 mt-4 border-t sm:mx-7"
                style={{ borderColor: 'var(--border-1)' }}
              />
              <div className="hide-scrollbar relative flex flex-1 items-center justify-center overflow-y-auto px-6 py-5 text-center sm:px-10">
                <p className="font-display text-[21px] leading-snug font-semibold text-balance sm:text-[25px]">
                  <MathText text={card.front} />
                </p>
              </div>
              <div className="relative flex items-center justify-between gap-3 px-5 pb-5 sm:px-7">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold"
                  style={{
                    borderColor: 'var(--border-2)',
                    color: 'var(--text-2)',
                    backgroundColor: 'color-mix(in srgb, var(--text-1) 4%, transparent)',
                  }}
                >
                  <RotateCw className="h-3.5 w-3.5" /> Tap to reveal
                </span>
                {footerLabel && (
                  <span
                    className="hidden min-w-0 truncate text-[11px] font-medium sm:block"
                    style={{ color: 'var(--text-4)' }}
                  >
                    {footerLabel}
                  </span>
                )}
              </div>
            </div>

            {/* ── Back: inverted ink answer card ── */}
            <div
              className="flashcard-face flashcard-back absolute inset-0 flex flex-col"
              style={{ transform: 'rotateY(180deg)' }}
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-[5px]"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, color-mix(in srgb, var(--brand-contrast) 55%, transparent), transparent)',
                }}
              />
              <span
                aria-hidden
                className="flashcard-frame absolute inset-2.5 rounded-[14px]"
              />
              <span
                aria-hidden
                className="font-display pointer-events-none absolute -bottom-5 right-3 select-none text-[104px] leading-none font-bold italic"
                style={{ opacity: 0.08 }}
              >
                A
              </span>
              <div className="relative flex items-center justify-between gap-3 px-5 pt-5 sm:px-7">
                <span
                  className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold tracking-wide uppercase"
                  style={{
                    borderColor:
                      'color-mix(in srgb, var(--brand-contrast) 35%, transparent)',
                    backgroundColor:
                      'color-mix(in srgb, var(--brand-contrast) 12%, transparent)',
                  }}
                >
                  <Check className="h-3 w-3" /> {card.tag} · Answer
                </span>
                <span
                  className="font-mono-tabular text-[10px] font-semibold tracking-[0.16em] uppercase sm:text-[11px]"
                  style={{
                    color: 'color-mix(in srgb, var(--brand-contrast) 65%, transparent)',
                  }}
                >
                  {counterLabel}
                </span>
              </div>
              <div
                className="relative mx-5 mt-4 border-t sm:mx-7"
                style={{
                  borderColor:
                    'color-mix(in srgb, var(--brand-contrast) 18%, transparent)',
                }}
              />
              <div className="hide-scrollbar relative flex flex-1 items-center justify-center overflow-y-auto px-6 py-5 text-center sm:px-10">
                <div className="text-base leading-relaxed font-medium text-pretty sm:text-lg">
                  <MathText text={card.back} />
                </div>
              </div>
              <div className="relative flex items-center justify-between gap-3 px-5 pb-5 sm:px-7">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold"
                  style={{
                    borderColor:
                      'color-mix(in srgb, var(--brand-contrast) 35%, transparent)',
                    backgroundColor:
                      'color-mix(in srgb, var(--brand-contrast) 10%, transparent)',
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Tap to flip back
                </span>
                {footerLabel && (
                  <span
                    className="hidden min-w-0 truncate text-[11px] font-medium sm:block"
                    style={{
                      color: 'color-mix(in srgb, var(--brand-contrast) 60%, transparent)',
                    }}
                  >
                    {footerLabel}
                  </span>
                )}
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}

function DeckCompleteStack() {
  return (
    <div aria-hidden className="relative mx-auto h-16 w-32">
      <div
        className="absolute inset-x-2 top-2 h-12 rounded-xl border"
        style={{
          backgroundColor: 'var(--surface-inset)',
          borderColor: 'var(--border-1)',
          transform: 'translateY(6px) rotate(3deg)',
        }}
      />
      <div
        className="absolute inset-x-1 top-1 h-12 rounded-xl border"
        style={{
          backgroundColor: 'var(--surface-card)',
          borderColor: 'var(--border-1)',
          transform: 'translateY(3px) rotate(-3deg)',
        }}
      />
      <span
        className="absolute inset-x-0 top-0 flex h-12 items-center justify-center rounded-xl border"
        style={{
          backgroundColor: 'var(--brand-soft)',
          color: 'var(--brand)',
          borderColor: 'var(--border-1)',
        }}
      >
        <Trophy className="h-6 w-6" />
      </span>
    </div>
  );
}

/**
 * Active-recall flashcard deck for a chapter. Cards flip on click;
 * the student self-marks Know / Still learning and the deck tracks
 * mastery per card with a completion summary.
 * Keys: Space flip · ← still learning · → knew it (after revealing).
 */
export function FlashcardDeck({ cards }: { cards: Flashcard[] }) {
  const [order, setOrder] = useState<number[]>(() => cards.map((_, i) => i));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [results, setResults] = useState<Record<number, boolean>>({});
  const [seed, setSeed] = useState(0);
  const [exitDir, setExitDir] = useState<FlashcardExitDir>(null);

  const knownCount = useMemo(() => Object.values(results).filter(Boolean).length, [results]);
  const done = Object.keys(results).length >= cards.length && cards.length > 0;
  const current = cards[order[index]];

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
    setExitDir(null);
    setResults({});
    setSeed((s) => s + 1);
  };

  const mark = (known: boolean) => {
    const cardIdx = order[index];
    setResults((prev) => ({ ...prev, [cardIdx]: known }));
    setFlipped(false);
    if (index < cards.length - 1) {
      setIndex((i) => i + 1);
    }
  };

  /** Slide the card out in the graded direction, then advance the deck. */
  const handleMark = (known: boolean) => {
    if (exitDir || done || !current) return;
    setExitDir(known ? 'know' : 'learn');
    window.setTimeout(() => {
      mark(known);
      setExitDir(null);
    }, 300);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.key === ' ') {
        // A focused button already flips on Space natively — avoid a double flip.
        if (document.activeElement?.closest('button')) return;
        e.preventDefault();
        if (!exitDir && !done) setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight' && flipped) {
        handleMark(true);
      } else if (e.key === 'ArrowLeft' && flipped) {
        handleMark(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // handleMark closes over the current card/index — re-subscribe per card.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flipped, exitDir, index, done]);

  if (cards.length === 0) {
    return (
      <div className="surface-card p-8 text-center text-sm" style={{ color: 'var(--text-3)' }}>
        No flashcards available for this chapter yet.
      </div>
    );
  }

  if (done) {
    const pct = Math.round((knownCount / cards.length) * 100);
    return (
      <div className="surface-card space-y-4 p-8 text-center" key={seed}>
        <DeckCompleteStack />
        <div>
          <p className="text-lg font-bold" style={{ color: 'var(--text-1)' }}>
            Deck complete — {knownCount}/{cards.length} known ({pct}%)
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-3)' }}>
            {pct === 100
              ? 'Perfect recall. Move on to a timed mock while it is fresh.'
              : 'Re-run the deck shuffled — the cards you miss are exactly what to revise next in the notes above.'}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => restart(true)} className="btn btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs">
            <Shuffle className="h-3.5 w-3.5" /> Shuffle &amp; retry
          </button>
          <button type="button" onClick={() => restart(false)} className="btn btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs">
            <RotateCcw className="h-3.5 w-3.5" /> Restart in order
          </button>
        </div>
      </div>
    );
  }

  if (!current) return null;
  const graded = results[order[index]] !== undefined ? 1 : 0;
  const progressPct = Math.round(((index + graded) / cards.length) * 100);
  const gradingLocked = !flipped || exitDir !== null;

  return (
    <div className="space-y-4" key={seed}>
      {/* Progress */}
      <div className="flex items-center gap-3">
        <span className="font-mono-tabular shrink-0 text-xs font-semibold" style={{ color: 'var(--text-3)' }}>
          Card {index + 1} / {cards.length}
        </span>
        <div className="h-2.5 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--surface-inset)' }}>
          <div
            className="h-full rounded-full transition-[width] duration-500 ease-out"
            style={{ width: `${progressPct}%`, backgroundColor: 'var(--brand)' }}
          />
        </div>
        <span className="font-mono-tabular shrink-0 text-xs" style={{ color: 'var(--sage)' }}>
          {knownCount} known
        </span>
        <button
          type="button"
          onClick={() => restart(true)}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-semibold hover:underline"
          style={{ color: 'var(--text-3)' }}
        >
          <Shuffle className="h-3.5 w-3.5" /> Shuffle
        </button>
      </div>

      {/* Physical card — remounts per card so the enter animation replays */}
      <PhysicalFlashcard
        key={order[index]}
        card={current}
        flipped={flipped}
        onFlip={() => {
          if (!exitDir) setFlipped((f) => !f);
        }}
        counterLabel={`Card ${String(index + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`}
        watermark={String(index + 1)}
        exitDir={exitDir}
        stackCount={cards.length - index - 1}
      />

      {/* Self-mark — unlocks once the answer has been revealed */}
      <div
        className="transition-all duration-300"
        style={{
          opacity: flipped ? 1 : 0.55,
          transform: flipped ? 'translateY(0)' : 'translateY(4px)',
        }}
      >
        <div className="flex gap-2.5">
          <button
            type="button"
            disabled={gradingLocked}
            onClick={() => handleMark(false)}
            title={flipped ? 'Still learning (←)' : 'Reveal the answer first'}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border px-4 py-3.5 text-sm font-bold shadow-sm transition enabled:hover:-translate-y-0.5 enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            style={{ borderColor: 'var(--danger)', color: 'var(--danger)', backgroundColor: 'var(--danger-soft)' }}
          >
            <X className="h-4 w-4" /> Still learning
            <kbd className="ml-1 hidden rounded border px-1 text-[10px] font-semibold opacity-70 sm:inline-block" style={{ borderColor: 'currentColor' }}>
              ←
            </kbd>
          </button>
          <button
            type="button"
            disabled={gradingLocked}
            onClick={() => handleMark(true)}
            title={flipped ? 'I knew it (→)' : 'Reveal the answer first'}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border px-4 py-3.5 text-sm font-bold shadow-sm transition enabled:hover:-translate-y-0.5 enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            style={{ borderColor: 'var(--sage)', color: 'var(--sage)', backgroundColor: 'var(--sage-soft)' }}
          >
            <Check className="h-4 w-4" /> I knew it
            <kbd className="ml-1 hidden rounded border px-1 text-[10px] font-semibold opacity-70 sm:inline-block" style={{ borderColor: 'currentColor' }}>
              →
            </kbd>
          </button>
        </div>
      </div>
      <p className="text-center text-[11px]" style={{ color: 'var(--text-4)' }}>
        {flipped
          ? 'Honest self-marking beats slow re-reading — active recall is how memory sticks.'
          : 'Think of the answer, tap the card to reveal it, then grade yourself.'}
        <span className="hidden sm:inline"> Space flips · ← / → grade</span>
      </p>
    </div>
  );
}
