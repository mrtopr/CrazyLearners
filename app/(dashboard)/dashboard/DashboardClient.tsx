'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Bookmark,
  MonitorCheck,
  BookOpenCheck,
  FileText,
  BookOpen,
  CalendarCheck,
  ArrowRight,
  TrendingUp,
  BookMarked,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Layers,
  GraduationCap,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useStudyStore, StreamType, ClassGrade } from '@/lib/study-store';
import { SYLLABUS_CHAPTERS } from '@/lib/catalog';
import { useAuth } from '@/lib/auth-context';
import { FocusTimer } from '@/app/components/FocusTimer';

export default function DashboardClient() {
  const { user, profile: authProfile } = useAuth();
  const {
    profile,
    updateProfile,
    tasks,
    toggleTask,
    addTask,
    deleteTask,
    bookmarks,
    completedChapters,
    cbtHistory,
    doubts,
  } = useStudyStore();

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState('Physics');
  const [showCompleted, setShowCompleted] = useState(false);

  const displayName = authProfile?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || profile.name;
  const doneTasks = tasks.filter((t) => t.done).length;
  const pendingTasks = tasks.filter((t) => !t.done);
  const completedTasks = tasks.filter((t) => t.done);
  const syllabusPct = Math.round((completedChapters.length / SYLLABUS_CHAPTERS.length) * 100);
  const latestCBT = cbtHistory[0];
  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const chartData = [...cbtHistory]
    .reverse()
    .map((item, idx) => ({
      name: `Test ${idx + 1}`,
      accuracy: item.accuracy,
      score: Math.round((item.score / Math.max(1, item.maxScore)) * 100),
    }));

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask(newTaskTitle, newTaskSubject, 45);
    setNewTaskTitle('');
  };

  const renderTask = (task: (typeof tasks)[number]) => (
    <div key={task.id} className="py-3 flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => toggleTask(task.id)}
        className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
        aria-pressed={task.done}
      >
        {task.done ? (
          <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: 'var(--sage)' }} />
        ) : (
          <Circle className="w-5 h-5 shrink-0" style={{ color: 'var(--text-4)' }} />
        )}
        <div className="min-w-0">
          <p
            className={`text-sm font-medium truncate ${task.done ? 'line-through' : ''}`}
            style={{ color: task.done ? 'var(--text-3)' : 'var(--text-1)' }}
          >
            {task.title}
          </p>
          <p className="text-xs font-mono-tabular" style={{ color: 'var(--text-3)' }}>
            {task.subject} · {task.durationMin} min
          </p>
        </div>
      </button>
      <button
        type="button"
        onClick={() => deleteTask(task.id)}
        className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer shrink-0"
        style={{ color: 'var(--text-4)' }}
        aria-label={`Delete ${task.title}`}
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );

  const targetPct = tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0;
  const heroName = !authProfile && !user && profile.name === 'Student' ? 'there' : displayName;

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

      {/* Mobile pastel stat cards */}
      <div className="md:hidden grid grid-cols-2 gap-3">
        <Link
          href="/planner"
          className="rounded-[22px] p-4 flex flex-col gap-3 transition-transform active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--pastel-blue)',
            border: '1px solid color-mix(in srgb, var(--pastel-blue-ink) 12%, transparent)',
          }}
        >
          <span
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--pastel-blue-ink) 16%, transparent)',
              color: 'var(--pastel-blue-ink)',
            }}
          >
            <CheckCircle2 className="w-[18px] h-[18px]" />
          </span>
          <div>
            <p className="font-mono-tabular text-2xl font-bold leading-none" style={{ color: 'var(--text-1)' }}>
              {doneTasks}
              <span className="text-sm font-semibold" style={{ color: 'var(--text-3)' }}>/{tasks.length}</span>
            </p>
            <p className="text-[11px] font-semibold mt-1.5" style={{ color: 'var(--text-2)' }}>
              Targets done
            </p>
          </div>
          <div
            className="h-1.5 rounded-full overflow-hidden"
            style={{ backgroundColor: 'color-mix(in srgb, var(--pastel-blue-ink) 16%, transparent)' }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${targetPct}%`, backgroundColor: 'var(--pastel-blue-ink)' }}
            />
          </div>
        </Link>

        <Link
          href="/planner"
          className="rounded-[22px] p-4 flex flex-col gap-3 transition-transform active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--pastel-orange)',
            border: '1px solid color-mix(in srgb, var(--pastel-orange-ink) 12%, transparent)',
          }}
        >
          <span
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--pastel-orange-ink) 16%, transparent)',
              color: 'var(--pastel-orange-ink)',
            }}
          >
            <CalendarCheck className="w-[18px] h-[18px]" />
          </span>
          <div>
            <p className="font-mono-tabular text-2xl font-bold leading-none" style={{ color: 'var(--text-1)' }}>
              {syllabusPct}
              <span className="text-sm font-semibold" style={{ color: 'var(--text-3)' }}>%</span>
            </p>
            <p className="text-[11px] font-semibold mt-1.5" style={{ color: 'var(--text-2)' }}>
              Syllabus covered
            </p>
          </div>
          <div
            className="h-1.5 rounded-full overflow-hidden"
            style={{ backgroundColor: 'color-mix(in srgb, var(--pastel-orange-ink) 16%, transparent)' }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${syllabusPct}%`, backgroundColor: 'var(--pastel-orange-ink)' }}
            />
          </div>
        </Link>
      </div>

      {/* Desk Header + Inline Stream/Class Controls (desktop) */}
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
            value={profile.stream}
            onChange={(e) => updateProfile({ stream: e.target.value as StreamType })}
            className="input-base w-auto text-xs font-semibold py-2"
            aria-label="Select exam stream"
          >
            <option value="JEE">JEE Main &amp; Adv</option>
            <option value="NEET">NEET UG</option>
            <option value="Both">JEE + NEET (PCMB)</option>
            <option value="Foundation">Class 9–10 Foundation</option>
          </select>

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

      {/* Slim progress strip (desktop) */}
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
            Syllabus · {completedChapters.length}/{SYLLABUS_CHAPTERS.length} chapters
          </p>
        </div>
        <div className="px-4 py-1 lg:border-l" style={{ borderColor: 'var(--border-1)' }}>
          <p className="font-mono-tabular text-xl font-bold" style={{ color: 'var(--text-1)' }}>
            {latestCBT ? `${latestCBT.accuracy}%` : '—'}
          </p>
          <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-3)' }}>
            Latest CBT accuracy{latestCBT ? ` · ${latestCBT.paperTitle}` : ''}
          </p>
        </div>
        <div className="px-4 py-1 lg:border-l" style={{ borderColor: 'var(--border-1)' }}>
          <p className="font-mono-tabular text-xl font-bold" style={{ color: 'var(--text-1)' }}>
            {bookmarks.length + doubts.length}
          </p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
            {bookmarks.length} bookmarks · {doubts.length} doubts
          </p>
        </div>
      </div>

      {/* Mobile quick access — pastel icon cards + list */}
      <div className="md:hidden space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-wider px-1" style={{ color: 'var(--text-3)' }}>
          Study
        </p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { href: '/pyqs', label: 'PYQ Practice', sub: 'Previous year questions', icon: FileText, bg: 'var(--pastel-blue)', ink: 'var(--pastel-blue-ink)' },
            { href: '/cbt', label: 'CBT Mock', sub: 'Full-length tests', icon: MonitorCheck, bg: 'var(--pastel-orange)', ink: 'var(--pastel-orange-ink)' },
            { href: '/flashcards', label: 'Flashcards', sub: 'Spaced repetition', icon: Layers, bg: 'var(--pastel-violet)', ink: 'var(--pastel-violet-ink)' },
            { href: '/notes', label: 'Notes', sub: 'Chapter summaries', icon: BookOpenCheck, bg: 'var(--pastel-green)', ink: 'var(--pastel-green-ink)' },
          ].map(({ href, label, sub, icon: Icon, bg, ink }) => (
            <Link
              key={href}
              href={href}
              className="surface-card p-4 flex flex-col gap-3 transition-transform active:scale-[0.98]"
            >
              <span
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: bg, color: ink }}
              >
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
              key={href}
              href={href}
              className="flex items-center gap-3 px-2.5 py-2.5 rounded-2xl transition-colors hover:bg-[var(--surface-hover)]"
              style={idx > 0 ? { borderTop: '1px solid var(--border-1)' } : undefined}
            >
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: bg, color: ink }}
              >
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

      {/* Quick access tiles (desktop) */}
      <div className="hidden md:grid grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { href: '/notes', label: 'Notes', icon: BookOpenCheck },
          { href: '/ncert', label: 'NCERT', icon: BookOpen },
          { href: '/pyqs', label: 'PYQ Bank', icon: FileText },
          { href: '/cbt', label: 'CBT Mock', icon: MonitorCheck },
          { href: '/flashcards', label: 'Flashcards', icon: Layers },
          { href: '/planner', label: 'Planner', icon: CalendarCheck },
          { href: '/exams', label: 'Exam Corners', icon: GraduationCap },
          { href: '/blog', label: 'Guides', icon: BookMarked },
        ].map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="surface-card p-4 flex flex-col items-center gap-2.5 text-center transition-colors hover:border-[var(--text-3)]"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--surface-inset)', color: 'var(--text-1)' }}
            >
              <Icon className="w-5 h-5" />
            </span>
            <span className="text-xs font-semibold" style={{ color: 'var(--text-1)' }}>{label}</span>
          </Link>
        ))}
      </div>

      {/* Main Two-Column Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 cols: Focus Timer + Today's Study Queue + CBT Trend */}
        <div className="lg:col-span-8 space-y-6">
          <FocusTimer />
          <section className="surface-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>
                  Today&apos;s Study Queue
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                  Check off completed blocks or add a focused revision sprint.
                </p>
              </div>
              <Link href="/planner" className="text-xs font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
                Full Planner →
              </Link>
            </div>

            <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a target (e.g., Electrostatics 20 PYQs)…"
                className="input-base flex-1"
                aria-label="New study task"
              />
              <select
                value={newTaskSubject}
                onChange={(e) => setNewTaskSubject(e.target.value)}
                className="input-base sm:w-32 text-xs"
                aria-label="Subject for task"
              >
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Maths">Maths</option>
                <option value="Biology">Biology</option>
                <option value="Wellbeing">Break</option>
              </select>
              <button type="submit" className="btn btn-primary text-xs px-4 shrink-0">
                <Plus className="w-4 h-4" />
                Add
              </button>
            </form>

            {tasks.length === 0 ? (
              <p className="py-6 text-center text-sm" style={{ color: 'var(--text-3)' }}>
                Your queue is clear. Add a focus block above to start.
              </p>
            ) : (
              <div>
                <div className="divide-y" style={{ borderColor: 'var(--border-1)' }}>
                  {pendingTasks.length === 0 ? (
                    <p className="py-4 text-center text-sm font-medium" style={{ color: 'var(--sage)' }}>
                      All caught up — every target for today is done.
                    </p>
                  ) : (
                    pendingTasks.map(renderTask)
                  )}
                </div>

                {completedTasks.length > 0 && (
                  <div className="pt-3 mt-1 border-t" style={{ borderColor: 'var(--border-1)' }}>
                    <button
                      type="button"
                      onClick={() => setShowCompleted((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer hover:underline"
                      style={{ color: 'var(--text-3)' }}
                      aria-expanded={showCompleted}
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

          {/* CBT Accuracy Trend Chart */}
          <section className="surface-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
                  <TrendingUp className="w-4 h-4" style={{ color: 'var(--brand)' }} />
                  CBT Accuracy &amp; Score Trajectory
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                  Updated automatically after every CBT simulator submission
                </p>
              </div>
              <Link href="/cbt" className="text-xs font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
                Take Mock →
              </Link>
            </div>

            {chartData.length === 0 ? (
              <div className="surface-inset rounded-xl p-6 text-center space-y-2.5">
                <p className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>
                  No mock tests yet
                </p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
                  Attempt your first CBT mock and your accuracy trend will appear here after every submission.
                </p>
                <Link href="/cbt" className="btn btn-primary text-xs py-2 px-4 inline-flex">
                  Take your first mock
                </Link>
              </div>
            ) : (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="clAccuracyFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#71717A" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-1)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-3)' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-3)' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--surface-card)',
                      borderColor: 'var(--border-2)',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: 'var(--text-1)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="accuracy"
                    name="Accuracy %"
                    stroke="#71717A"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#clAccuracyFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            )}
          </section>
        </div>

        {/* Right 4 cols: Bookmarks + Syllabus Progress */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <section className="surface-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
                <Bookmark className="w-4 h-4" style={{ color: 'var(--brand)' }} />
                Saved Revision Shelf
              </h2>
              <span className="font-mono-tabular text-xs font-semibold" style={{ color: 'var(--text-3)' }}>
                {bookmarks.length}
              </span>
            </div>

            {bookmarks.length === 0 ? (
              <div className="surface-inset p-5 text-center text-xs" style={{ color: 'var(--text-3)' }}>
                Bookmark any NCERT volume, library book, or blog guide to keep it pinned here.
              </div>
            ) : (
              <div className="space-y-2">
                {bookmarks.slice(0, 6).map((b) => (
                  <Link
                    key={b.id}
                    href={b.href}
                    className="surface-inset px-3.5 py-2.5 flex items-center justify-between gap-3 hover:border-[var(--brand)] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate" style={{ color: 'var(--text-1)' }}>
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
                {completedChapters.length} of {SYLLABUS_CHAPTERS.length} chapters done
              </span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-inset)' }}>
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${syllabusPct}%`, backgroundColor: 'var(--brand)' }}
              />
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
              {syllabusPct === 0
                ? 'Tick off chapters in the planner as you finish them — progress shows up here automatically.'
                : syllabusPct >= 100
                  ? 'Full syllabus covered. Shift focus to revision and mocks.'
                  : 'Keep the streak going — open the planner to pick the next high-weightage chapter.'}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
