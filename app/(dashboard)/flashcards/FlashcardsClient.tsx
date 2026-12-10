'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, Trophy, X } from 'lucide-react';
import {
  PhysicalFlashcard,
  type Flashcard,
  type FlashcardExitDir,
} from '@/app/components/FlashcardDeck';
import { useAuth } from '@/lib/auth-context';
import {
  compareSrsEntries,
  getClientId,
  loadRemoteProgress,
  mergeProgress,
  pushProgress,
  type SrsProgressEntry,
} from '@/lib/srs-sync';

export interface SrsCard extends Flashcard {
  key: string;
}

interface SrsState {
  box: number; // 1..4 learning, 5 = mastered
  due: string; // yyyy-mm-dd
  updatedAt?: string; // client-clock ISO stamp, written on signed-in marks
  clientId?: string; // per-install id for sync LWW tie-breaks
}

const STORAGE_KEY = 'cl-srs-v1';
const SYNCED_FOR_KEY = 'cl-srs-v1:synced-for';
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
  const [exitDir, setExitDir] = useState<FlashcardExitDir>(null);
  const [sessionDone, setSessionDone] = useState(0);
  const [sessionKnown, setSessionKnown] = useState(0);

  // Cross-device sync (signed-in only; guests stay pure localStorage).
  // lib/srs-sync fails soft everywhere, so nothing here can break the deck.
  const { user } = useAuth();
  const userId = user?.id;
  const userIdRef = useRef<string | undefined>(undefined);
  const pushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingPushRef = useRef(new Map<string, { userId: string; entry: SrsProgressEntry }>());

  const flushPendingPush = useCallback(() => {
    if (pushTimerRef.current) {
      clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }
    if (pendingPushRef.current.size === 0) return;
    const currentUserId = userIdRef.current;
    const entries: Record<string, SrsProgressEntry> = {};
    for (const [key, pending] of pendingPushRef.current) {
      if (currentUserId && pending.userId === currentUserId) entries[key] = pending.entry;
    }
    pendingPushRef.current.clear();
    if (Object.keys(entries).length === 0) return;
    try {
      void Promise.resolve(pushProgress(entries, currentUserId)).catch(() => {});
    } catch {
      // best-effort: the card stays dirty and re-pushes on the next mount
    }
  }, []);

  const schedulePush = useCallback(
    (cardKey: string, entry: SrsProgressEntry, forUserId: string) => {
      pendingPushRef.current.set(cardKey, { userId: forUserId, entry });
      if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
      pushTimerRef.current = setTimeout(() => {
        pushTimerRef.current = null;
        flushPendingPush();
      }, 1000);
    },
    [flushPendingPush],
  );

  useEffect(() => {
    userIdRef.current = userId;
    // Sign-out (or account switch) stops pushing immediately.
    if (!userId) pendingPushRef.current.clear();
  }, [userId]);

  useEffect(() => {
    const t = window.setTimeout(() => setStore(loadStore()), 0);
    return () => window.clearTimeout(t);
  }, [cards]);

  // Pull remote progress on mount / sign-in, merge per-card (LWW,
  // fill-gaps), persist the merged store locally, and push any local
  // rows that won or were absent remotely. A different user signing in
  // on this browser gets wholesale-replace from their own remote rows
  // so the previous user's leftovers are never pushed to their account.
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    (async () => {
      const remote = await loadRemoteProgress(userId);
      if (cancelled || !remote) return;

      try {
        let syncedFor: string | null = null;
        try {
          syncedFor = window.localStorage.getItem(SYNCED_FOR_KEY);
        } catch {
          // storage unavailable — treat as first-ever sign-in
        }

        const localNow = loadStore();
        let merged: Record<string, SrsState>;
        const entriesToPush: Record<string, SrsProgressEntry> = {};

        if (syncedFor !== null && syncedFor !== userId) {
          merged = { ...remote };
        } else {
          merged = { ...mergeProgress(localNow, remote) };
          const nowIso = new Date().toISOString();

          // Legacy survivors (no timestamp) are re-stamped only after
          // surviving the merge, then pushed (design section 4.1).
          for (const [key, entry] of Object.entries(merged)) {
            if (!entry.updatedAt) {
              merged[key] = {
                ...entry,
                updatedAt: nowIso,
                clientId: entry.clientId ?? getClientId(),
              };
            }
          }

          for (const [key, entry] of Object.entries(merged)) {
            const remoteEntry = remote[key];
            const localEntry = localNow[key];
            const isLocalWinner =
              !remoteEntry || (localEntry && compareSrsEntries(localEntry, remoteEntry) > 0);
            if (isLocalWinner) {
              entriesToPush[key] = {
                box: entry.box,
                due: entry.due,
                updatedAt: entry.updatedAt ?? nowIso,
                clientId: entry.clientId ?? getClientId(),
              };
            }
          }
        }

        setStore(merged);
        saveStore(merged);
        try {
          window.localStorage.setItem(SYNCED_FOR_KEY, userId);
        } catch {
          // storage unavailable — sync still worked from memory
        }

        if (Object.keys(entriesToPush).length > 0) {
          try {
            void Promise.resolve(pushProgress(entriesToPush, userId)).catch(() => {});
          } catch {
            // best-effort: local winners re-push on the next mount
          }
        }
      } catch {
        // sync is best-effort; the local store above stays untouched
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Best-effort flush of debounced pushes when the tab is hidden/closed
  // or the deck unmounts; missed pushes self-heal via the pull above.
  useEffect(() => {
    const flush = () => flushPendingPush();
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [flushPendingPush]);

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
    // Guests keep the exact pre-sync local shape; signed-in marks are
    // stamped so per-card last-write-wins can order them across devices.
    const updatedAt = userId ? new Date().toISOString() : undefined;
    const clientId = userId ? getClientId() : undefined;
    const nextEntry: SrsState =
      updatedAt && clientId
        ? { box: nextBox, due: nextDue, updatedAt, clientId }
        : { box: nextBox, due: nextDue };
    const nextStore = { ...store, [current.key]: nextEntry };
    setStore(nextStore);
    saveStore(nextStore);
    setFlipped(false);
    setSessionDone((n) => n + 1);
    if (known) setSessionKnown((n) => n + 1);
    if (userId && updatedAt && clientId) {
      try {
        window.localStorage.setItem(SYNCED_FOR_KEY, userId);
      } catch {
        // storage unavailable — the debounced push still attempts
      }
      schedulePush(
        current.key,
        { box: nextBox, due: nextDue, updatedAt, clientId },
        userId,
      );
    }
  };

  /** Slide the card out in the graded direction, then apply the SRS mark. */
  const handleMark = (known: boolean) => {
    if (exitDir || !current) return;
    setExitDir(known ? 'know' : 'learn');
    window.setTimeout(() => {
      mark(known);
      setExitDir(null);
    }, 300);
  };

  // Keys: Space flip · ← still learning · → knew it (once revealed).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.key === ' ') {
        // A focused button already flips on Space natively — avoid a double flip.
        if (document.activeElement?.closest('button')) return;
        e.preventDefault();
        if (!exitDir && current) setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight' && flipped) {
        handleMark(true);
      } else if (e.key === 'ArrowLeft' && flipped) {
        handleMark(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // handleMark closes over the current card — re-subscribe per card.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flipped, exitDir, current?.key]);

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
        <div className="h-2.5 flex-1 min-w-24 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-inset)' }}>
          <div className="h-full rounded-full transition-[width] duration-500 ease-out" style={{ width: `${progressPct}%`, backgroundColor: 'var(--brand)' }} />
        </div>
        <span className="badge badge-neutral shrink-0">Box {box} of 5</span>
      </div>

      {/* Physical card — remounts per card so the enter animation replays */}
      <PhysicalFlashcard
        key={current.key}
        card={current}
        flipped={flipped}
        onFlip={() => {
          if (!exitDir) setFlipped((f) => !f);
        }}
        counterLabel={`Box ${box} of 5`}
        watermark={String(box)}
        footerLabel={chapterTitle}
        exitDir={exitDir}
        stackCount={queue.length - 1}
      />

      {/* Self-mark — unlocks once the answer has been revealed */}
      <div
        className="transition-all duration-300"
        style={{
          opacity: flipped ? 1 : 0.55,
          transform: flipped ? 'translateY(0)' : 'translateY(4px)',
        }}
      >
        <div className="mx-auto flex max-w-[680px] gap-2.5">
          <button
            type="button"
            disabled={!flipped || exitDir !== null}
            onClick={() => handleMark(false)}
            title={flipped ? 'Still learning (←)' : 'Reveal the answer first'}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border px-4 py-3.5 text-sm font-bold shadow-sm transition enabled:hover:-translate-y-0.5 enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            style={{ borderColor: 'var(--danger)', color: 'var(--danger)', backgroundColor: 'var(--danger-soft)' }}
          >
            <X className="h-4 w-4" /> Still learning
            <span className="text-[11px] font-medium opacity-70">→ tomorrow</span>
            <kbd className="ml-1 hidden rounded border px-1 text-[10px] font-semibold opacity-70 sm:inline-block" style={{ borderColor: 'currentColor' }}>
              ←
            </kbd>
          </button>
          <button
            type="button"
            disabled={!flipped || exitDir !== null}
            onClick={() => handleMark(true)}
            title={flipped ? 'I knew it (→)' : 'Reveal the answer first'}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border px-4 py-3.5 text-sm font-bold shadow-sm transition enabled:hover:-translate-y-0.5 enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            style={{ borderColor: 'var(--sage)', color: 'var(--sage)', backgroundColor: 'var(--sage-soft)' }}
          >
            <Check className="h-4 w-4" /> I knew it
            <span className="text-[11px] font-medium opacity-70">
              → {box >= 5 ? 'mastered' : `+${INTERVAL_DAYS[Math.min(5, box + 1)]}d`}
            </span>
            <kbd className="ml-1 hidden rounded border px-1 text-[10px] font-semibold opacity-70 sm:inline-block" style={{ borderColor: 'currentColor' }}>
              →
            </kbd>
          </button>
        </div>
      </div>
      <p className="text-center text-[11px]" style={{ color: 'var(--text-4)' }}>
        {flipped
          ? 'Leitner boxes: known cards return after 1 → 3 → 7 days, then count as mastered.'
          : 'Think of the answer, tap the card to reveal it, then grade yourself.'}
        <span className="hidden sm:inline"> Space flips · ← / → grade</span>
      </p>
    </div>
  );
}
