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
  BrainCircuit,
  CalendarCheck,
  ArrowRight,
  TrendingUp,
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
import { CountdownTicker } from '@/app/components/CountdownTicker';
import { useAuth } from '@/lib/auth-context';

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

  const displayName = authProfile?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || profile.name;
  const doneTasks = tasks.filter((t) => t.done).length;
  const syllabusPct = Math.round((completedChapters.length / SYLLABUS_CHAPTERS.length) * 100);
  const latestCBT = cbtHistory[0];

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

  return (
    <div className="page-container py-8 md:py-10 space-y-8">
      {/* Desk Header + Inline Stream/Class Controls */}
      <div className="surface-card p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: 'var(--text-1)' }}>
            Welcome back, <span className="italic" style={{ color: 'var(--brand)' }}>{displayName}</span>
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>
            Active Track: <strong style={{ color: 'var(--text-1)' }}>{profile.stream}</strong> · Class{' '}
            <strong className="font-mono-tabular" style={{ color: 'var(--text-1)' }}>{profile.classGrade}</strong> · Target{' '}
            <strong className="font-mono-tabular" style={{ color: 'var(--text-1)' }}>{profile.targetYear}</strong>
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

      {/* Live 2027 Countdowns */}
      <CountdownTicker />

      {/* Operational KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-card p-5 space-y-1">
          <span className="text-xs font-semibold" style={{ color: 'var(--text-3)' }}>Daily Targets</span>
          <p className="font-mono-tabular text-2xl font-bold" style={{ color: 'var(--text-1)' }}>
            {doneTasks} / {tasks.length}
          </p>
          <span className="text-xs" style={{ color: 'var(--sage)' }}>Completed today</span>
        </div>

        <div className="surface-card p-5 space-y-1">
          <span className="text-xs font-semibold" style={{ color: 'var(--text-3)' }}>Syllabus Covered</span>
          <p className="font-mono-tabular text-2xl font-bold" style={{ color: 'var(--brand)' }}>
            {syllabusPct}%
          </p>
          <span className="text-xs font-mono-tabular" style={{ color: 'var(--text-3)' }}>
            {completedChapters.length} of {SYLLABUS_CHAPTERS.length} units
          </span>
        </div>

        <div className="surface-card p-5 space-y-1">
          <span className="text-xs font-semibold" style={{ color: 'var(--text-3)' }}>Latest CBT Accuracy</span>
          <p className="font-mono-tabular text-2xl font-bold" style={{ color: 'var(--accent)' }}>
            {latestCBT ? `${latestCBT.accuracy}%` : '—'}
          </p>
          <span className="text-xs truncate block" style={{ color: 'var(--text-3)' }}>
            {latestCBT ? latestCBT.paperTitle : 'No tests attempted yet'}
          </span>
        </div>

        <div className="surface-card p-5 space-y-1">
          <span className="text-xs font-semibold" style={{ color: 'var(--text-3)' }}>Saved &amp; Doubts</span>
          <p className="font-mono-tabular text-2xl font-bold" style={{ color: 'var(--text-1)' }}>
            {bookmarks.length + doubts.length}
          </p>
          <span className="text-xs" style={{ color: 'var(--text-3)' }}>
            {bookmarks.length} bookmarks · {doubts.length} doubts
          </span>
        </div>
      </div>

      {/* Main Two-Column Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 cols: Today's Study Targets + CBT Trend */}
        <div className="lg:col-span-7 space-y-6">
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

            <div className="divide-y" style={{ borderColor: 'var(--border-1)' }}>
              {tasks.length === 0 ? (
                <p className="py-6 text-center text-sm" style={{ color: 'var(--text-3)' }}>
                  Your queue is clear. Add a focus block above to start.
                </p>
              ) : (
                tasks.map((task) => (
                  <div key={task.id} className="py-3 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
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
                      className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
                      style={{ color: 'var(--text-4)' }}
                      aria-label={`Delete ${task.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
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

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="clAccuracyFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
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
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#clAccuracyFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        {/* Right 5 cols: Bookmarks + Quick Shortcuts */}
        <div className="lg:col-span-5 space-y-6">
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

          <section className="surface-card p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>
              Workspace Shortcuts
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              <Link href="/notes" className="surface-inset p-3.5 flex items-center justify-between hover:border-[var(--brand)] transition-colors">
                <span className="flex items-center gap-2.5 text-sm font-semibold" style={{ color: 'var(--text-1)' }}>
                  <BookOpenCheck className="w-4 h-4" style={{ color: 'var(--brand)' }} />
                  Readable Chapter Notes (157 Chs)
                </span>
                <ArrowRight className="w-4 h-4" style={{ color: 'var(--brand)' }} />
              </Link>
              <Link href="/ncert" className="surface-inset p-3.5 flex items-center justify-between hover:border-[var(--brand)] transition-colors">
                <span className="flex items-center gap-2.5 text-sm font-semibold" style={{ color: 'var(--text-1)' }}>
                  <BookOpenCheck className="w-4 h-4" style={{ color: 'var(--sage)' }} />
                  NCERT Textbooks Hub
                </span>
                <ArrowRight className="w-4 h-4" style={{ color: 'var(--text-3)' }} />
              </Link>
              <Link href="/pyqs" className="surface-inset p-3.5 flex items-center justify-between hover:border-[var(--brand)] transition-colors">
                <span className="flex items-center gap-2.5 text-sm font-semibold" style={{ color: 'var(--text-1)' }}>
                  <FileText className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  PYQ Bank &amp; DNA Weightage
                </span>
                <ArrowRight className="w-4 h-4" style={{ color: 'var(--text-3)' }} />
              </Link>
              <Link href="/doubts" className="surface-inset p-3.5 flex items-center justify-between hover:border-[var(--brand)] transition-colors">
                <span className="flex items-center gap-2.5 text-sm font-semibold" style={{ color: 'var(--text-1)' }}>
                  <BrainCircuit className="w-4 h-4" style={{ color: 'var(--brand)' }} />
                  Concept-Linked Doubt Solver
                </span>
                <ArrowRight className="w-4 h-4" style={{ color: 'var(--text-3)' }} />
              </Link>
              <Link href="/planner" className="surface-inset p-3.5 flex items-center justify-between hover:border-[var(--brand)] transition-colors">
                <span className="flex items-center gap-2.5 text-sm font-semibold" style={{ color: 'var(--text-1)' }}>
                  <CalendarCheck className="w-4 h-4" style={{ color: 'var(--amber)' }} />
                  Syllabus &amp; Burnout Guardrails
                </span>
                <ArrowRight className="w-4 h-4" style={{ color: 'var(--text-3)' }} />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
