'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2, Circle, Plus, Trash2, Bookmark, MonitorCheck, BookOpenCheck,
  FileText, BookOpen, CalendarCheck, ArrowRight, BookMarked, ChevronDown,
  ChevronUp, ChevronRight, Layers, GraduationCap, Play, Pencil, Sparkles, Timer, X,
} from 'lucide-react';
import { useStudyStore, StreamType, ClassGrade, TaskKind } from '@/lib/study-store';
import { SYLLABUS_CHAPTERS } from '@/lib/catalog';
import { useAuth } from '@/lib/auth-context';
import { FocusTimer, useFocusTimer, loadFocusHistory } from '@/app/components/FocusTimer';

/** Subjects that belong to each exam stream (Phase 1 trust fix). */
const SUBJECTS_BY_STREAM: Record<StreamType, string[]> = {
  JEE: ['Physics', 'Chemistry', 'Maths', 'Mathematics'],
  NEET: ['Physics', 'Chemistry', 'Biology'],
  Both: ['Physics', 'Chemistry', 'Maths', 'Mathematics', 'Biology'],
  Foundation: ['Science', 'Maths', 'Mathematics', 'English', 'Social Science', 'Hindi', 'Sanskrit'],
};

const KIND_LABEL: Record<TaskKind, string> = { learn: 'Learn', practise: 'Practise', revise: 'Revise' };
const KIND_STYLE: Record<TaskKind, { bg: string; fg: string }> = {
  learn: { bg: 'var(--brand-soft)', fg: 'var(--brand)' },
  practise: { bg: 'var(--amber-soft)', fg: 'var(--amber)' },
  revise: { bg: 'var(--sage-soft)', fg: 'var(--sage)' },
};

const DISMISSED_KEY = 'cl-dashboard-suggested-dismissed-v1';
const ACTIVE_TASK_KEY = 'cl-dashboard-active-task-v1';
const stamp = () => Date.now();

interface Suggestion {
  key: string;
  kind: TaskKind;
  title: string;
  subject: string;
  chapter: string;
  minutes: number;
}

export default function DashboardClient() {
  const { user, profile: authProfile } = useAuth();
  const timer = useFocusTimer();
  const {
    profile, updateProfile, tasks, toggleTask, addTask, updateTask, deleteTask,
    bookmarks, completedChapters, cbtHistory, doubts, attemptLog,
  } = useStudyStore();

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState('Physics');
  const [newTaskKind, setNewTaskKind] = useState<TaskKind>('learn');
  const [showCompleted, setShowCompleted] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSubject, setEditSubject] = useState('Physics');
  const [editKind, setEditKind] = useState<TaskKind>('learn');
  const [editMinutes, setEditMinutes] = useState(30);
  const [dismissedSug, setDismissedSug] = useState<string[]>([]);
  const [activeFocus, setActiveFocus] = useState<{ id: string; startedAt: number } | null>(null);
  const [nowTick, setNowTick] = useState(0);
  const [pickChapterId, setPickChapterId] = useState('');

  /* dismissed suggestions for today (device-only) */
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(DISMISSED_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as { date?: string; keys?: string[] };
        if (parsed.date === new Date().toISOString().slice(0, 10) && Array.isArray(parsed.keys)) {
          setDismissedSug(parsed.keys);
        }
      } catch { /* ignore */ }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const dismissSuggestion = (key: string) => {
    const next = [...new Set([...dismissedSug, key])];
    setDismissedSug(next);
    try {
      window.localStorage.setItem(DISMISSED_KEY, JSON.stringify({ date: new Date().toISOString().slice(0, 10), keys: next }));
    } catch { /* ignore */ }
  };

  /* restore the task that was linked to the timer */
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(ACTIVE_TASK_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as { id?: string; startedAt?: number };
        if (parsed.id && typeof parsed.startedAt === 'number') {
          setActiveFocus({ id: parsed.id, startedAt: parsed.startedAt });
          setNowTick(stamp());
        }
      } catch { /* ignore */ }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  /* ticking clock while a task is being timed */
  useEffect(() => {
    if (!activeFocus) return;
    const id = window.setInterval(() => setNowTick(stamp()), 15000);
    return () => window.clearInterval(id);
  }, [activeFocus]);

  const displayName = authProfile?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || profile.name;
  const doneTasks = tasks.filter((t) => t.done).length;
  const pendingTasks = tasks.filter((t) => !t.done && !t.skipped);
  const completedTasks = tasks.filter((t) => t.done);
  const skippedTasks = tasks.filter((t) => !t.done && t.skipped);

  // Everything on this page is filtered to the selected exam + class.
  const allowedSubjects = SUBJECTS_BY_STREAM[profile.stream];
  const byClass = SYLLABUS_CHAPTERS.filter((ch) => ch.classGrade === Number(profile.classGrade));
  const byStream = byClass.filter((ch) => allowedSubjects.includes(ch.subject));
  const streamChapters = byStream.length > 0 ? byStream : byClass;
  const streamCompleted = streamChapters.filter((ch) => completedChapters.includes(ch.id)).length;
  const syllabusPct = streamChapters.length ? Math.round((streamCompleted / streamChapters.length) * 100) : 0;
  const matchesSelectedExam = (examType: string, title: string) => {
    if (profile.stream === 'Both' || profile.stream === 'Foundation') return true;
    const hay = `${examType} ${title}`.toLowerCase();
    return profile.stream === 'JEE' ? hay.includes('jee') : hay.includes('neet');
  };
  const streamCBT = cbtHistory.filter((a) => matchesSelectedExam(a.examType, a.paperTitle));
  const latestCBT = streamCBT[0];
  const streamBookmarks = bookmarks.filter((b) => allowedSubjects.includes(b.subject));
  const streamDoubts = doubts.filter((d) => allowedSubjects.includes(d.subject));
  const isNewStudent = tasks.length === 0 && streamCBT.length === 0 && streamCompleted === 0;

  /* ── Phase 3: weak chapters (≥10 attempted), per-subject progress, countdown ── */
  const weakChapters = (() => {
    const map = new Map<string, { subject: string; chapter: string; attempted: number; correct: number }>();
    for (const a of attemptLog) {
      if (a.correct === null || !a.chapter || a.chapter.startsWith('Question ')) continue;
      const key = `${a.subject}::${a.chapter}`;
      const cur = map.get(key) ?? { subject: a.subject, chapter: a.chapter, attempted: 0, correct: 0 };
      cur.attempted += 1;
      if (a.correct) cur.correct += 1;
      map.set(key, cur);
    }
    return [...map.values()]
      .filter((c) => c.attempted >= 10)
      .map((c) => ({ ...c, accuracy: Math.round((c.correct / c.attempted) * 100) }))
      .sort((x, y) => x.accuracy - y.accuracy || y.attempted - x.attempted)
      .slice(0, 3);
  })();

  const practiceHrefFor = (subject: string, chapterTitle: string) => {
    const slugMap: Record<string, string> = {
      Physics: 'physics', Chemistry: 'chemistry', Maths: 'mathematics',
      Mathematics: 'mathematics', Biology: 'biology', Science: 'science',
    };
    const ch = streamChapters.find((c) => c.title === chapterTitle);
    const params = new URLSearchParams();
    const subj = ch?.subjectSlug ?? slugMap[subject] ?? '';
    if (subj) params.set('subject', subj);
    if (ch?.slug) params.set('chapter', ch.slug);
    const qs = params.toString();
    return qs ? `/pyqs?${qs}` : '/pyqs';
  };

  const subjectProgress = allowedSubjects
    .map((s) => {
      const chapters = streamChapters.filter((ch) => ch.subject === s);
      const done = chapters.filter((ch) => completedChapters.includes(ch.id)).length;
      return { subject: s, total: chapters.length, done, pct: chapters.length ? Math.round((done / chapters.length) * 100) : 0 };
    })
    .filter((g) => g.total > 0);

  const examCountdown = (() => {
    const yr = Number(profile.targetYear) || new Date().getFullYear() + 1;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const firstSundayMay = (y: number) => {
      const d = new Date(y, 4, 1);
      return new Date(y, 4, 1 + ((7 - d.getDay()) % 7));
    };
    const isNeet = profile.stream === 'NEET';
    const candidates = isNeet
      ? [firstSundayMay(yr), firstSundayMay(yr + 1)]
      : [new Date(yr, 0, 24), new Date(yr, 3, 6), new Date(yr + 1, 0, 24)];
    const next = candidates.find((d) => d.getTime() >= today.getTime()) ?? candidates[candidates.length - 1];
    const days = Math.max(0, Math.ceil((next.getTime() - today.getTime()) / 86400000));
    return {
      days,
      label: isNeet ? 'NEET (expected)' : profile.stream === 'Foundation' ? 'Board exams (expected)' : 'JEE Main (expected)',
      dateLabel: next.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    };
  })();
  const weeksLeft = Math.max(1, Math.ceil(examCountdown.days / 7));
  const chaptersPerWeek = Math.max(0, Math.ceil((streamChapters.length - streamCompleted) / weeksLeft));

  const [weekSessions, setWeekSessions] = useState<number | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => {
      const hist = loadFocusHistory();
      let sum = 0;
      for (let i = 0; i < 7; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        sum += hist[d.toISOString().slice(0, 10)] ?? 0;
      }
      setWeekSessions(sum);
    }, 0);
    return () => window.clearTimeout(t);
  }, []);
  const taskSubjectValue = allowedSubjects.includes(newTaskSubject) ? newTaskSubject : allowedSubjects[0];

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long',
  });

  /* ── Phase 2: suggested daily tasks (learn / practise / revise) ── */
  const weightRank = { High: 0, Medium: 1, Foundation: 2 } as const;
  const orderedChapters = [...streamChapters].sort((a, b) => weightRank[a.weightage] - weightRank[b.weightage]);
  const firstIncomplete = orderedChapters.find((ch) => !completedChapters.includes(ch.id));
  const lastCompletedChapter = [...streamChapters].reverse().find((ch) => completedChapters.includes(ch.id));
  const suggestions: Suggestion[] = (
    [
      firstIncomplete && {
        key: `learn-${firstIncomplete.id}`, kind: 'learn' as TaskKind,
        title: `Learn: ${firstIncomplete.title}`, subject: firstIncomplete.subject,
        chapter: firstIncomplete.id, minutes: 45,
      },
      firstIncomplete && {
        key: `practise-${firstIncomplete.id}`, kind: 'practise' as TaskKind,
        title: `Practise PYQs: ${firstIncomplete.title}`, subject: firstIncomplete.subject,
        chapter: firstIncomplete.id, minutes: 30,
      },
      (lastCompletedChapter || firstIncomplete) && {
        key: `revise-${(lastCompletedChapter || firstIncomplete)!.id}`, kind: 'revise' as TaskKind,
        title: `Revise: ${(lastCompletedChapter || firstIncomplete)!.title} notes & flashcards`,
        subject: (lastCompletedChapter || firstIncomplete)!.subject,
        chapter: (lastCompletedChapter || firstIncomplete)!.id, minutes: 20,
      },
    ].filter(Boolean) as Suggestion[]
  ).filter(
    (s) =>
      !dismissedSug.includes(s.key) &&
      !pendingTasks.some((t) => t.kind === s.kind && t.chapter === s.chapter),
  );

  const chapterTitle = (id?: string) => streamChapters.find((ch) => ch.id === id)?.title;

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask(newTaskTitle, taskSubjectValue, 45, newTaskKind);
    setNewTaskTitle('');
  };

  const buildPlanForChapter = (chapterId: string) => {
    const ch = streamChapters.find((c) => c.id === chapterId);
    if (!ch) return;
    addTask(`Learn: ${ch.title}`, ch.subject, 45, 'learn', ch.id);
    addTask(`Practise PYQs: ${ch.title}`, ch.subject, 30, 'practise', ch.id);
    addTask(`Revise: ${ch.title} notes & flashcards`, ch.subject, 20, 'revise', ch.id);
  };

  const startTask = (taskId: string) => {
    const startedAt = activeFocus?.id === taskId ? activeFocus.startedAt : stamp();
    setActiveFocus({ id: taskId, startedAt });
    setNowTick(stamp());
    try {
      window.localStorage.setItem(ACTIVE_TASK_KEY, JSON.stringify({ id: taskId, startedAt }));
    } catch { /* ignore */ }
    if (!timer.running) timer.toggleRun();
    document.getElementById('focus-timer-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleToggleTask = (task: (typeof tasks)[number]) => {
    if (!task.done && activeFocus?.id === task.id) {
      const mins = Math.max(1, Math.round((stamp() - activeFocus.startedAt) / 60000));
      updateTask(task.id, { spentMin: (task.spentMin ?? 0) + mins });
      setActiveFocus(null);
      try { window.localStorage.removeItem(ACTIVE_TASK_KEY); } catch { /* ignore */ }
    }
    toggleTask(task.id);
  };

  const beginEdit = (task: (typeof tasks)[number]) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditSubject(task.subject);
    setEditKind(task.kind ?? 'learn');
    setEditMinutes(task.durationMin);
  };

  const saveEdit = (taskId: string) => {
    updateTask(taskId, {
      title: editTitle.trim() || undefined,
      subject: allowedSubjects.includes(editSubject) ? editSubject : allowedSubjects[0],
      kind: editKind,
      durationMin: Math.min(240, Math.max(5, Math.round(editMinutes) || 25)),
    });
    setEditingId(null);
  };

  const activeElapsedMin = activeFocus && nowTick
    ? Math.max(0, Math.round((nowTick - activeFocus.startedAt) / 60000))
    : 0;

  /* Kind identity: a leading rail + label, so the plan scans at a glance. */
  const KIND_RAIL: Record<TaskKind, string> = {
    learn: 'var(--brand)',
    practise: 'var(--amber)',
    revise: 'var(--sage)',
  };

  const kindBadge = (kind: TaskKind) => (
    <span
      className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shrink-0"
      style={{ backgroundColor: KIND_STYLE[kind].bg, color: KIND_STYLE[kind].fg }}
    >
      {KIND_LABEL[kind]}
    </span>
  );

  const renderTask = (task: (typeof tasks)[number]) => {
    if (editingId === task.id) {
      return (
        <form
          key={task.id}
          onSubmit={(e) => { e.preventDefault(); saveEdit(task.id); }}
          className="rounded-2xl border p-4 flex flex-col gap-2.5"
          style={{ borderColor: 'var(--border-2)', backgroundColor: 'var(--surface-inset)' }}
        >
          <input
            type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)}
            className="input-base text-sm" aria-label="Edit task title" autoFocus
          />
          <div className="flex flex-wrap items-center gap-2">
            <select value={editSubject} onChange={(e) => setEditSubject(e.target.value)} className="input-base w-auto text-xs py-1.5" aria-label="Edit subject">
              {allowedSubjects.map((s) => <option key={s} value={s}>{s === 'Mathematics' ? 'Maths' : s}</option>)}
            </select>
            <select value={editKind} onChange={(e) => setEditKind(e.target.value as TaskKind)} className="input-base w-auto text-xs py-1.5" aria-label="Edit task type">
              <option value="learn">Learn</option>
              <option value="practise">Practise</option>
              <option value="revise">Revise</option>
            </select>
            <select value={editMinutes} onChange={(e) => setEditMinutes(parseInt(e.target.value, 10) || 25)} className="input-base w-auto text-xs py-1.5" aria-label="Edit duration">
              {[15, 20, 25, 30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} min</option>)}
            </select>
            <button type="submit" className="btn btn-primary text-xs px-3.5 py-1.5">Save</button>
            <button type="button" onClick={() => setEditingId(null)} className="btn btn-secondary text-xs px-3.5 py-1.5">Cancel</button>
          </div>
        </form>
      );
    }
    const isActive = activeFocus?.id === task.id;
    const chTitle = chapterTitle(task.chapter);
    const kind = task.kind ?? 'learn';
    return (
      <div
        key={task.id}
        className="flex items-center justify-between gap-3 rounded-2xl border py-3 pl-4 pr-3 transition-shadow hover:shadow-[var(--shadow-card)]"
        style={{
          borderTopColor: isActive ? 'var(--brand)' : 'var(--border-1)',
          borderRightColor: isActive ? 'var(--brand)' : 'var(--border-1)',
          borderBottomColor: isActive ? 'var(--brand)' : 'var(--border-1)',
          borderLeftWidth: 3,
          borderLeftStyle: 'solid',
          borderLeftColor: KIND_RAIL[kind],
          backgroundColor: isActive ? 'var(--brand-soft)' : 'var(--surface-card)',
          opacity: task.done ? 0.72 : 1,
        }}
      >
        <button
          type="button"
          onClick={() => handleToggleTask(task)}
          className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer py-1"
          aria-pressed={task.done}
        >
          {task.done ? (
            <CheckCircle2 className="w-6 h-6 shrink-0" style={{ color: 'var(--sage)' }} />
          ) : (
            <Circle className="w-6 h-6 shrink-0" style={{ color: 'var(--text-4)' }} />
          )}
          <div className="min-w-0">
            <p className={`flex items-center gap-2 text-[15px] font-semibold leading-snug ${task.done ? 'line-through' : ''}`} style={{ color: task.done ? 'var(--text-3)' : 'var(--text-1)' }}>
              <span className="truncate">{task.title}</span>
              {isActive && (
                <span className="inline-flex items-center gap-1.5 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-contrast)' }}>
                  <span className="cl-pulse-dot h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--brand-contrast)' }} aria-hidden="true" />
                  Focusing {activeElapsedMin}m
                </span>
              )}
            </p>
            <p className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs mt-1" style={{ color: 'var(--text-3)' }}>
              {kindBadge(kind)}
              <span className="font-mono-tabular">{task.subject} · {task.durationMin} min{chTitle ? ` · ${chTitle}` : ''}</span>
              {(task.spentMin ?? 0) > 0 && (
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Timer className="w-3 h-3" /> {task.spentMin} min focused
                </span>
              )}
            </p>
          </div>
        </button>
        <span className="flex items-center gap-1 shrink-0">
          {!task.done && (
            <button
              type="button" onClick={() => startTask(task.id)}
              className="btn btn-primary text-xs px-3.5 py-2 inline-flex items-center gap-1 min-h-11"
              aria-label={`Start ${task.title} with focus timer`}
            >
              <Play className="w-4 h-4" /> Start
            </button>
          )}
          <button
            type="button" onClick={() => beginEdit(task)}
            className="w-11 h-11 rounded-xl inline-flex items-center justify-center hover:bg-[var(--surface-hover)] cursor-pointer shrink-0 transition-colors"
            style={{ color: 'var(--text-3)' }}
            aria-label={`Edit ${task.title}`}
            title="Edit task"
          >
            <Pencil className="w-4 h-4" />
          </button>
          {!task.done && !task.skipped && (
            <button
              type="button" onClick={() => updateTask(task.id, { skipped: true })}
              className="w-11 h-11 rounded-xl inline-flex items-center justify-center hover:bg-[var(--surface-hover)] cursor-pointer shrink-0 transition-colors"
              style={{ color: 'var(--text-3)' }}
              aria-label={`Skip ${task.title} today`}
              title="Skip today"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button" onClick={() => deleteTask(task.id)}
            className="w-11 h-11 rounded-xl inline-flex items-center justify-center hover:bg-[var(--surface-hover)] cursor-pointer shrink-0 transition-colors"
            style={{ color: 'var(--text-4)' }}
            aria-label={`Delete ${task.title}`}
            title="Delete task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </span>
      </div>
    );
  };

  const targetPct = tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0;
  const heroName = !authProfile && !user && profile.name === 'Student' ? 'there' : displayName;

  /* New students see one clear first action instead of a row of zeros. */
  const firstActionCard = (
    <div className="surface-card px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
      <p className="text-sm leading-relaxed min-w-0" style={{ color: 'var(--text-3)' }}>
        <strong style={{ color: 'var(--text-1)' }}>Start with your first mock.</strong>{' '}
        Attempt one full {profile.stream === 'Foundation' ? 'practice' : profile.stream} CBT — accuracy, weak chapters and progress appear here automatically.
      </p>
      <div className="flex gap-2 shrink-0 flex-wrap">
        <Link href="/cbt" className="btn btn-primary text-xs px-4 py-2.5">
          <MonitorCheck className="w-4 h-4" /> Take your first mock
        </Link>
        <Link href="/planner" className="btn btn-secondary text-xs px-4 py-2.5">
          Add today&apos;s first target
        </Link>
      </div>
    </div>
  );

  const continueCard = latestCBT ? (
    <div className="surface-card px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Continue where you left off</p>
        <p className="text-sm font-bold truncate mt-0.5" style={{ color: 'var(--text-1)' }}>{latestCBT.paperTitle}</p>
        <p className="text-xs mt-0.5 font-mono-tabular" style={{ color: 'var(--text-3)' }}>
          {latestCBT.accuracy}% accuracy · {latestCBT.score}/{latestCBT.maxScore} marks · {latestCBT.completedAt}
        </p>
      </div>
      <Link href="/cbt" className="btn btn-primary text-xs px-4 py-2.5 shrink-0">Resume mock</Link>
    </div>
  ) : lastCompletedChapter ? (
    <div className="surface-card px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Continue where you left off</p>
        <p className="text-sm font-bold truncate mt-0.5" style={{ color: 'var(--text-1)' }}>Revisit: {lastCompletedChapter.title}</p>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>{lastCompletedChapter.subject} · Class {lastCompletedChapter.classGrade}</p>
      </div>
      <Link href="/planner" className="btn btn-primary text-xs px-4 py-2.5 shrink-0">Open planner</Link>
    </div>
  ) : null;

  const pickerChapterId = pickChapterId && streamChapters.some((c) => c.id === pickChapterId)
    ? pickChapterId
    : (firstIncomplete?.id ?? streamChapters[0]?.id ?? '');

  return (
    <div className="page-container pt-5 pb-8 md:py-10 space-y-5 md:space-y-7">
      {/* Mobile hero */}
      <div className="md:hidden space-y-1">
        <p className="text-sm font-medium" style={{ color: 'var(--text-3)' }}>
          Hello, {heroName}!
        </p>
        <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight" style={{ color: 'var(--text-1)' }}>
          What would you like to study today?
        </h1>
        <p className="text-[11px] pt-1" style={{ color: 'var(--text-3)' }}>
          {todayLabel} · {profile.stream} · Class {profile.classGrade} · Target {profile.targetYear}
        </p>
      </div>

      {/* Mobile pastel stat cards — or the first action for a new student */}
      {isNewStudent ? (
        <div className="md:hidden">{firstActionCard}</div>
      ) : (
        <div className="md:hidden grid grid-cols-2 gap-3">
          <Link
            href="/planner"
            className="rounded-[22px] p-4 flex flex-col gap-3 transition-transform active:scale-[0.98]"
            style={{ backgroundColor: 'var(--pastel-blue)', border: '1px solid color-mix(in srgb, var(--pastel-blue-ink) 12%, transparent)' }}
          >
            <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'color-mix(in srgb, var(--pastel-blue-ink) 16%, transparent)', color: 'var(--pastel-blue-ink)' }}>
              <CheckCircle2 className="w-[18px] h-[18px]" />
            </span>
            <div>
              <p className="font-mono-tabular text-2xl font-bold leading-none" style={{ color: 'var(--text-1)' }}>
                {doneTasks}<span className="text-sm font-semibold" style={{ color: 'var(--text-3)' }}>/{tasks.length}</span>
              </p>
              <p className="text-[11px] font-semibold mt-1.5" style={{ color: 'var(--text-2)' }}>Targets done</p>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'color-mix(in srgb, var(--pastel-blue-ink) 16%, transparent)' }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${targetPct}%`, backgroundColor: 'var(--pastel-blue-ink)' }} />
            </div>
          </Link>

          <Link
            href="/planner"
            className="rounded-[22px] p-4 flex flex-col gap-3 transition-transform active:scale-[0.98]"
            style={{ backgroundColor: 'var(--pastel-orange)', border: '1px solid color-mix(in srgb, var(--pastel-orange-ink) 12%, transparent)' }}
          >
            <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'color-mix(in srgb, var(--pastel-orange-ink) 16%, transparent)', color: 'var(--pastel-orange-ink)' }}>
              <CalendarCheck className="w-[18px] h-[18px]" />
            </span>
            <div>
              <p className="font-mono-tabular text-2xl font-bold leading-none" style={{ color: 'var(--text-1)' }}>
                {syllabusPct}<span className="text-sm font-semibold" style={{ color: 'var(--text-3)' }}>%</span>
              </p>
              <p className="text-[11px] font-semibold mt-1.5" style={{ color: 'var(--text-2)' }}>Syllabus covered</p>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'color-mix(in srgb, var(--pastel-orange-ink) 16%, transparent)' }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${syllabusPct}%`, backgroundColor: 'var(--pastel-orange-ink)' }} />
            </div>
          </Link>
        </div>
      )}

      {/* Desk Header + Inline Class Control (desktop) — the exam selector lives once, in the top bar */}
      <div className="hidden md:flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 md:pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-1.5">
          <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--text-1)' }}>
            Welcome back, <span style={{ color: 'var(--brand)' }}>{displayName}</span>
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>
            {todayLabel} · {profile.stream} · Class {profile.classGrade} · Target {profile.targetYear}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={profile.classGrade}
            onChange={(e) => updateProfile({ classGrade: e.target.value as ClassGrade })}
            className="input-base w-auto text-xs font-semibold py-2"
            aria-label="Select class grade"
          >
            <option value="9">Class 9</option>
            <option value="10">Class 10</option>
            <option value="11">Class 11</option>
            <option value="12">Class 12</option>
          </select>

          <Link href="/cbt" className="btn btn-primary text-xs py-2 px-4">
            <MonitorCheck className="w-4 h-4" />
            Launch CBT Mock
          </Link>
        </div>
      </div>

      {/* Slim progress strip (desktop) — or the first action banner for a new student */}
      {isNewStudent ? (
        <div className="hidden md:block">{firstActionCard}</div>
      ) : (
        <div className="hidden md:grid surface-card px-2 py-4 grid-cols-2 lg:grid-cols-4">
          <div className="px-4 py-1">
            <p className="font-mono-tabular text-xl font-bold" style={{ color: 'var(--text-1)' }}>
              {doneTasks}<span style={{ color: 'var(--text-4)' }}> / {tasks.length}</span>
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>Today&apos;s targets done</p>
          </div>
          <div className="px-4 py-1 lg:border-l" style={{ borderColor: 'var(--border-1)' }}>
            <p className="font-mono-tabular text-xl font-bold" style={{ color: 'var(--brand)' }}>
              {syllabusPct}%
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
              Syllabus · {streamCompleted}/{streamChapters.length} chapters
            </p>
          </div>
          <div className="px-4 py-1 lg:border-l" style={{ borderColor: 'var(--border-1)' }}>
            <p className="font-mono-tabular text-xl font-bold" style={{ color: 'var(--text-1)' }}>
              {latestCBT ? `${latestCBT.accuracy}%` : '—'}
            </p>
            <p className="text-xs mt-0.5 leading-snug line-clamp-2" style={{ color: 'var(--text-3)' }}>
              Latest CBT accuracy{latestCBT ? ` · ${latestCBT.paperTitle}` : ''}
            </p>
          </div>
          <div className="px-4 py-1 lg:border-l" style={{ borderColor: 'var(--border-1)' }}>
            <p className="font-mono-tabular text-xl font-bold" style={{ color: 'var(--text-1)' }}>
              {streamBookmarks.length + streamDoubts.length}
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
              {streamBookmarks.length} bookmarks · {streamDoubts.length} doubts
            </p>
          </div>
        </div>
      )}

      {/* Mobile quick access — pastel icon cards + list */}
      <div className="md:hidden space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-wider px-1" style={{ color: 'var(--text-3)' }}>Study</p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { href: '/pyqs', label: 'PYQ Practice', sub: 'Previous year questions', icon: FileText, bg: 'var(--pastel-blue)', ink: 'var(--pastel-blue-ink)' },
            { href: '/cbt', label: 'CBT Mock', sub: 'Full-length tests', icon: MonitorCheck, bg: 'var(--pastel-orange)', ink: 'var(--pastel-orange-ink)' },
            { href: '/flashcards', label: 'Flashcards', sub: 'Spaced repetition', icon: Layers, bg: 'var(--pastel-violet)', ink: 'var(--pastel-violet-ink)' },
            { href: '/notes', label: 'Notes', sub: 'Chapter summaries', icon: BookOpenCheck, bg: 'var(--pastel-green)', ink: 'var(--pastel-green-ink)' },
          ].map(({ href, label, sub, icon: Icon, bg, ink }) => (
            <Link key={href} href={href} className="surface-card p-4 flex flex-col gap-3 transition-transform active:scale-[0.98]">
              <span className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: bg, color: ink }}>
                <Icon className="w-5 h-5" />
              </span>
              <span>
                <span className="block text-sm font-bold" style={{ color: 'var(--text-1)' }}>{label}</span>
                <span className="block text-[11px] mt-0.5" style={{ color: 'var(--text-3)' }}>{sub}</span>
              </span>
            </Link>
          ))}
        </div>

        <div className="surface-card p-1.5">
          {[
            { href: '/ncert', label: 'NCERT Textbooks', sub: 'Official volumes & chapters', icon: BookOpen, bg: 'var(--pastel-green)', ink: 'var(--pastel-green-ink)' },
            { href: '/planner', label: 'Study Planner', sub: 'Daily targets & syllabus ticks', icon: CalendarCheck, bg: 'var(--pastel-blue)', ink: 'var(--pastel-blue-ink)' },
            { href: '/exams', label: 'Exam Corners', sub: 'Dates, patterns & weightage', icon: GraduationCap, bg: 'var(--pastel-pink)', ink: 'var(--pastel-pink-ink)' },
            { href: '/blog', label: 'Study Guides', sub: 'Strategy & revision notes', icon: BookMarked, bg: 'var(--pastel-orange)', ink: 'var(--pastel-orange-ink)' },
          ].map(({ href, label, sub, icon: Icon, bg, ink }, idx) => (
            <Link
              key={href} href={href}
              className="flex items-center gap-3 px-2.5 py-2.5 rounded-2xl transition-colors hover:bg-[var(--surface-hover)]"
              style={idx > 0 ? { borderTop: '1px solid var(--border-1)' } : undefined}
            >
              <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: bg, color: ink }}>
                <Icon className="w-[18px] h-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold truncate" style={{ color: 'var(--text-1)' }}>{label}</span>
                <span className="block text-[11px] truncate" style={{ color: 'var(--text-3)' }}>{sub}</span>
              </span>
              <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--text-4)' }} />
            </Link>
          ))}
        </div>
      </div>

      {/* ── Phase 2: daily plan — study queue first, focus timer beside it ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="surface-card p-5 sm:p-6 space-y-4 lg:col-span-8 order-1 cl-rise-in" aria-label="Today's study queue">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>Today&apos;s Study Queue</h2>
            <Link href="/planner" className="text-xs font-semibold hover:underline shrink-0" style={{ color: 'var(--brand)' }}>
              Full Planner →
            </Link>
          </div>

          {/* Suggested plan: learn + practise + revise (add or dismiss each) */}
          {tasks.length > 0 && pendingTasks.length < 3 && suggestions.length > 0 && (
            <div className="surface-inset p-4 space-y-2.5">
              <p className="text-xs font-bold inline-flex items-center gap-1.5" style={{ color: 'var(--text-1)' }}>
                <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--brand)' }} /> Suggested for today
              </p>
              <div className="space-y-2">
                {suggestions.map((s) => (
                  <div key={s.key} className="flex items-center gap-2.5 rounded-2xl border py-2.5 pl-4 pr-2.5" style={{ backgroundColor: 'var(--surface-card)', borderTopColor: 'var(--border-1)', borderRightColor: 'var(--border-1)', borderBottomColor: 'var(--border-1)', borderLeftWidth: 3, borderLeftStyle: 'solid', borderLeftColor: KIND_RAIL[s.kind] }}>
                    {kindBadge(s.kind)}
                    <span className="flex-1 min-w-0">
                      <span className="block text-[13px] font-semibold truncate" style={{ color: 'var(--text-1)' }}>{s.title}</span>
                      <span className="block text-[11px] font-mono-tabular" style={{ color: 'var(--text-3)' }}>{s.subject} · {s.minutes} min</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => { addTask(s.title, s.subject, s.minutes, s.kind, s.chapter); dismissSuggestion(s.key); }}
                      className="btn btn-primary text-xs px-3.5 py-2 shrink-0 min-h-11 inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                    <button
                      type="button" onClick={() => dismissSuggestion(s.key)}
                      className="w-11 h-11 rounded-xl inline-flex items-center justify-center hover:bg-[var(--surface-hover)] cursor-pointer shrink-0 transition-colors"
                      style={{ color: 'var(--text-4)' }}
                      aria-label={`Dismiss suggestion: ${s.title}`}
                      title="Dismiss suggestion"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add a target (e.g., Electrostatics 20 PYQs)…"
              className="input-base flex-1" aria-label="New study task"
            />
            <select value={newTaskKind} onChange={(e) => setNewTaskKind(e.target.value as TaskKind)} className="input-base sm:w-32 text-xs" aria-label="Task type">
              <option value="learn">Learn</option>
              <option value="practise">Practise</option>
              <option value="revise">Revise</option>
            </select>
            <select value={taskSubjectValue} onChange={(e) => setNewTaskSubject(e.target.value)} className="input-base sm:w-32 text-xs" aria-label="Subject for task">
              {allowedSubjects.map((s) => (
                <option key={s} value={s}>{s === 'Mathematics' ? 'Maths' : s}</option>
              ))}
              <option value="Wellbeing">Break</option>
            </select>
            <button type="submit" className="btn btn-primary text-xs px-4 shrink-0">
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>

          {tasks.length === 0 ? (
            <div className="surface-inset p-5 space-y-3">
              <p className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>Pick a chapter to build your first plan</p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
                We&apos;ll create three tasks for it — learn, practise and revise — ready to start with the timer.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={pickerChapterId}
                  onChange={(e) => setPickChapterId(e.target.value)}
                  className="input-base flex-1 text-xs" aria-label="Pick a chapter for your first plan"
                >
                  {orderedChapters.slice(0, 24).map((ch) => (
                    <option key={ch.id} value={ch.id}>{ch.subject} · {ch.title}</option>
                  ))}
                </select>
                <button
                  type="button" disabled={!pickerChapterId}
                  onClick={() => buildPlanForChapter(pickerChapterId)}
                  className="btn btn-primary text-xs px-4 py-2.5 shrink-0 disabled:opacity-50"
                >
                  Build my first plan
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="space-y-2.5">
                {pendingTasks.length === 0 ? (
                  <p className="py-4 text-center text-sm font-medium" style={{ color: 'var(--sage)' }}>
                    All caught up — every target for today is done.
                  </p>
                ) : (
                  pendingTasks.map(renderTask)
                )}
              </div>

              {skippedTasks.length > 0 && (
                <p className="pt-3 mt-1 border-t text-xs flex items-center gap-2" style={{ borderColor: 'var(--border-1)', color: 'var(--text-3)' }}>
                  {skippedTasks.length} skipped today
                  <button
                    type="button"
                    onClick={() => skippedTasks.forEach((t) => updateTask(t.id, { skipped: false }))}
                    className="font-bold hover:underline cursor-pointer"
                    style={{ color: 'var(--brand)' }}
                  >
                    Undo skip
                  </button>
                </p>
              )}

              {completedTasks.length > 0 && (
                <div className="pt-3 mt-1 border-t" style={{ borderColor: 'var(--border-1)' }}>
                  <button
                    type="button" onClick={() => setShowCompleted((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer hover:underline"
                    style={{ color: 'var(--text-3)' }} aria-expanded={showCompleted}
                  >
                    {showCompleted ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    {showCompleted ? 'Hide' : 'Show'} completed ({completedTasks.length})
                  </button>
                  {showCompleted && (
                    <div className="divide-y opacity-70" style={{ borderColor: 'var(--border-1)' }}>
                      {completedTasks.map(renderTask)}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Focus timer beside the queue */}
        <div className="lg:col-span-4 order-2 cl-rise-in" id="focus-timer-card" style={{ animationDelay: '90ms' }}>
          <FocusTimer />
        </div>
      </div>

      <div className="cl-rise-in" style={{ animationDelay: '160ms' }}>{continueCard}</div>

      {/* Weak chapters — only once a chapter has 10+ attempts behind it */}
      {weakChapters.length > 0 && (
        <section className="surface-card p-5 sm:p-6 space-y-3 cl-rise-in" style={{ animationDelay: '220ms' }} aria-label="Weak chapters">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>Weak chapters to fix</h2>
            <span className="text-[11px]" style={{ color: 'var(--text-3)' }}>Lowest accuracy first · 10+ attempts each</span>
          </div>
          <div className="grid md:grid-cols-3 gap-3">
            {weakChapters.map((w) => (
              <div key={`${w.subject}::${w.chapter}`} className="surface-inset p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="badge badge-cobalt">{w.subject}</span>
                  <span className="text-[11px] font-mono-tabular ml-auto" style={{ color: 'var(--text-3)' }}>
                    {w.correct}/{w.attempted} correct
                  </span>
                </div>
                <p className="text-sm font-bold leading-snug line-clamp-2" style={{ color: 'var(--text-1)' }}>{w.chapter}</p>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-card)' }}>
                  <div className="h-full rounded-full" style={{ width: `${w.accuracy}%`, backgroundColor: w.accuracy >= 60 ? 'var(--sage)' : w.accuracy >= 40 ? 'var(--amber)' : 'var(--danger)' }} />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-sm font-bold" style={{ color: w.accuracy >= 60 ? 'var(--sage)' : w.accuracy >= 40 ? 'var(--amber)' : 'var(--danger)' }}>{w.accuracy}% accuracy</span>
                  <Link href={practiceHrefFor(w.subject, w.chapter)} className="btn btn-primary text-[11px] px-3 py-1.5">Practise</Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Quick access tiles (desktop) — only shortcuts not already in the sidebar */}
      <div className="hidden md:grid grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { href: '/notes', label: 'Notes', icon: BookOpenCheck },
          { href: '/flashcards', label: 'Flashcards', icon: Layers },
          { href: '/planner', label: 'Planner', icon: CalendarCheck },
          { href: '/exams', label: 'Exam Corners', icon: GraduationCap },
          { href: '/blog', label: 'Guides', icon: BookMarked },
        ].map(({ href, label, icon: Icon }) => (
          <Link
            key={href} href={href}
            className="surface-card p-4 flex flex-col items-center gap-2.5 text-center transition-colors hover:border-[var(--text-3)]"
          >
            <span className="flex h-10 h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: 'var(--surface-inset)', color: 'var(--text-1)' }}>
              <Icon className="w-5 h-5" />
            </span>
            <span className="text-xs font-semibold" style={{ color: 'var(--text-1)' }}>{label}</span>
          </Link>
        ))}
      </div>

      {/* Bookmarks + syllabus progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="surface-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
              <Bookmark className="w-4 h-4" style={{ color: 'var(--brand)' }} />
              Saved Revision Shelf
            </h2>
            <span className="font-mono-tabular text-xs font-semibold" style={{ color: 'var(--text-3)' }}>
              {streamBookmarks.length}
            </span>
          </div>

          {streamBookmarks.length === 0 ? (
            <div className="surface-inset p-5 text-center text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
              {bookmarks.length > 0
                ? `No saved items for ${profile.stream === 'Both' ? 'your exams' : profile.stream} yet — saves for another exam are hidden while it is selected.`
                : 'Bookmark any NCERT volume, library book, or blog guide to keep it pinned here.'}
            </div>
          ) : (
            <div className="space-y-2">
              {streamBookmarks.slice(0, 6).map((b) => (
                <Link
                  key={b.id} href={b.href}
                  className="surface-inset px-3.5 py-2.5 flex items-center justify-between gap-3 hover:border-[var(--brand)] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold leading-snug line-clamp-2 break-words" style={{ color: 'var(--text-1)' }}>
                      {b.title}
                    </p>
                    <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>
                      {b.type} · {b.subject}
                    </p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--brand)' }} />
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="surface-card p-5 sm:p-6 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
              <CalendarCheck className="w-4 h-4" style={{ color: 'var(--brand)' }} />
              Syllabus Progress
            </h2>
            <Link href="/planner" aria-label="Open planner" className="text-xs font-semibold hover:underline shrink-0 whitespace-nowrap" style={{ color: 'var(--brand)' }}>
              Planner →
            </Link>
          </div>
          <div className="flex items-end gap-2">
            <span className="font-mono-tabular text-3xl font-bold leading-none" style={{ color: 'var(--text-1)' }}>
              {syllabusPct}%
            </span>
            <span className="text-xs pb-0.5" style={{ color: 'var(--text-3)' }}>
              {streamCompleted} of {streamChapters.length} chapters done
            </span>
          </div>
          <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-inset)' }}>
            <div className="h-full rounded-full transition-all" style={{ width: `${syllabusPct}%`, backgroundColor: 'var(--brand)' }} />
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
            {syllabusPct === 0
              ? 'Tick off chapters in the planner as you finish them — progress shows up here automatically.'
              : syllabusPct >= 100
                ? 'Full syllabus covered. Shift focus to revision and mocks.'
                : 'Keep the streak going — open the planner to pick the next high-weightage chapter.'}
          </p>

          {/* Per-subject progress */}
          {subjectProgress.length > 1 && (
            <div className="pt-3 mt-1 border-t space-y-2.5" style={{ borderColor: 'var(--border-1)' }}>
              {subjectProgress.map((g) => (
                <div key={g.subject}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-bold" style={{ color: 'var(--text-1)' }}>{g.subject === 'Mathematics' ? 'Maths' : g.subject}</span>
                    <span className="text-[11px] font-mono-tabular" style={{ color: 'var(--text-3)' }}>{g.done}/{g.total} · {g.pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden mt-1" style={{ backgroundColor: 'var(--surface-inset)' }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${g.pct}%`, backgroundColor: 'var(--brand)' }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Exam countdown + weekly pace */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="surface-inset rounded-xl p-3 text-center">
              <p className="font-mono-tabular text-xl font-bold leading-none" style={{ color: 'var(--text-1)' }}>{examCountdown.days}</p>
              <p className="text-[11px] mt-1.5 leading-snug" style={{ color: 'var(--text-3)' }}>
                days to {examCountdown.label}<br />{examCountdown.dateLabel}
              </p>
            </div>
            <div className="surface-inset rounded-xl p-3 text-center">
              <p className="font-mono-tabular text-xl font-bold leading-none" style={{ color: 'var(--text-1)' }}>
                {chaptersPerWeek}<span className="text-xs font-semibold" style={{ color: 'var(--text-3)' }}>/week</span>
              </p>
              <p className="text-[11px] mt-1.5 leading-snug" style={{ color: 'var(--text-3)' }}>
                chapters needed{weekSessions !== null ? <><br />{weekSessions} focus session{weekSessions === 1 ? '' : 's'} this week</> : null}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
