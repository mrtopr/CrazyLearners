'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { BarChart3, Target, Clock, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import { useStudyStore } from '@/lib/study-store';
import { SYLLABUS_CHAPTERS } from '@/lib/catalog';

// Lazy-load recharts so it stays out of this page's initial bundle.
const CbtTrendChart = dynamic(() => import('./CbtTrendChart'), {
  ssr: false,
  loading: () => <div className="skeleton h-52 w-full rounded-xl" aria-hidden="true" />,
});

export function AnalysisClient() {
  const { mounted, profile, cbtHistory, bookmarks, completedChapters, doubts } = useStudyStore();

  const allowedSubjects =
    profile.stream === 'NEET' ? ['Physics', 'Chemistry', 'Biology']
    : profile.stream === 'Both' ? ['Physics', 'Chemistry', 'Maths', 'Mathematics', 'Biology']
    : profile.stream === 'Foundation' ? ['Science', 'Maths', 'Mathematics', 'English', 'Social Science', 'Hindi', 'Sanskrit']
    : ['Physics', 'Chemistry', 'Maths', 'Mathematics'];
  const byClass = SYLLABUS_CHAPTERS.filter((ch) => ch.classGrade === Number(profile.classGrade));
  const byStream = byClass.filter((ch) => allowedSubjects.includes(ch.subject));
  const streamChapters = byStream.length > 0 ? byStream : byClass;
  const streamDone = streamChapters.filter((ch) => completedChapters.includes(ch.id)).length;
  const subjectProgress = allowedSubjects
    .map((s) => {
      const chapters = streamChapters.filter((ch) => ch.subject === s);
      const done = chapters.filter((ch) => completedChapters.includes(ch.id)).length;
      return { subject: s, total: chapters.length, done, pct: chapters.length ? Math.round((done / chapters.length) * 100) : 0 };
    })
    .filter((g) => g.total > 0);

  if (!mounted) {
    return <div className="page-container py-8"><div className="h-24 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--surface-inset)' }} /></div>;
  }

  const totalTests = cbtHistory.length;
  const avgAccuracy = totalTests > 0 ? Math.round(cbtHistory.reduce((sum, t) => sum + (t.accuracy || 0), 0) / totalTests) : 0;
  const avgTime = totalTests > 0 ? Math.round(cbtHistory.reduce((sum, t) => sum + (t.avgSecondsPerQ || 0), 0) / totalTests) : 0;
  const totalMistakes = cbtHistory.reduce((sum, t) => sum + (t.wrong || 0), 0);
  const chartData = [...cbtHistory]
    .reverse()
    .map((item, idx) => ({
      name: `Test ${idx + 1}`,
      accuracy: item.accuracy,
      score: Math.round((item.score / Math.max(1, item.maxScore)) * 100),
    }));
  const hasData = totalTests > 0 || bookmarks.length > 0 || completedChapters.length > 0 || doubts.length > 0;

  return (
    <div className="page-container py-6 md:py-8 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--text-4)' }}>Analysis</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight" style={{ color: 'var(--text-1)' }}>See what needs work</h1>
      </div>

      {!hasData ? (
        <div className="surface-card p-8 text-center max-w-xl">
          <BarChart3 className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--text-4)' }} />
          <h2 className="text-lg font-semibold" style={{ color: 'var(--text-1)' }}>No analysis yet</h2>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-3)' }}>No tests yet.</p>
          <Link href="/pyqs" className="btn btn-primary mt-5 inline-flex">Start practice</Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <StatCard icon={Target} label="Avg accuracy" value={totalTests > 0 ? `${avgAccuracy}%` : '—'} />
            <StatCard icon={TrendingUp} label="Tests taken" value={String(totalTests)} />
            <StatCard icon={AlertTriangle} label="Wrong answers" value={String(totalMistakes)} />
            <StatCard icon={TrendingDown} label="Lost to negative" value={totalMistakes > 0 ? `−${totalMistakes}` : '—'} />
            <StatCard icon={Clock} label="Avg time / Q" value={avgTime > 0 ? `${avgTime}s` : '—'} />
          </div>

          {chartData.length > 0 && (
            <section className="surface-card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
                  <TrendingUp className="w-4 h-4" style={{ color: 'var(--brand)' }} />
                  CBT Accuracy &amp; Score Trajectory
                </h2>
                <Link href="/cbt" className="text-xs font-semibold hover:underline shrink-0" style={{ color: 'var(--brand)' }}>
                  Take Mock →
                </Link>
              </div>
              <div className="mt-4">
                <CbtTrendChart chartData={chartData} />
              </div>
            </section>
          )}

          <div className="grid lg:grid-cols-2 gap-6">
            <section className="surface-card p-5">
              <h2 className="text-base font-semibold" style={{ color: 'var(--text-1)' }}>Syllabus progress</h2>
              <p className="mt-2 text-sm" style={{ color: 'var(--text-3)' }}>
                {streamDone} of {streamChapters.length} chapters marked complete for {profile.stream} · Class {profile.classGrade}.
              </p>
              <div className="mt-4 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-inset)' }}>
                <div className="h-full rounded-full" style={{ width: `${streamChapters.length ? Math.round((streamDone / streamChapters.length) * 100) : 0}%`, backgroundColor: 'var(--brand)' }} />
              </div>
              {subjectProgress.length > 1 && (
                <div className="mt-4 space-y-2.5">
                  {subjectProgress.map((g) => (
                    <div key={g.subject}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-bold" style={{ color: 'var(--text-1)' }}>{g.subject === 'Mathematics' ? 'Maths' : g.subject}</span>
                        <span className="text-[11px] font-mono-tabular" style={{ color: 'var(--text-3)' }}>{g.done}/{g.total} · {g.pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden mt-1" style={{ backgroundColor: 'var(--surface-inset)' }}>
                        <div className="h-full rounded-full" style={{ width: `${g.pct}%`, backgroundColor: 'var(--brand)' }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <Link href="/planner" className="inline-block mt-4 text-sm font-medium" style={{ color: 'var(--brand)' }}>Open planner</Link>
            </section>

            <section className="surface-card p-5">
              <h2 className="text-base font-semibold" style={{ color: 'var(--text-1)' }}>Saved items</h2>
              <div className="mt-4 space-y-3 text-sm" style={{ color: 'var(--text-2)' }}>
                <div className="flex items-center justify-between"><span>Bookmarks</span><span className="font-semibold tabular-nums">{bookmarks.length}</span></div>
                <div className="flex items-center justify-between"><span>Doubts saved</span><span className="font-semibold tabular-nums">{doubts.length}</span></div>
                <div className="flex items-center justify-between"><span>Completed chapters</span><span className="font-semibold tabular-nums">{completedChapters.length}</span></div>
              </div>
            </section>
          </div>

          <section className="surface-card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold" style={{ color: 'var(--text-1)' }}>Recent CBT tests</h2>
              <Link href="/cbt" className="text-sm font-medium" style={{ color: 'var(--brand)' }}>Open tests</Link>
            </div>
            {cbtHistory.length === 0 ? (
              <p className="mt-3 text-sm" style={{ color: 'var(--text-3)' }}>No CBT attempts yet.</p>
            ) : (
              <div className="mt-4 divide-y" style={{ borderColor: 'var(--border-1)' }}>
                {cbtHistory.slice(0, 8).map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: 'var(--text-1)' }}>{item.paperTitle}</p>
                      <p className="text-xs" style={{ color: 'var(--text-3)' }}>{item.completedAt} · {item.correct} correct · {item.wrong} wrong · {item.avgSecondsPerQ}s/Q · <span style={{ color: 'var(--danger)' }}>−{item.wrong} negative</span></p>
                    </div>
                    <p className="text-sm font-semibold tabular-nums" style={{ color: 'var(--text-1)' }}>{item.score}/{item.maxScore}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>; label: string; value: string }) {
  return (
    <div className="surface-card p-4">
      <div className="flex items-center gap-2" style={{ color: 'var(--text-3)' }}>
        <Icon className="w-4 h-4" />
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums" style={{ color: 'var(--text-1)' }}>{value}</p>
    </div>
  );
}
