'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Pause, Play, RotateCcw, Coffee, Brain, Maximize2 } from 'lucide-react';
import { FOCUS_TASKS_EVENT, loadLocalTasks } from '@/lib/focus-tasks';

export type FocusPhase = 'focus' | 'break';

export interface FocusPreset {
  label: string;
  focusMin: number;
  breakMin: number;
}

export const FOCUS_PRESETS: FocusPreset[] = [
  { label: '25 · 5', focusMin: 25, breakMin: 5 },
  { label: '50 · 10', focusMin: 50, breakMin: 10 },
  { label: '90 · 15', focusMin: 90, breakMin: 15 },
];

const SESSION_KEY = 'cl-focus-sessions-v1';
const TIMER_KEY = 'cl-focus-timer-v1';

export function formatFocusTime(totalSec: number) {
  const m = Math.floor(Math.max(0, totalSec) / 60);
  const s = Math.max(0, totalSec) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadSessions(): number {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date?: string; count?: number };
    return parsed.date === todayKey() && typeof parsed.count === 'number' ? parsed.count : 0;
  } catch {
    return 0;
  }
}

function saveSessions(count: number) {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ date: todayKey(), count }));
    const histRaw = window.localStorage.getItem(HISTORY_KEY);
    const hist = histRaw ? (JSON.parse(histRaw) as Record<string, number>) : {};
    hist[todayKey()] = count;
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(hist));
  } catch {
    // storage unavailable — session count simply stays in memory
  }
}

const HISTORY_KEY = 'cl-focus-history-v1';

/** Per-day completed focus sessions: { 'yyyy-mm-dd': count }. */
export function loadFocusHistory(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

interface PersistedTimer {
  presetIdx: number;
  phase: FocusPhase;
  running: boolean;
  engaged: boolean;
  endAt: number | null;
  remainingSec: number;
}

interface FocusTimerContextValue {
  presetIdx: number;
  phase: FocusPhase;
  running: boolean;
  engaged: boolean;
  remainingSec: number;
  totalSec: number;
  progress: number;
  sessions: number;
  justFinished: boolean;
  /** Set on every phase completion so task panels can count pomodoros. */
  lastCompletion: { kind: 'natural' | 'skip'; phase: FocusPhase; at: number } | null;
  selectPreset: (idx: number) => void;
  toggleRun: () => void;
  resetTimer: () => void;
  skipPhase: () => void;
}

const FocusTimerContext = createContext<FocusTimerContextValue | null>(null);

export function useFocusTimer(): FocusTimerContextValue {
  const ctx = useContext(FocusTimerContext);
  if (!ctx) throw new Error('useFocusTimer must be used inside <FocusTimerProvider>');
  return ctx;
}

function phaseTotal(phase: FocusPhase, presetIdx: number) {
  const preset = FOCUS_PRESETS[presetIdx] ?? FOCUS_PRESETS[0];
  return (phase === 'focus' ? preset.focusMin : preset.breakMin) * 60;
}

export function FocusTimerProvider({ children }: { children: React.ReactNode }) {
  const [presetIdx, setPresetIdx] = useState(0);
  const [phase, setPhase] = useState<FocusPhase>('focus');
  const [running, setRunning] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [remainingSec, setRemainingSec] = useState(FOCUS_PRESETS[0].focusMin * 60);
  const [sessions, setSessions] = useState(0);
  const [justFinished, setJustFinished] = useState(false);
  const [lastCompletion, setLastCompletion] = useState<FocusTimerContextValue['lastCompletion']>(null);
  const [hydrated, setHydrated] = useState(false);

  const endAtRef = useRef<number | null>(null);
  const stateRef = useRef({ presetIdx, phase, remainingSec, engaged });

  useEffect(() => {
    stateRef.current = { presetIdx, phase, remainingSec, engaged };
  }, [presetIdx, phase, remainingSec, engaged]);

  const totalSec = phaseTotal(phase, presetIdx);

  const persist = useCallback(
    (next: Partial<PersistedTimer>) => {
      try {
        const cur = stateRef.current;
        const data: PersistedTimer = {
          presetIdx: next.presetIdx ?? cur.presetIdx,
          phase: next.phase ?? cur.phase,
          running: next.running ?? false,
          engaged: next.engaged ?? cur.engaged,
          endAt: next.endAt ?? null,
          remainingSec: next.remainingSec ?? cur.remainingSec,
        };
        window.localStorage.setItem(TIMER_KEY, JSON.stringify(data));
      } catch {
        // storage unavailable — timer still works in-memory
      }
    },
    [],
  );

  const completePhase = useCallback(
    (source: 'natural' | 'skip' = 'natural') => {
      const cur = stateRef.current;
      endAtRef.current = null;
      setRunning(false);
      setLastCompletion({ kind: source, phase: cur.phase, at: Date.now() });
      if (cur.phase === 'focus') {
        // Only natural completions count as a finished pomodoro; every
        // 4th one earns a long break.
        let breakSec = phaseTotal('break', cur.presetIdx);
        if (source === 'natural') {
          const completedToday = loadSessions() + 1;
          saveSessions(completedToday);
          setSessions(completedToday);
          if (completedToday % 4 === 0) breakSec = 15 * 60;
        }
        setPhase('break');
        setRemainingSec(breakSec);
        persist({ phase: 'break', running: false, endAt: null, remainingSec: breakSec });
      } else {
        setPhase('focus');
        const left = phaseTotal('focus', cur.presetIdx);
        setRemainingSec(left);
        persist({ phase: 'focus', running: false, endAt: null, remainingSec: left, engaged: false });
        setEngaged(false);
      }
      setJustFinished(true);
    },
    [persist],
  );

  // Restore persisted timer once on mount (survives navigation + reload).
  useEffect(() => {
    let cancelled = false;
    const t = window.setTimeout(() => {
      if (cancelled) return;
      setSessions(loadSessions());
    try {
      const raw = window.localStorage.getItem(TIMER_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as PersistedTimer;
        const idx = FOCUS_PRESETS[saved.presetIdx] ? saved.presetIdx : 0;
        const ph: FocusPhase = saved.phase === 'break' ? 'break' : 'focus';
        setPresetIdx(idx);
        setPhase(ph);
        setEngaged(Boolean(saved.engaged));
        if (saved.running && saved.endAt && saved.endAt > Date.now()) {
          endAtRef.current = saved.endAt;
          setRunning(true);
          setRemainingSec(Math.max(0, Math.round((saved.endAt - Date.now()) / 1000)));
        } else if (saved.running && saved.endAt && saved.endAt <= Date.now()) {
          // Finished while away — settle exactly like a live completion.
          if (ph === 'focus') {
            const completedToday = loadSessions() + 1;
            saveSessions(completedToday);
            setSessions(completedToday);
            const breakSec = completedToday % 4 === 0 ? 15 * 60 : phaseTotal('break', idx);
            setPhase('break');
            setRemainingSec(breakSec);
            setJustFinished(true);
            setLastCompletion({ kind: 'natural', phase: 'focus', at: Date.now() });
            persist({
              presetIdx: idx,
              phase: 'break',
              running: false,
              endAt: null,
              remainingSec: breakSec,
              engaged: Boolean(saved.engaged),
            });
          } else {
            setPhase('focus');
            setRemainingSec(phaseTotal('focus', idx));
            persist({
              presetIdx: idx,
              phase: 'focus',
              running: false,
              endAt: null,
              remainingSec: phaseTotal('focus', idx),
              engaged: false,
            });
            setEngaged(false);
          }
          setRunning(false);
        } else {
          setRemainingSec(
            typeof saved.remainingSec === 'number' && saved.remainingSec > 0
              ? saved.remainingSec
              : phaseTotal(ph, idx),
          );
        }
      }
    } catch {
      // corrupted storage — start fresh
    }
      setHydrated(true);
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [persist]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      if (endAtRef.current === null) return;
      const left = Math.round((endAtRef.current - Date.now()) / 1000);
      if (left <= 0) {
        window.clearInterval(timer);
        completePhase();
      } else {
        setRemainingSec(left);
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [running, completePhase]);

  const selectPreset = useCallback(
    (idx: number) => {
      endAtRef.current = null;
      setRunning(false);
      setPresetIdx(idx);
      setPhase('focus');
      setEngaged(false);
      const total = phaseTotal('focus', idx);
      setRemainingSec(total);
      setJustFinished(false);
      persist({ presetIdx: idx, phase: 'focus', running: false, endAt: null, remainingSec: total, engaged: false });
    },
    [persist],
  );

  const toggleRun = useCallback(() => {
    if (running) {
      endAtRef.current = null;
      setRunning(false);
      persist({ running: false, endAt: null, remainingSec: stateRef.current.remainingSec });
      return;
    }
    setJustFinished(false);
    setEngaged(true);
    const endAt = Date.now() + stateRef.current.remainingSec * 1000;
    endAtRef.current = endAt;
    setRunning(true);
    persist({ running: true, endAt, engaged: true, remainingSec: stateRef.current.remainingSec });
  }, [running, persist]);

  const resetTimer = useCallback(() => {
    endAtRef.current = null;
    setRunning(false);
    setEngaged(false);
    const total = phaseTotal(stateRef.current.phase, stateRef.current.presetIdx);
    setRemainingSec(total);
    setJustFinished(false);
    persist({ running: false, endAt: null, remainingSec: total, engaged: false });
  }, [persist]);

  const skipPhase = useCallback(() => {
    completePhase('skip');
  }, [completePhase]);

  const value: FocusTimerContextValue = {
    presetIdx,
    phase,
    running,
    engaged,
    remainingSec,
    totalSec,
    progress: totalSec === 0 ? 0 : 1 - remainingSec / totalSec,
    sessions,
    justFinished,
    lastCompletion,
    selectPreset,
    toggleRun,
    resetTimer,
    skipPhase,
  };

  void hydrated;
  return <FocusTimerContext.Provider value={value}>{children}</FocusTimerContext.Provider>;
}

/** Dashboard card UI for the shared focus timer. */
export function FocusTimer() {
  const {
    presetIdx,
    phase,
    running,
    engaged,
    remainingSec,
    sessions,
    justFinished,
    selectPreset,
    toggleRun,
    resetTimer,
  } = useFocusTimer();
  const statusLabel = running
    ? phase === 'focus' ? 'Focusing' : 'Break'
    : engaged ? 'Paused' : 'Ready';
  const isLive = running;

  const totalSec = phaseTotal(phase, presetIdx);
  const progress = totalSec === 0 ? 0 : 1 - remainingSec / totalSec;
  const R = 34;
  const CIRC = 2 * Math.PI * R;

  const [activeFocusTask, setActiveFocusTask] = useState<string | null>(null);

  useEffect(() => {
    const read = () => {
      try {
        const activeId = window.localStorage.getItem('cl-focus-active-task-v1');
        const task = loadLocalTasks().find((t) => t.id === activeId && !t.isDone);
        setActiveFocusTask(
          task
            ? `${task.title} · ${task.donePomodoros}/${task.estPomodoros}`
            : null,
        );
      } catch {
        setActiveFocusTask(null);
      }
    };
    const t = window.setTimeout(read, 0);
    window.addEventListener(FOCUS_TASKS_EVENT, read);
    window.addEventListener('storage', read);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener(FOCUS_TASKS_EVENT, read);
      window.removeEventListener('storage', read);
    };
  }, []);

  return (
    <section className="surface-card p-5 sm:p-6" aria-label="Focus timer">
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="relative h-24 w-24 shrink-0 mx-auto sm:mx-0">
          <svg viewBox="0 0 80 80" className="h-24 w-24 -rotate-90">
            <circle cx="40" cy="40" r={R} fill="none" strokeWidth="7" style={{ stroke: 'var(--surface-inset)' }} />
            <circle
              cx="40"
              cy="40"
              r={R}
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC * (1 - progress)}
              style={{ stroke: phase === 'focus' ? 'var(--brand)' : 'var(--sage)', transition: 'stroke-dashoffset 0.3s linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono-tabular text-lg font-bold leading-none" style={{ color: 'var(--text-1)' }}>
              {formatFocusTime(remainingSec)}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider mt-1.5" style={{ color: 'var(--text-3)' }}>
              {isLive && <span className="cl-pulse-dot h-1.5 w-1.5 rounded-full" style={{ backgroundColor: phase === 'focus' ? 'var(--brand)' : 'var(--sage)' }} aria-hidden="true" />}
              {statusLabel}
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
              {phase === 'focus' ? <Brain className="w-4 h-4" style={{ color: 'var(--brand)' }} /> : <Coffee className="w-4 h-4" style={{ color: 'var(--sage)' }} />}
              Focus Timer
            </h2>
            <span className="flex items-center gap-2">
              <span className="text-xs font-mono-tabular" style={{ color: 'var(--text-3)' }}>
                {sessions} session{sessions === 1 ? '' : 's'} today
              </span>
              <Link href="/focus" className="inline-flex items-center gap-1 text-xs font-bold hover:underline" style={{ color: 'var(--brand)' }}>
                <Maximize2 className="w-3.5 h-3.5" /> Focus room
              </Link>
            </span>
          </div>

          {justFinished && (
            <p className="text-xs font-semibold" style={{ color: phase === 'break' ? 'var(--sage)' : 'var(--brand)' }}>
              {phase === 'break' ? 'Session complete — take your break.' : 'Break over — back to focus when ready.'}
            </p>
          )}

          {activeFocusTask && (
            <p className="truncate text-xs font-semibold" style={{ color: 'var(--brand)' }}>
              Now: {activeFocusTask}
            </p>
          )}

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Timer presets (focus minutes · break minutes)">
            {FOCUS_PRESETS.map((p, i) => (
              <button
                key={p.label}
                type="button"
                onClick={() => selectPreset(i)}
                className="px-3 py-1.5 rounded-full sm:rounded-lg text-xs font-semibold border transition-colors cursor-pointer font-mono-tabular"
                style={{
                  backgroundColor: presetIdx === i && phase === 'focus' ? 'var(--brand)' : 'var(--surface-inset)',
                  borderColor: presetIdx === i && phase === 'focus' ? 'var(--brand)' : 'var(--border-1)',
                  color: presetIdx === i && phase === 'focus' ? 'var(--brand-contrast)' : 'var(--text-2)',
                }}
                aria-pressed={presetIdx === i}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleRun}
              className="btn btn-primary text-xs px-5 py-2.5 inline-flex items-center gap-1.5 min-h-11"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pause' : phase === 'focus' ? 'Start focus' : 'Start break'}
            </button>
            <button
              type="button"
              onClick={resetTimer}
              className="btn btn-secondary text-xs px-4 py-2.5 inline-flex items-center gap-1.5 min-h-11"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Floating mini timer shown (in every dashboard screen) once a session has
 * started. Tap the ring to open the full-screen focus room; the small
 * button pauses/resumes without navigating.
 */
export function FloatingFocusTimer() {
  const pathname = usePathname();
  const { running, engaged, remainingSec, totalSec, phase, toggleRun } = useFocusTimer();

  if (!engaged || pathname === '/focus' || pathname === '/login' || pathname.startsWith('/auth')) return null;

  const progress = totalSec === 0 ? 0 : 1 - remainingSec / totalSec;
  const R = 26;
  const CIRC = 2 * Math.PI * R;
  const color = phase === 'focus' ? 'var(--brand)' : 'var(--sage)';

  return (
    <div
      className="fixed right-3 bottom-[6.5rem] md:right-6 md:bottom-6 z-[85] flex flex-col items-end gap-1.5"
      aria-label={`Focus timer ${formatFocusTime(remainingSec)} remaining`}
    >
      <div className="relative">
        <Link
          href="/focus"
          className="block h-[64px] w-[64px] rounded-full shadow-lg transition-transform active:scale-95"
          style={{ backgroundColor: 'var(--surface-card)', border: '1px solid var(--border-2)' }}
          aria-label="Open focus room"
        >
          <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
            <circle cx="32" cy="32" r={R} fill="none" strokeWidth="5" style={{ stroke: 'var(--surface-inset)' }} />
            <circle
              cx="32"
              cy="32"
              r={R}
              fill="none"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC * (1 - progress)}
              style={{ stroke: color, transition: 'stroke-dashoffset 0.3s linear' }}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-mono-tabular text-[11px] font-bold" style={{ color: 'var(--text-1)' }}>
            {formatFocusTime(remainingSec)}
          </span>
        </Link>
        <button
          type="button"
          onClick={toggleRun}
          aria-label={running ? 'Pause focus timer' : 'Resume focus timer'}
          className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border shadow cursor-pointer"
          style={{ backgroundColor: color, color: 'var(--brand-contrast)', borderColor: 'var(--border-2)' }}
        >
          {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );
}
