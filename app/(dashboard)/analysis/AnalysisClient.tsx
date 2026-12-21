'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { BarChart3, Target, Clock, AlertTriangle, TrendingUp } from 'lucide-react';
import { usePracticeStore } from '@/lib/practice/store';
import { getOverallStats, getSubjectStats, getWeakChapters, getMistakeAttempts } from '@/lib/practice/selectors';
import { useStudyStore } from '@/lib/study-store';

export function AnalysisClient() {
  const practice = usePracticeStore();
  const { mounted } = practice;
  const { cbtHistory } = useStudyStore();

  const stats = useMemo(() => getOverallStats(practice), [practice]);
  const subjects = useMemo(() => getSubjectStats(practice), [practice]);
  const weak = useMemo(() => getWeakChapters(practice, 1, 8), [practice]);
  const mistakes = useMemo(() => getMistakeAttempts(practice), [practice]);

  if (!mounted) {
    return <div className="page-container py-8"><div className="h-24 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--surface-inset)' }} /></div>;
  }

  const hasData = stats.total > 0 || cbtHistory.length > 0;

  return (
    <div className="page-container py-6 md:py-8 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--text-4)' }}>Analysis</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight" style={{ color: 'var(--text-1)' }}>See what needs work</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-3)' }}>Based on your real practice and test history on this device.</p>
      </div>

      {!hasData ? (
        <div className="surface-card p-8 text-center max-w-xl">
          <BarChart3 className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--text-4)' }} />
          <h2 className="text-lg font-semibold" style={{ color: 'var(--text-1)' }}>No analysis yet</h2>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-3)' }}>Answer a few questions and your accuracy, weak chapters, and time stats will show up here.</p>
          <Link href="/practice" className="btn btn-primary mt-5 inline-flex">Start practice</Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard icon={Target} label="Accuracy" value={stats.attempted > 0 ? `${stats.accuracy}%` : '—'} />
            <StatCard icon={TrendingUp} label="Attempted" value={String(stats.total)} />
            <StatCard icon={AlertTriangle} label="Mistakes" value={String(mistakes.length)} />
            <StatCard icon={Clock} label="Avg time / Q" value={stats.avgTimeSec > 0 ? `${stats.avgTimeSec}s` : '—'} />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <section className="surface-card p-5">
              <h2 className="text-base font-semibold" style={{ color: 'var(--text-1)' }}>Subjects</h2>
              {subjects.length === 0 ? (
                <p className="mt-3 text-sm" style={{ color: 'var(--text-3)' }}>No subject data yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {subjects.map((s) => (
                    <div key={s.subject} className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: 'var(--text-1)' }}>{s.subject}</p>
                        <p className="text-xs" style={{ color: 'var(--text-3)' }}>{s.correct}/{s.attempted || 0} correct · {s.total} attempted</p>
                      </div>
                      <span className="text-sm font-semibold tabular-nums" style={{ color: 'var(--text-1)' }}>{s.attempted > 0 ? `${s.accuracy}%` : '—'}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="surface-card p-5">
              <h2 className="text-base font-semibold" style={{ color: 'var(--text-1)' }}>Weak chapters</h2>
              {weak.length === 0 ? (
                <p className="mt-3 text-sm" style={{ color: 'var(--text-3)' }}>No weak-chapter signal yet. Practice a chapter to see it here.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {weak.map((c) => (
                    <div key={c.key} className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: 'var(--text-1)' }}>{c.chapterName}</p>
                        <p className="text-xs" style={{ color: 'var(--text-3)' }}>{c.subject || 'Subject'} · {c.attempted} attempted</p>
                      </div>
                      <span className="text-sm font-semibold tabular-nums" style={{ color: c.accuracy < 50 ? 'var(--danger)' : 'var(--amber)' }}>{c.accuracy}%</span>
                    </div>
                  ))}
                </div>
              )}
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
                      <p className="text-xs" style={{ color: 'var(--text-3)' }}>{item.completedAt} · {item.correct} correct · {item.wrong} wrong</p>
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