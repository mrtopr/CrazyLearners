'use client';

import { useState } from 'react';
import Link from 'next/link';
import { User, MonitorCheck, Bookmark, CheckCircle2, Settings } from 'lucide-react';
import { useStudyStore, StreamType, ClassGrade } from '@/lib/study-store';
import { SYLLABUS_CHAPTERS } from '@/lib/catalog';

export default function ProfilePage() {
  const { profile, updateProfile, cbtHistory, bookmarks, completedChapters } = useStudyStore();
  const [savedNotice, setSavedNotice] = useState(false);
  const currentYear = new Date().getFullYear();
  const targetYears = Array.from(
    new Set([
      ...Array.from({ length: 4 }, (_, i) => String(currentYear + 1 + i)),
      profile.targetYear,
    ])
  ).sort();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="page-container pt-5 pb-8 md:py-10 space-y-5 md:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 md:pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-1.5">
          <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--text-1)' }}>
            Student Profile
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>
            Customize your active exam track, class grade, and review your mock test history.
          </p>
        </div>
        <Link href="/settings" className="btn btn-secondary text-xs">
          <Settings className="w-3.5 h-3.5" />
          App Preferences
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 surface-card p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}
            >
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>{profile.name}</h2>
              <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                {profile.stream} · Class {profile.classGrade} · Target {profile.targetYear}
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--text-2)' }}>Display Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => updateProfile({ name: e.target.value })}
                className="input-base"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--text-2)' }}>Stream</label>
                <select
                  value={profile.stream}
                  onChange={(e) => updateProfile({ stream: e.target.value as StreamType })}
                  className="input-base"
                >
                  <option value="JEE">JEE</option>
                  <option value="NEET">NEET</option>
                  <option value="Both">Both (PCMB)</option>
                  <option value="Foundation">Foundation</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--text-2)' }}>Class</label>
                <select
                  value={profile.classGrade}
                  onChange={(e) => updateProfile({ classGrade: e.target.value as ClassGrade })}
                  className="input-base"
                >
                  <option value="9">Class 9</option>
                  <option value="10">Class 10</option>
                  <option value="11">Class 11</option>
                  <option value="12">Class 12</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--text-2)' }}>Target Exam Year</label>
                <select
                  value={profile.targetYear}
                  onChange={(e) => updateProfile({ targetYear: e.target.value })}
                  className="input-base font-mono-tabular"
                >
                  {targetYears.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--text-2)' }}>Daily Hours Goal</label>
                <input
                  type="number"
                  min={2}
                  max={14}
                  value={profile.dailyHoursGoal}
                  onChange={(e) => updateProfile({ dailyHoursGoal: Number(e.target.value) || 6 })}
                  className="input-base font-mono-tabular"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full text-xs py-2.5">
              {savedNotice ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Saved Locally
                </>
              ) : (
                'Save Study Profile'
              )}
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="surface-card p-5 space-y-1">
              <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-3)' }}>
                <Bookmark className="w-3.5 h-3.5" /> Saved Resources
              </span>
              <p className="font-mono-tabular text-2xl font-bold" style={{ color: 'var(--text-1)' }}>
                {bookmarks.length}
              </p>
            </div>
            <div className="surface-card p-5 space-y-1">
              <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-3)' }}>
                <MonitorCheck className="w-3.5 h-3.5" /> Chapters Completed
              </span>
              <p className="font-mono-tabular text-2xl font-bold" style={{ color: 'var(--brand)' }}>
                {completedChapters.length} / {SYLLABUS_CHAPTERS.length}
              </p>
            </div>
          </div>

          <div className="surface-card overflow-hidden">
            <div className="px-5 py-3.5 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-inset)' }}>
              <h2 className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>Recent CBT Mock History</h2>
              <Link href="/cbt" className="text-xs font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
                Start New Test →
              </Link>
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--border-1)' }}>
              {cbtHistory.map((item) => (
                <div key={item.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-1)' }}>{item.paperTitle}</p>
                    <p className="text-xs font-mono-tabular" style={{ color: 'var(--text-3)' }}>
                      {item.completedAt} · {item.correct}✓ {item.wrong}✕ · {item.avgSecondsPerQ}s/Q
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono-tabular text-sm font-bold block" style={{ color: 'var(--brand)' }}>
                      {item.score}/{item.maxScore}
                    </span>
                    <span className="text-[11px] font-mono-tabular" style={{ color: 'var(--sage)' }}>
                      {item.accuracy}% acc
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
