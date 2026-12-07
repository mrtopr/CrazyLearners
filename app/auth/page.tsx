'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { useStudyStore, StreamType, ClassGrade } from '@/lib/study-store';

export default function AuthPage() {
  const { profile, updateProfile } = useStudyStore();
  const [name, setName] = useState(profile.name === 'Scholar' ? '' : profile.name);
  const [stream, setStream] = useState<StreamType>(profile.stream);
  const [classGrade, setClassGrade] = useState<ClassGrade>(profile.classGrade);
  const [saved, setSaved] = useState(false);

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || 'Scholar',
      stream,
      classGrade,
    });
    setSaved(true);
  };

  return (
    <div className="min-h-dvh flex flex-col" style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}>
      <SiteHeader showBulletin={false} />
      <main className="flex-1 page-container py-12 md:py-20 flex items-center justify-center">
        <div className="w-full max-w-lg surface-card p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <span className="badge badge-sage">
              <ShieldCheck className="w-3.5 h-3.5" />
              Zero-Friction Guest Desk
            </span>
            <h1 className="font-display text-3xl tracking-tight" style={{ color: 'var(--text-1)' }}>
              Personalize your CrazyLearners workspace
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-3)' }}>
              No password or OTP required. Pick your exam stream and class to tailor your Study Desk, CBT tests, and NCERT library immediately.
            </p>
          </div>

          <form onSubmit={handleContinue} className="space-y-4">
            <div>
              <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--text-2)' }}>
                Your First Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav"
                className="input-base"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--text-2)' }}>
                  Exam Track
                </label>
                <select
                  value={stream}
                  onChange={(e) => setStream(e.target.value as StreamType)}
                  className="input-base"
                >
                  <option value="JEE">JEE Main &amp; Adv</option>
                  <option value="NEET">NEET UG</option>
                  <option value="Both">Both (PCMB)</option>
                  <option value="Foundation">Class 9–10 Foundation</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--text-2)' }}>
                  Class Grade
                </label>
                <select
                  value={classGrade}
                  onChange={(e) => setClassGrade(e.target.value as ClassGrade)}
                  className="input-base"
                >
                  <option value="9">Class 9</option>
                  <option value="10">Class 10</option>
                  <option value="11">Class 11</option>
                  <option value="12">Class 12</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full py-2.5 text-sm">
              {saved ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Preferences Saved
                </>
              ) : (
                'Save Study Track'
              )}
            </button>
          </form>

          <div className="pt-4 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--border-1)' }}>
            <span style={{ color: 'var(--text-3)' }}>Ready to start studying?</span>
            <Link href="/dashboard" className="inline-flex items-center gap-1 font-bold hover:underline" style={{ color: 'var(--brand)' }}>
              Enter Study Desk <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
