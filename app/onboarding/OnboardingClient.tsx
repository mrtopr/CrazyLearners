'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  Check,
  CheckCircle2,
  Clock,
  Dna,
  GraduationCap,
  Layers,
  LogOut,
} from 'lucide-react';
import { Logo } from '@/app/components/Logo';
import { ThemeToggle } from '@/app/components/ThemeToggle';
import { useAuth } from '@/lib/auth-context';
import { useStudyStore, type ClassGrade, type StreamType } from '@/lib/study-store';
import { createClient } from '@/lib/supabase/client';

type Step = 1 | 2 | 3;

const STEPS: { id: Step; label: string }[] = [
  { id: 1, label: 'About you' },
  { id: 2, label: 'Exam goal' },
  { id: 3, label: 'Target' },
];

const GRADE_OPTIONS: { value: ClassGrade; label: string }[] = [
  { value: '9', label: 'Class 9' },
  { value: '10', label: 'Class 10' },
  { value: '11', label: 'Class 11' },
  { value: '12', label: 'Class 12' },
];

const STREAM_OPTIONS: {
  value: StreamType;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    value: 'JEE',
    label: 'JEE Main & Advanced',
    description: 'Physics, Chemistry & Mathematics',
    icon: Atom,
  },
  {
    value: 'NEET',
    label: 'NEET UG',
    description: 'Physics, Chemistry & Biology',
    icon: Dna,
  },
  {
    value: 'Both',
    label: 'JEE + NEET',
    description: 'All four PCMB subjects together',
    icon: Layers,
  },
  {
    value: 'Foundation',
    label: 'Class 9–10 Foundation',
    description: 'Science & Mathematics fundamentals',
    icon: GraduationCap,
  },
];

const GOAL_OPTIONS = [2, 4, 6, 8];

function withTimeout<T>(promise: PromiseLike<T>, ms: number): Promise<T | null> {
  return Promise.race([
    Promise.resolve(promise).catch(() => null),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ]);
}

export default function OnboardingClient() {
  const router = useRouter();
  const { user, profile: authProfile, signOut, refreshProfile } = useAuth();
  const { profile, updateProfile, mounted } = useStudyStore();

  const [hydrated, setHydrated] = useState(false);
  const [step, setStep] = useState<Step>(1);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saveScope, setSaveScope] = useState<'account' | 'device'>('device');

  const [name, setName] = useState('');
  const [classGrade, setClassGrade] = useState<ClassGrade | ''>('');
  const [stream, setStream] = useState<StreamType | ''>('');
  const [targetYear, setTargetYear] = useState('');
  const [dailyHoursGoal, setDailyHoursGoal] = useState(6);

  const headingRef = useRef<HTMLHeadingElement>(null);

  const baseYear = new Date().getFullYear();
  const yearOptions = useMemo(
    () => [1, 2, 3, 4].map((offset) => String(baseYear + offset)),
    [baseYear]
  );
  const suggestedYear = classGrade ? String(baseYear + (13 - Number(classGrade))) : '';

  // Prefill from the local desk or an existing account profile (for editing).
  useEffect(() => {
    if (!mounted || hydrated) return;

    const meta = user?.user_metadata ?? {};
    const metaStream =
      typeof meta.stream === 'string' && ['JEE', 'NEET', 'Both', 'Foundation'].includes(meta.stream)
        ? (meta.stream as StreamType)
        : '';
    const metaGrade =
      meta.class_grade != null && ['9', '10', '11', '12'].includes(String(meta.class_grade))
        ? (String(meta.class_grade) as ClassGrade)
        : '';
    const metaYear = meta.target_year != null ? String(meta.target_year) : '';
    const metaGoal =
      typeof meta.daily_hours_goal === 'number' && meta.daily_hours_goal >= 1 && meta.daily_hours_goal <= 24
        ? meta.daily_hours_goal
        : 6;

    const remoteStream =
      authProfile?.stream && ['JEE', 'NEET', 'Both', 'Foundation'].includes(authProfile.stream)
        ? (authProfile.stream as StreamType)
        : metaStream;
    const remoteGrade =
      authProfile?.class_grade != null && ['9', '10', '11', '12'].includes(String(authProfile.class_grade))
        ? (String(authProfile.class_grade) as ClassGrade)
        : metaGrade;
    const remoteYear =
      authProfile?.target_year != null ? String(authProfile.target_year) : metaYear;
    const metadataName =
      typeof meta.full_name === 'string' ? meta.full_name : '';

    const localName = profile.name && profile.name !== 'Student' ? profile.name : '';
    setName(localName || authProfile?.full_name || metadataName || '');

    const prior = profile.onboardingComplete;
    setClassGrade(prior ? profile.classGrade : remoteGrade || '');
    setStream(prior ? profile.stream : remoteStream || '');
    setTargetYear(prior ? profile.targetYear : remoteYear || '');
    setDailyHoursGoal(prior ? profile.dailyHoursGoal : metaGoal);
    setHydrated(true);
  }, [mounted, hydrated, profile, authProfile, user]);

  // Move keyboard/screen-reader focus to the new step heading.
  useEffect(() => {
    headingRef.current?.focus();
  }, [step, done]);

  const nameOk = name.trim().length > 0;
  const canContinue =
    step === 1
      ? nameOk && classGrade !== ''
      : step === 2
        ? stream !== ''
        : targetYear !== '' && dailyHoursGoal >= 1;

  const handleGradeChange = (grade: ClassGrade) => {
    setClassGrade(grade);
    // Class 12 → next year's exam, Class 11 → the year after, and so on.
    setTargetYear(String(baseYear + (13 - Number(grade))));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canContinue || submitting) return;

    if (step < 3) {
      setStep((step + 1) as Step);
      return;
    }
    if (!stream || !classGrade) return;

    setSubmitting(true);
    const finalName = name.trim();

    // Save locally first so onboarding completes even if the network is down.
    updateProfile({
      name: finalName,
      stream,
      classGrade,
      targetYear,
      dailyHoursGoal,
      onboardingComplete: true,
    });

    let savedToAccount = false;
    if (user) {
      try {
        const supabase = createClient();
        const metaResult = await withTimeout(
          supabase.auth.updateUser({
            data: {
              full_name: finalName,
              stream,
              class_grade: Number(classGrade),
              target_year: Number(targetYear),
              daily_hours_goal: dailyHoursGoal,
              onboarding_complete: true,
            },
          }),
          5000
        );
        if (metaResult && !metaResult.error) savedToAccount = true;

        // Best-effort sync to the public.users row (may be blocked by RLS if the
        // row does not exist yet; the auth metadata above still carries the data).
        const tableResult = await withTimeout(
          supabase.from('users').upsert(
            {
              id: user.id,
              full_name: finalName,
              stream,
              class_grade: Number(classGrade),
              target_year: Number(targetYear),
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'id' }
          ),
          5000
        );
        if (tableResult && !tableResult.error) savedToAccount = true;

        await withTimeout(refreshProfile(), 3000);
      } catch {
        // Local copy is already saved; account sync can be retried later.
      }
    }

    setSaveScope(savedToAccount ? 'account' : 'device');
    setSubmitting(false);
    setDone(true);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } finally {
      router.replace('/');
      router.refresh();
    }
  };

  const streamLabel = STREAM_OPTIONS.find((o) => o.value === stream)?.label ?? stream;

  return (
    <div
      className="min-h-dvh flex flex-col app-bg"
      style={{ color: 'var(--text-1)' }}
    >
      <header className="border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="mx-auto w-full max-w-5xl h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center min-w-0" aria-label="CrazyLearners home">
            <Logo size="sm" subtitle="" hideTextOnSmall />
          </Link>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {user ? (
              <button type="button" onClick={handleSignOut} className="btn btn-ghost text-xs px-2.5 sm:px-3" style={{ whiteSpace: 'nowrap' }}>
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            ) : (
              <>
                <Link href="/login?next=%2Fonboarding" className="btn btn-secondary text-xs px-3 py-1.5" style={{ whiteSpace: 'nowrap' }}>
                  Sign in
                </Link>
                <Link href="/dashboard" className="btn btn-ghost text-xs px-2.5 py-1.5" style={{ whiteSpace: 'nowrap' }}>
                  <span className="hidden sm:inline">Skip for now</span>
                  <span className="sm:hidden">Skip</span>
                </Link>
              </>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto w-full max-w-2xl px-4 sm:px-6 py-8 sm:py-12 pb-32">
          {!done && (
            <div className="mb-6 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold" style={{ color: 'var(--text-2)' }}>
                  Step {step} of 3 · {STEPS[step - 1].label}
                </p>
                <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                  {Math.round((step / 3) * 100)}% complete
                </p>
              </div>
              <div
                className="grid grid-cols-3 gap-1.5"
                role="progressbar"
                aria-valuemin={1}
                aria-valuemax={3}
                aria-valuenow={step}
                aria-label="Onboarding progress"
              >
                {STEPS.map((s) => (
                  <div
                    key={s.id}
                    className="h-1.5 rounded-full transition-colors"
                    style={{ backgroundColor: s.id <= step ? 'var(--brand)' : 'var(--border-1)' }}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="surface-card p-5 sm:p-8">
            {done ? (
              <div className="text-center space-y-6">
                <div
                  className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}
                >
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-2">
                  <h1
                    ref={headingRef}
                    tabIndex={-1}
                    className="font-display text-2xl sm:text-3xl tracking-tight outline-none"
                    style={{ color: 'var(--text-1)' }}
                  >
                    You&apos;re all set, {name.trim()}.
                  </h1>
                  <p className="text-sm" style={{ color: 'var(--text-3)' }}>
                    Here is what your study desk is tuned to. You can change any of this later from
                    Profile.
                  </p>
                </div>

                <dl
                  className="rounded-xl border text-left overflow-hidden"
                  style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-inset)' }}
                >
                  {[
                    ['Name', name.trim()],
                    ['Exam track', streamLabel],
                    ['Class', `Class ${classGrade}`],
                    ['Target year', targetYear],
                    ['Daily goal', `${dailyHoursGoal} hours / day`],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between gap-4 px-4 py-3 border-t first:border-t-0"
                      style={{ borderColor: 'var(--border-1)' }}
                    >
                      <dt className="text-xs font-medium" style={{ color: 'var(--text-3)' }}>
                        {label}
                      </dt>
                      <dd className="text-sm font-semibold text-right" style={{ color: 'var(--text-1)' }}>
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                  {saveScope === 'account'
                    ? 'Saved to your account and this device.'
                    : 'Saved on this device.'}
                </p>

                <div className="space-y-2">
                  <Link href="/dashboard" className="btn btn-primary w-full py-2.5 text-sm">
                    Open study desk
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setDone(false);
                      setStep(1);
                    }}
                    className="btn btn-ghost w-full text-xs"
                  >
                    Edit answers
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-7">
                {step === 1 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h1
                        ref={headingRef}
                        tabIndex={-1}
                        className="font-display text-2xl sm:text-3xl tracking-tight outline-none"
                        style={{ color: 'var(--text-1)' }}
                      >
                        Let&apos;s set up your desk
                      </h1>
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
                        A few quick choices so CrazyLearners shows the right exam, class and targets.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="onboarding-name"
                        className="text-sm font-semibold block"
                        style={{ color: 'var(--text-2)' }}
                      >
                        What should we call you?
                      </label>
                      <input
                        id="onboarding-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Aarav"
                        autoComplete="given-name"
                        maxLength={40}
                        className="input-base text-base py-3"
                        aria-required="true"
                      />
                    </div>

                    <fieldset className="space-y-2.5">
                      <legend className="text-sm font-semibold mb-2.5" style={{ color: 'var(--text-2)' }}>
                        Which class are you in?
                      </legend>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {GRADE_OPTIONS.map((opt) => {
                          const selected = classGrade === opt.value;
                          return (
                            <label key={opt.value} className="group relative block cursor-pointer">
                              <input
                                type="radio"
                                name="classGrade"
                                value={opt.value}
                                checked={selected}
                                onChange={() => handleGradeChange(opt.value)}
                                className="peer sr-only"
                              />
                              <span
                                className="flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-sm font-semibold transition-colors group-hover:border-[var(--brand)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--brand)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--surface-bg)]"
                                style={{
                                  borderColor: selected ? 'var(--brand)' : 'var(--border-1)',
                                  backgroundColor: selected ? 'var(--brand-soft)' : 'var(--surface-card)',
                                  color: selected ? 'var(--brand)' : 'var(--text-1)',
                                }}
                              >
                                {opt.label}
                                <span
                                  className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0"
                                  style={{
                                    borderColor: selected ? 'var(--brand)' : 'var(--border-2)',
                                    backgroundColor: selected ? 'var(--brand)' : 'transparent',
                                    color: 'var(--brand-contrast)',
                                  }}
                                  aria-hidden="true"
                                >
                                  {selected && <Check className="w-3 h-3" />}
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h1
                        ref={headingRef}
                        tabIndex={-1}
                        className="font-display text-2xl sm:text-3xl tracking-tight outline-none"
                        style={{ color: 'var(--text-1)' }}
                      >
                        What are you working towards?
                      </h1>
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
                        Pick your primary exam track. You can switch it anytime from the exam selector
                        on your desk.
                      </p>
                    </div>

                    <fieldset>
                      <legend className="sr-only">Exam track</legend>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {STREAM_OPTIONS.map((opt) => {
                          const Icon = opt.icon;
                          const selected = stream === opt.value;
                          return (
                            <label key={opt.value} className="group relative block cursor-pointer">
                              <input
                                type="radio"
                                name="stream"
                                value={opt.value}
                                checked={selected}
                                onChange={() => setStream(opt.value)}
                                className="peer sr-only"
                              />
                              <span
                                className="flex items-start gap-3 rounded-xl border p-4 transition-colors group-hover:border-[var(--brand)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--brand)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--surface-bg)]"
                                style={{
                                  borderColor: selected ? 'var(--brand)' : 'var(--border-1)',
                                  backgroundColor: selected ? 'var(--brand-soft)' : 'var(--surface-card)',
                                }}
                              >
                                <span
                                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                                  style={{
                                    backgroundColor: selected ? 'var(--brand)' : 'var(--surface-inset)',
                                    color: selected ? 'var(--brand-contrast)' : 'var(--text-2)',
                                  }}
                                >
                                  <Icon className="w-[18px] h-[18px]" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span
                                    className="block text-sm font-semibold"
                                    style={{ color: selected ? 'var(--brand)' : 'var(--text-1)' }}
                                  >
                                    {opt.label}
                                  </span>
                                  <span
                                    className="block text-xs mt-0.5 leading-relaxed"
                                    style={{ color: 'var(--text-3)' }}
                                  >
                                    {opt.description}
                                  </span>
                                </span>
                                <span
                                  className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5"
                                  style={{
                                    borderColor: selected ? 'var(--brand)' : 'var(--border-2)',
                                    backgroundColor: selected ? 'var(--brand)' : 'transparent',
                                    color: 'var(--brand-contrast)',
                                  }}
                                  aria-hidden="true"
                                >
                                  {selected && <Check className="w-3 h-3" />}
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h1
                        ref={headingRef}
                        tabIndex={-1}
                        className="font-display text-2xl sm:text-3xl tracking-tight outline-none"
                        style={{ color: 'var(--text-1)' }}
                      >
                        Set your target
                      </h1>
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
                        This sets your exam countdown and the daily cap your planner uses. Choose
                        what&apos;s realistic — you can adjust it later.
                      </p>
                    </div>

                    <fieldset className="space-y-2.5">
                      <legend className="text-sm font-semibold mb-2.5" style={{ color: 'var(--text-2)' }}>
                        Target exam year
                      </legend>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {yearOptions.map((year) => {
                          const selected = targetYear === year;
                          const suggested = year === suggestedYear;
                          return (
                            <label key={year} className="group relative block cursor-pointer">
                              <input
                                type="radio"
                                name="targetYear"
                                value={year}
                                checked={selected}
                                onChange={() => setTargetYear(year)}
                                className="peer sr-only"
                              />
                              <span
                                className="flex flex-col items-center gap-0.5 rounded-xl border px-3 py-3 transition-colors group-hover:border-[var(--brand)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--brand)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--surface-bg)]"
                                style={{
                                  borderColor: selected ? 'var(--brand)' : 'var(--border-1)',
                                  backgroundColor: selected ? 'var(--brand-soft)' : 'var(--surface-card)',
                                }}
                              >
                                <span
                                  className="font-mono-tabular text-base font-bold"
                                  style={{ color: selected ? 'var(--brand)' : 'var(--text-1)' }}
                                >
                                  {year}
                                </span>
                                <span
                                  className="text-[11px] font-medium"
                                  style={{ color: suggested ? 'var(--brand)' : 'var(--text-4)' }}
                                >
                                  {suggested ? 'Suggested' : 'Target'}
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    <fieldset className="space-y-2.5">
                      <legend className="text-sm font-semibold mb-2.5" style={{ color: 'var(--text-2)' }}>
                        Daily study goal
                      </legend>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {GOAL_OPTIONS.map((hours) => {
                          const selected = dailyHoursGoal === hours;
                          return (
                            <label key={hours} className="group relative block cursor-pointer">
                              <input
                                type="radio"
                                name="dailyHoursGoal"
                                value={hours}
                                checked={selected}
                                onChange={() => setDailyHoursGoal(hours)}
                                className="peer sr-only"
                              />
                              <span
                                className="flex items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-sm font-semibold transition-colors group-hover:border-[var(--brand)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--brand)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--surface-bg)]"
                                style={{
                                  borderColor: selected ? 'var(--brand)' : 'var(--border-1)',
                                  backgroundColor: selected ? 'var(--brand-soft)' : 'var(--surface-card)',
                                  color: selected ? 'var(--brand)' : 'var(--text-1)',
                                }}
                              >
                                <Clock className="w-3.5 h-3.5" />
                                {hours} hrs / day
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                        Your planner will queue tasks up to this many hours per day.
                      </p>
                    </fieldset>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-1">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => setStep((step - 1) as Step)}
                      className="btn btn-secondary text-sm"
                      disabled={submitting}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </button>
                  ) : (
                    <span className="hidden sm:inline text-xs" style={{ color: 'var(--text-3)' }}>
                      Takes less than a minute.
                    </span>
                  )}
                  <button
                    type="submit"
                    className={`btn btn-primary text-sm px-6 py-2.5 ${step === 1 ? 'w-full sm:w-auto sm:ml-auto' : ''}`}
                    disabled={!canContinue || submitting}
                  >
                    {submitting ? 'Saving…' : step < 3 ? 'Continue' : 'Finish setup'}
                    {!submitting && <ArrowRight className="w-4 h-4" />}
                  </button>
                </div>
              </form>
            )}
          </div>

          {!done && (
            <p className="mt-4 text-center text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
              {user
                ? 'Your choices are saved to your account and this device.'
                : 'No account needed — your choices are saved on this device.'}
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
