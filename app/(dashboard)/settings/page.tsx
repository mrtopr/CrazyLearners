'use client';

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon, Monitor, Download, RotateCcw, ShieldCheck } from 'lucide-react';
import { useStudyStore } from '@/lib/study-store';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const store = useStudyStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleExport = () => {
    const payload = {
      profile: store.profile,
      bookmarks: store.bookmarks,
      tasks: store.tasks,
      completedChapters: store.completedChapters,
      attemptedPapers: store.attemptedPapers,
      cbtHistory: store.cbtHistory,
      doubts: store.doubts,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crazylearners-study-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-container pt-5 pb-8 md:py-10 max-w-3xl space-y-8">
      <div className="pb-5 md:pb-6 border-b space-y-1.5" style={{ borderColor: 'var(--border-1)' }}>
        <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--text-1)' }}>
          Workspace Settings
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-3)' }}>
          Manage your study desk lighting, export a local backup, or reset stored progress.
        </p>
      </div>

      {/* Theme Selector */}
      <section className="surface-card p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>Appearance &amp; Lighting</h2>
          <p className="text-xs mt-1" style={{ color: 'var(--text-3)' }}>
            Choose clean Crisp Slate for daylight reading or deep Midnight Cobalt for zero-glare night study.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: 'light', label: 'Slate Light', icon: Sun },
            { id: 'dark', label: 'Midnight Cobalt', icon: Moon },
            { id: 'system', label: 'Match System', icon: Monitor },
          ].map(({ id, label, icon: Icon }) => {
            const active = mounted && theme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTheme(id)}
                className="p-4 rounded-xl border flex items-center gap-3 text-sm font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--brand-soft)' : 'var(--surface-inset)',
                  borderColor: active ? 'var(--brand)' : 'var(--border-1)',
                  color: active ? 'var(--brand)' : 'var(--text-1)',
                }}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Local Study Data */}
      <section className="surface-card p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>Local Study Data &amp; Backup</h2>
            <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-3)' }}>
              Your bookmarks, daily targets, syllabus checkboxes, and CBT scores are stored locally in your browser without requiring login.
            </p>
          </div>
          <ShieldCheck className="w-5 h-5 shrink-0" style={{ color: 'var(--sage)' }} />
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button type="button" onClick={handleExport} className="btn btn-secondary text-xs">
            <Download className="w-3.5 h-3.5" />
            Export Study Backup (.json)
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn btn-ghost text-xs"
              style={{ color: 'var(--danger)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Local Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  store.resetAllData();
                  setConfirmReset(false);
                }}
                className="btn text-xs"
                style={{ backgroundColor: 'var(--danger)', color: '#FFFFFF' }}
              >
                Confirm Reset
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className="btn btn-secondary text-xs">
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
