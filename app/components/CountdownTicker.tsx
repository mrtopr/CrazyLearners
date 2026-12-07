'use client';

import { useState, useEffect } from 'react';
import { CalendarClock } from 'lucide-react';

interface ExamWindow {
  name: string;
  targetLabel: string;
  date: Date;
  accentVar: string;
}

const EXAMS: ExamWindow[] = [
  {
    name: 'JEE Main · Session 1',
    targetLabel: 'Jan 2027',
    date: new Date('2027-01-22T09:00:00+05:30'),
    accentVar: 'var(--brand)',
  },
  {
    name: 'NEET UG',
    targetLabel: 'May 2027',
    date: new Date('2027-05-02T14:00:00+05:30'),
    accentVar: 'var(--sage)',
  },
  {
    name: 'JEE Advanced',
    targetLabel: 'May 2027',
    date: new Date('2027-05-23T09:00:00+05:30'),
    accentVar: 'var(--accent)',
  },
];

function computeRemaining(target: Date) {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return 'Window Open';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
}

export function CountdownTicker() {
  const [remaining, setRemaining] = useState<Record<string, string>>({});

  useEffect(() => {
    const tick = () => {
      const next: Record<string, string> = {};
      for (const exam of EXAMS) {
        next[exam.name] = computeRemaining(exam.date);
      }
      setRemaining(next);
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {EXAMS.map((exam) => (
        <div
          key={exam.name}
          className="surface-card px-4 py-3 flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: exam.accentVar }}
              />
              <span className="text-xs font-semibold truncate" style={{ color: 'var(--text-2)' }}>
                {exam.name}
              </span>
            </div>
            <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-3)' }}>
              Projected {exam.targetLabel}
            </div>
          </div>

          <div className="text-right shrink-0">
            <div
              className="font-mono-tabular text-sm font-bold"
              style={{ color: 'var(--text-1)' }}
            >
              {remaining[exam.name] || '--d --h --m'}
            </div>
            <div className="inline-flex items-center gap-1 text-[10px]" style={{ color: 'var(--text-4)' }}>
              <CalendarClock className="w-3 h-3" />
              Remaining
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
