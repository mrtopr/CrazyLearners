'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  X,
  Music2,
  CloudRain,
  Waves,
  VolumeX,
  AudioLines,
  Plus,
  Minus,
  Check,
  Trash2,
  Crosshair,
  Flame,
  Target,
  Timer,
  ListTodo,
} from 'lucide-react';
import {
  FOCUS_PRESETS,
  formatFocusTime,
  loadFocusHistory,
  useFocusTimer,
} from '@/app/components/FocusTimer';
import { useAuth } from '@/lib/auth-context';
import { useFocusTasks, type FocusTask } from '@/lib/focus-tasks';

type Ambience = 'off' | 'rain' | 'brown' | 'ocean';
const AMBIENCE_KEY = 'cl-focus-ambience-v1';
const MUSIC_KEY = 'cl-focus-music-v1';
const GOAL_KEY = 'cl-focus-goal-v1';

const AMBIENCE_OPTIONS: Array<{ id: Ambience; label: string; icon: typeof VolumeX }> = [
  { id: 'off', label: 'Silent', icon: VolumeX },
  { id: 'rain', label: 'Rain', icon: CloudRain },
  { id: 'brown', label: 'Deep noise', icon: AudioLines },
  { id: 'ocean', label: 'Ocean', icon: Waves },
];

interface AmbienceNodes {
  ctx: AudioContext;
  nodes: AudioNode[];
}

function makeNoiseBuffer(ctx: AudioContext, brown: boolean): AudioBuffer {
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  if (brown) {
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
  } else {
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function startAmbience(kind: Exclude<Ambience, 'off'>): AmbienceNodes {
  const ctx = new AudioContext();
  const src = ctx.createBufferSource();
  src.buffer = makeNoiseBuffer(ctx, kind === 'brown');
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  gain.gain.value = 0.0;
  gain.gain.linearRampToValueAtTime(kind === 'brown' ? 0.16 : 0.11, ctx.currentTime + 1.2);

  const nodes: AudioNode[] = [src, filter, gain];
  if (kind === 'rain') {
    filter.type = 'bandpass';
    filter.frequency.value = 850;
    filter.Q.value = 0.35;
  } else if (kind === 'brown') {
    filter.type = 'lowpass';
    filter.frequency.value = 420;
  } else {
    filter.type = 'lowpass';
    filter.frequency.value = 650;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.045;
    const base = ctx.createConstantSource();
    base.offset.value = 0.09;
    base.connect(gain.gain);
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();
    base.start();
    nodes.push(lfo, lfoGain, base);
  }

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
  return { ctx, nodes };
}

function TomatoDots({ task, light = false }: { task: FocusTask; light?: boolean }) {
  const total = Math.min(task.estPomodoros, 12);
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${task.donePomodoros} of ${task.estPomodoros} pomodoros done`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className="h-2 w-2 rounded-full"
          style={
            i < task.donePomodoros
              ? { backgroundColor: '#ff5a3c' }
              : { border: `1.5px solid ${light ? 'rgba(255,255,255,0.5)' : 'var(--border-2)'}` }
          }
        />
      ))}
      {task.estPomodoros > 12 && (
        <span className="text-[10px] font-semibold" style={{ color: light ? '#fff' : 'var(--text-3)' }}>
          ×{task.estPomodoros}
        </span>
      )}
    </span>
  );
}

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function computeStreak(history: Record<string, number>): number {
  let streak = 0;
  const cursor = new Date();
  // Today counts only once it has a session; otherwise start from yesterday.
  if (!history[dayKey(cursor)]) cursor.setDate(cursor.getDate() - 1);
  while ((history[dayKey(cursor)] ?? 0) > 0) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function FocusPage() {
  const {
    presetIdx,
    phase,
    running,
    remainingSec,
    progress,
    sessions,
    justFinished,
    lastCompletion,
    selectPreset,
    toggleRun,
    resetTimer,
    skipPhase,
  } = useFocusTimer();
  const { user } = useAuth();
  const { tasks, activeId, activeTask, setActive, addTask, patchTask, removeTask, recordPomodoro } =
    useFocusTasks(user?.id);

  const [ambience, setAmbience] = useState<Ambience>('off');
  const [musicOpen, setMusicOpen] = useState(false);
  const [musicTab, setMusicTab] = useState<'mehfil' | 'spotify'>('mehfil');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftSubject, setDraftSubject] = useState('');
  const [draftEst, setDraftEst] = useState(2);
  const [goal, setGoal] = useState(4);
  const [history, setHistory] = useState<Record<string, number>>({});
  const ambienceRef = useRef<AmbienceNodes | null>(null);
  const lastCountedRef = useRef<number>(0);

  // Count a finished focus session toward the active task (once per completion).
  useEffect(() => {
    if (
      lastCompletion &&
      lastCompletion.kind === 'natural' &&
      lastCompletion.phase === 'focus' &&
      lastCompletion.at !== lastCountedRef.current
    ) {
      lastCountedRef.current = lastCompletion.at;
      recordPomodoro();
    }
  }, [lastCompletion, recordPomodoro]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(AMBIENCE_KEY);
        if (saved === 'rain' || saved === 'brown' || saved === 'ocean') setAmbience(saved);
        const savedMusic = window.localStorage.getItem(MUSIC_KEY);
        if (savedMusic === 'spotify') setMusicTab('spotify');
        const savedGoal = Number(window.localStorage.getItem(GOAL_KEY));
        if ([2, 4, 6, 8, 10].includes(savedGoal)) setGoal(savedGoal);
      } catch {
        // storage unavailable — defaults are fine
      }
      setHistory(loadFocusHistory());
    }, 0);
    return () => window.clearTimeout(t);
  }, [sessions]);

  useEffect(() => {
    return () => {
      ambienceRef.current?.nodes.forEach((n) => {
        try {
          n.disconnect();
        } catch {
          // already stopped
        }
      });
      ambienceRef.current?.ctx.close().catch(() => {});
      ambienceRef.current = null;
    };
  }, []);

  const stopAmbience = () => {
    ambienceRef.current?.nodes.forEach((n) => {
      try {
        n.disconnect();
      } catch {
        // already stopped
      }
    });
    ambienceRef.current?.ctx.close().catch(() => {});
    ambienceRef.current = null;
  };

  const chooseAmbience = (kind: Ambience) => {
    setAmbience(kind);
    try {
      window.localStorage.setItem(AMBIENCE_KEY, kind);
    } catch {
      // ignore
    }
    stopAmbience();
    if (kind !== 'off') {
      try {
        ambienceRef.current = startAmbience(kind);
      } catch {
        setAmbience('off');
      }
    }
  };

  const chooseMusicTab = (tab: 'mehfil' | 'spotify') => {
    setMusicTab(tab);
    try {
      window.localStorage.setItem(MUSIC_KEY, tab);
    } catch {
      // ignore
    }
  };

  const chooseGoal = (g: number) => {
    setGoal(g);
    try {
      window.localStorage.setItem(GOAL_KEY, String(g));
    } catch {
      // ignore
    }
  };

  const submitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    addTask(draftTitle, draftSubject, draftEst);
    setDraftTitle('');
    setDraftSubject('');
    setDraftEst(2);
  };

  const streak = useMemo(() => computeStreak(history), [history]);
  const focusedMinutes = sessions * FOCUS_PRESETS[presetIdx].focusMin;
  const goalPct = goal > 0 ? Math.min(100, Math.round((sessions / goal) * 100)) : 0;
  const tasksDone = tasks.filter((t) => t.isDone).length;
  const cycleDots = sessions % 4 === 0 && sessions > 0 ? 4 : sessions % 4;

  const morningTasks = tasks.filter((t) => new Date(t.createdAt).getHours() < 12);
  const afternoonTasks = tasks.filter((t) => new Date(t.createdAt).getHours() >= 12);

  const ringR = 86;
  const ringC = 2 * Math.PI * ringR;
  const goalR = 34;
  const goalC = 2 * Math.PI * goalR;

  const renderTaskRow = (task: FocusTask) => {
    const isActive = task.id === activeId && !task.isDone;
    const timeLabel = new Date(task.createdAt).toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    });
    return (
      <div
        key={task.id}
        className="flex items-center gap-2 rounded-2xl border px-2.5 py-2.5"
        style={{
          borderColor: isActive ? '#ff5a3c' : 'var(--border-1)',
          backgroundColor: isActive ? 'color-mix(in srgb, #ff5a3c 8%, var(--surface-card))' : 'var(--surface-card)',
        }}
      >
        <button
          type="button"
          onClick={() => patchTask(task.id, { isDone: !task.isDone })}
          aria-pressed={task.isDone}
          aria-label={task.isDone ? `Mark ${task.title} as not done` : `Mark ${task.title} done`}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border"
          style={{
            borderColor: task.isDone ? 'var(--sage)' : 'var(--border-2)',
            backgroundColor: task.isDone ? 'var(--sage)' : 'transparent',
            color: task.isDone ? '#fff' : 'var(--text-3)',
          }}
        >
          <Check className="h-4 w-4" />
        </button>
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-sm font-semibold ${task.isDone ? 'line-through opacity-55' : ''}`} style={{ color: 'var(--text-1)' }}>
            {task.title}
          </span>
          <span className="mt-0.5 flex items-center gap-2">
            <TomatoDots task={task} />
            {task.subject && (
              <span className="truncate text-[11px] font-medium" style={{ color: 'var(--text-3)' }}>
                {task.subject} · {timeLabel}
              </span>
            )}
          </span>
        </span>
        <button
          type="button"
          onClick={() => setActive(isActive ? null : task.id)}
          disabled={task.isDone}
          aria-pressed={isActive}
          aria-label={isActive ? `Stop focusing on ${task.title}` : `Focus on ${task.title}`}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border disabled:opacity-30"
          style={{
            borderColor: isActive ? '#ff5a3c' : 'var(--border-2)',
            color: isActive ? '#ff5a3c' : 'var(--text-3)',
          }}
        >
          <Crosshair className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => removeTask(task.id)}
          aria-label={`Delete ${task.title}`}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border"
          style={{ borderColor: 'var(--border-1)', color: 'var(--danger)' }}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    );
  };

  const renderGroup = (label: string, group: FocusTask[]) =>
    group.length > 0 ? (
      <div key={label}>
        <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
          {label}
        </p>
        <div className="space-y-1.5">{group.map(renderTaskRow)}</div>
      </div>
    ) : null;

  return (
    <div className="fixed inset-0 z-[90] overflow-y-auto" style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}>
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="cl-focus-blob-a absolute -top-40 -left-32 h-[420px] w-[420px] rounded-full opacity-25" style={{ background: 'radial-gradient(circle, #ff8a5c 0%, transparent 65%)' }} />
        <div className="cl-focus-blob-b absolute top-1/3 -right-40 h-[460px] w-[460px] rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #ffb03a 0%, transparent 65%)' }} />
      </div>

      <div className="relative mx-auto flex min-h-full w-full max-w-6xl flex-col px-4 py-5 sm:px-6 sm:py-8">
        <div className="flex w-full items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-colors hover:bg-[var(--surface-hover)]"
            style={{ borderColor: 'var(--border-2)', backgroundColor: 'var(--surface-card)', color: 'var(--text-1)' }}
            aria-label="Exit focus room"
          >
            <X className="h-4 w-4" /> Exit
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold" style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-card)' }}>
            <Flame className="h-3.5 w-3.5" style={{ color: '#ff5a3c' }} />
            {streak} day{streak === 1 ? '' : 's'}
          </span>
        </div>

        <div className="grid w-full flex-1 items-start gap-5 pt-5 lg:grid-cols-[minmax(0,1fr)_380px]">
          {/* Left: timer + goal + sounds (mobile order: timer first) */}
          <div className="flex flex-col items-center">
            <div
              className="w-full max-w-md rounded-[32px] p-5 shadow-lg"
              style={{ background: 'linear-gradient(150deg, #ff6a4d 0%, #ff8a5c 55%, #ff9d5c 100%)', color: '#fff' }}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                  <Timer className="h-4 w-4" />
                  {phase === 'focus' ? 'Pomodoro' : 'Break'}
                </span>
                <span className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ backgroundColor: 'rgba(0,0,0,0.28)' }}>
                  {phase === 'focus' ? 'Deep work' : 'Recharge'}
                </span>
              </div>

              <div className="relative mx-auto mt-5 h-[228px] w-[228px]">
                <div className="absolute inset-0 rounded-full bg-white shadow-inner" />
                <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full -rotate-90">
                  <circle cx="100" cy="100" r={ringR} fill="none" strokeWidth="7" style={{ stroke: '#ffe3d9' }} />
                  <circle
                    cx="100"
                    cy="100"
                    r={ringR}
                    fill="none"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={ringC}
                    strokeDashoffset={ringC * (1 - progress)}
                    style={{ stroke: phase === 'focus' ? '#ff5a3c' : '#16a34a', transition: 'stroke-dashoffset 0.3s linear' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center" style={{ color: '#1c2434' }}>
                  <span className="font-mono-tabular text-[52px] font-bold leading-none tracking-tight">
                    {formatFocusTime(remainingSec)}
                  </span>
                  <span className="mt-2 line-clamp-2 max-w-[170px] text-xs font-semibold" style={{ color: '#5b6478' }}>
                    {activeTask ? activeTask.title : phase === 'focus' ? 'Pick a task below' : 'Relax'}
                  </span>
                  {justFinished && (
                    <span className="mt-1 text-[11px] font-bold" style={{ color: phase === 'break' ? '#16a34a' : '#ff5a3c' }}>
                      {phase === 'break' ? 'Session complete' : 'Break over'}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-center gap-1.5" aria-label={`${cycleDots} of 4 sessions in this cycle`}>
                {Array.from({ length: 4 }, (_, i) => (
                  <span
                    key={i}
                    aria-hidden
                    className="h-2 w-2 rounded-full"
                    style={i < cycleDots ? { backgroundColor: '#fff' } : { border: '1.5px solid rgba(255,255,255,0.65)' }}
                  />
                ))}
                <span className="ml-1.5 text-[11px] font-bold">Session {cycleDots === 0 ? 1 : cycleDots} of 4</span>
              </div>

              <div className="mt-4 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={resetTimer}
                  aria-label="Reset timer"
                  className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/50 transition-transform active:scale-95"
                  style={{ color: '#fff' }}
                >
                  <RotateCcw className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={toggleRun}
                  aria-label={running ? 'Pause' : 'Start'}
                  className="flex h-[68px] w-[68px] cursor-pointer items-center justify-center rounded-full bg-white shadow-lg transition-transform active:scale-95"
                  style={{ color: '#ff5a3c' }}
                >
                  {running ? <Pause className="h-8 w-8" /> : <Play className="ml-1 h-8 w-8" />}
                </button>
                <button
                  type="button"
                  onClick={skipPhase}
                  aria-label="Skip to next phase"
                  className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/50 transition-transform active:scale-95"
                  style={{ color: '#fff' }}
                >
                  <SkipForward className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-1.5" role="group" aria-label="Timer presets">
              {FOCUS_PRESETS.map((p, i) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => selectPreset(i)}
                  aria-pressed={presetIdx === i}
                  className="cursor-pointer rounded-full border px-3.5 py-2 font-mono-tabular text-xs font-semibold transition-colors"
                  style={{
                    borderColor: presetIdx === i ? '#ff5a3c' : 'var(--border-2)',
                    backgroundColor: presetIdx === i ? '#ff5a3c' : 'var(--surface-card)',
                    color: presetIdx === i ? '#fff' : 'var(--text-2)',
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Daily goal */}
            <div className="surface-card mt-5 flex w-full max-w-md items-center gap-4 rounded-3xl border p-4" style={{ borderColor: 'var(--border-1)' }}>
              <div className="relative h-20 w-20 shrink-0">
                <svg viewBox="0 0 84 84" className="h-full w-full -rotate-90">
                  <circle cx="42" cy="42" r={goalR} fill="none" strokeWidth="6" style={{ stroke: 'var(--surface-inset)' }} />
                  <circle
                    cx="42"
                    cy="42"
                    r={goalR}
                    fill="none"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={goalC}
                    strokeDashoffset={goalC * (1 - goalPct / 100)}
                    style={{ stroke: '#ff5a3c', transition: 'stroke-dashoffset 0.4s ease' }}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-mono-tabular text-lg font-bold" style={{ color: 'var(--text-1)' }}>
                  {sessions}<span className="text-xs font-semibold" style={{ color: 'var(--text-3)' }}>/{goal}</span>
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                  <Target className="h-4 w-4" style={{ color: '#ff5a3c' }} /> Daily goal
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[2, 4, 6, 8, 10].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => chooseGoal(g)}
                      aria-pressed={goal === g}
                      className="cursor-pointer rounded-full border px-3 py-1.5 font-mono-tabular text-xs font-bold"
                      style={{
                        borderColor: goal === g ? '#ff5a3c' : 'var(--border-2)',
                        backgroundColor: goal === g ? '#ff5a3c' : 'var(--surface-card)',
                        color: goal === g ? '#fff' : 'var(--text-2)',
                      }}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Sounds + music */}
            <div className="mt-5 w-full max-w-md space-y-3">
              <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Ambient sound">
                {AMBIENCE_OPTIONS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => chooseAmbience(id)}
                    aria-pressed={ambience === id}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-colors"
                    style={{
                      borderColor: ambience === id ? '#ff5a3c' : 'var(--border-2)',
                      backgroundColor: ambience === id ? 'color-mix(in srgb, #ff5a3c 12%, var(--surface-card))' : 'var(--surface-card)',
                      color: ambience === id ? '#ff5a3c' : 'var(--text-2)',
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" /> {label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setMusicOpen((v) => !v)}
                  aria-expanded={musicOpen}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-colors"
                  style={{
                    borderColor: musicOpen ? '#ff5a3c' : 'var(--border-2)',
                    backgroundColor: musicOpen ? 'color-mix(in srgb, #ff5a3c 12%, var(--surface-card))' : 'var(--surface-card)',
                    color: musicOpen ? '#ff5a3c' : 'var(--text-2)',
                  }}
                >
                  <Music2 className="h-3.5 w-3.5" /> Music
                </button>
              </div>

              {musicOpen && (
                <div className="surface-card overflow-hidden rounded-3xl border" style={{ borderColor: 'var(--border-1)' }}>
                  <div className="flex gap-1 p-2">
                    {(
                      [
                        ['mehfil', 'PlayMehfil'],
                        ['spotify', 'Spotify · Lo-fi'],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => chooseMusicTab(value)}
                        aria-pressed={musicTab === value}
                        className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold"
                        style={{
                          backgroundColor: musicTab === value ? '#ff5a3c' : 'transparent',
                          color: musicTab === value ? '#fff' : 'var(--text-2)',
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {musicTab === 'mehfil' ? (
                    <iframe
                      title="PlayMehfil music player"
                      src="https://playmehfil.vercel.app"
                      className="h-72 w-full border-0"
                      loading="lazy"
                      allow="autoplay; encrypted-media"
                    />
                  ) : (
                    <iframe
                      title="Spotify lo-fi playlist"
                      src="https://open.spotify.com/embed/playlist/37i9dQZF1DX8OUZYCbeQv?utm_source=generator&theme=0"
                      className="h-40 w-full border-0"
                      loading="lazy"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: stats + tasks */}
          <div className="w-full space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="surface-card rounded-3xl border p-3.5 text-center" style={{ borderColor: 'var(--border-1)' }}>
                <p className="font-mono-tabular text-xl font-bold leading-none" style={{ color: '#ff5a3c' }}>{sessions}</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-wide" style={{ color: 'var(--text-3)' }}>Pomodoros</p>
              </div>
              <div className="surface-card rounded-3xl border p-3.5 text-center" style={{ borderColor: 'var(--border-1)' }}>
                <p className="font-mono-tabular text-xl font-bold leading-none" style={{ color: 'var(--sage)' }}>{tasksDone}</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-wide" style={{ color: 'var(--text-3)' }}>Tasks done</p>
              </div>
              <div className="surface-card rounded-3xl border p-3.5 text-center" style={{ borderColor: 'var(--border-1)' }}>
                <p className="font-mono-tabular text-xl font-bold leading-none" style={{ color: 'var(--brand)' }}>
                  {focusedMinutes >= 60 ? `${(focusedMinutes / 60).toFixed(1).replace(/\.0$/, '')}h` : focusedMinutes}
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-wide" style={{ color: 'var(--text-3)' }}>Focused</p>
              </div>
            </div>

            <aside className="surface-card w-full rounded-3xl border p-4 sm:p-5" style={{ borderColor: 'var(--border-1)' }} aria-label="Focus tasks">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold" style={{ color: 'var(--text-1)' }}>
                  <ListTodo className="h-5 w-5" style={{ color: '#ff5a3c' }} />
                  To-do
                </h2>
                <span className="text-[11px] font-semibold" style={{ color: 'var(--text-3)' }}>
                  {tasks.filter((t) => !t.isDone).length} open
                </span>
              </div>

              <form onSubmit={submitTask} className="mt-4 space-y-2">
                <input
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Add a task — e.g. Rotational PYQs"
                  aria-label="New task title"
                  className="input-base w-full py-2.5"
                />
                <div className="flex items-center gap-2">
                  <input
                    value={draftSubject}
                    onChange={(e) => setDraftSubject(e.target.value)}
                    placeholder="Subject"
                    aria-label="Task subject (optional)"
                    className="input-base min-w-0 flex-1 py-2"
                  />
                  <div className="flex items-center gap-1" role="group" aria-label="Estimated pomodoros">
                    <button
                      type="button"
                      onClick={() => setDraftEst((n) => Math.max(1, n - 1))}
                      aria-label="One fewer pomodoro"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border"
                      style={{ borderColor: 'var(--border-2)', color: 'var(--text-2)' }}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="inline-flex items-center gap-1 px-1 font-mono-tabular text-sm font-bold" style={{ color: 'var(--text-1)' }} aria-live="polite">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: '#ff5a3c' }} aria-hidden />
                      {draftEst}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDraftEst((n) => Math.min(24, n + 1))}
                      aria-label="One more pomodoro"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border"
                      style={{ borderColor: 'var(--border-2)', color: 'var(--text-2)' }}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={!draftTitle.trim()}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-bold text-white disabled:opacity-40"
                    style={{ backgroundColor: '#ff5a3c' }}
                  >
                    <Plus className="h-4 w-4" /> Add
                  </button>
                </div>
              </form>

              <div className="mt-4 space-y-4">
                {tasks.length === 0 ? (
                  <p className="py-6 text-center text-sm" style={{ color: 'var(--text-3)' }}>
                    No tasks yet.
                  </p>
                ) : (
                  <>
                    {renderGroup('Morning', morningTasks)}
                    {renderGroup('Afternoon', afternoonTasks)}
                  </>
                )}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
