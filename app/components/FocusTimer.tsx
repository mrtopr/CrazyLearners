'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Coffee, Brain } from 'lucide-react';

type Preset = { label: string; focusMin: number; breakMin: number };
const PRESETS: Preset[] = [
  { label: '25 · 5', focusMin: 25, breakMin: 5 },
  { label: '50 · 10', focusMin: 50, breakMin: 10 },
  { label: '90 · 15', focusMin: 90, breakMin: 15 },
];

const SESSION_KEY = 'cl-focus-sessions-v1';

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
  } catch {
    // storage unavailable — session count simply stays in memory
  }
}

function formatTime(totalSec: number) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Pomodoro-style focus timer for the Study Desk. Runs off a wall-clock
 * end timestamp (drift-free), cycles focus → break, and counts completed
 * focus sessions for today in localStorage.
 */
export function FocusTimer() {
  const [presetIdx, setPresetIdx] = useState(0);
  const [phase, setPhase] = useState<'focus' | 'break'>('focus');
  const [running, setRunning] = useState(false);
  const [remainingSec, setRemainingSec] = useState(PRESETS[0].focusMin * 60);
  const [sessions, setSessions] = useState(0);
  const [justFinished, setJustFinished] = useState(false);

  const endAtRef = useRef<number | null>(null);
  const totalSec = (phase === 'focus' ? PRESETS[presetIdx].focusMin : PRESETS[presetIdx].breakMin) * 60;

  useEffect(() => {
    const t = window.setTimeout(() => setSessions(loadSessions()), 0);
    return () => window.clearTimeout(t);
  }, []);

  const resetTimer = (nextPhase: 'focus' | 'break', nextPreset: number) => {
    setRunning(false);
    endAtRef.current = null;
    setPhase(nextPhase);
    setRemainingSec((nextPhase === 'focus' ? PRESETS[nextPreset].focusMin : PRESETS[nextPreset].breakMin) * 60);
    setJustFinished(false);
  };

  const selectPreset = (idx: number) => {
    setPresetIdx(idx);
    resetTimer('focus', idx);
  };

  const toggleRun = () => {
    if (running) {
      endAtRef.current = null;
      setRunning(false);
      return;
    }
    setJustFinished(false);
    endAtRef.current = Date.now() + remainingSec * 1000;
    setRunning(true);
  };

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      if (endAtRef.current === null) return;
      const left = Math.round((endAtRef.current - Date.now()) / 1000);
      if (left <= 0) {
        window.clearInterval(timer);
        setRunning(false);
        endAtRef.current = null;
        if (phase === 'focus') {
          setSessions((prev) => {
            const next = prev + 1;
            saveSessions(next);
            return next;
          });
          setPhase('break');
          setRemainingSec(PRESETS[presetIdx].breakMin * 60);
        } else {
          setPhase('focus');
          setRemainingSec(PRESETS[presetIdx].focusMin * 60);
        }
        setJustFinished(true);
      } else {
        setRemainingSec(left);
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [running, phase, presetIdx]);

  const progress = totalSec === 0 ? 0 : 1 - remainingSec / totalSec;
  const R = 34;
  const CIRC = 2 * Math.PI * R;

  return (
    <section className="surface-card p-5 sm:p-6" aria-label="Focus timer">
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        {/* Ring */}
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
              {formatTime(remainingSec)}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider mt-1" style={{ color: 'var(--text-3)' }}>
              {phase === 'focus' ? 'Focusing' : 'Break'}
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
              {phase === 'focus' ? <Brain className="w-4 h-4" style={{ color: 'var(--brand)' }} /> : <Coffee className="w-4 h-4" style={{ color: 'var(--sage)' }} />}
              Focus Timer
            </h2>
            <span className="text-xs font-mono-tabular" style={{ color: 'var(--text-3)' }}>
              {sessions} session{sessions === 1 ? '' : 's'} today
            </span>
          </div>

          {justFinished && (
            <p className="text-xs font-semibold" style={{ color: phase === 'break' ? 'var(--sage)' : 'var(--brand)' }}>
              {phase === 'break' ? 'Session complete — take your break.' : 'Break over — back to focus when ready.'}
            </p>
          )}

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Timer presets (focus minutes · break minutes)">
            {PRESETS.map((p, i) => (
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
              className="btn btn-primary text-xs py-2 px-4 inline-flex items-center gap-1.5"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'Pause' : phase === 'focus' ? 'Start focus' : 'Start break'}
            </button>
            <button
              type="button"
              onClick={() => resetTimer(phase, presetIdx)}
              className="btn btn-secondary text-xs py-2 px-3 inline-flex items-center gap-1.5"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <span className="text-[11px] hidden sm:inline" style={{ color: 'var(--text-4)' }}>
              Work in one focus block, then tick the matching task in your queue.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
