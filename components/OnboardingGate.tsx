'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, type AuthProfile } from '@/lib/auth-context';
import { useStudyStore, type ClassGrade, type StreamType } from '@/lib/study-store';

const VALID_STREAMS: StreamType[] = ['JEE', 'NEET', 'Both', 'Foundation'];
const VALID_GRADES: ClassGrade[] = ['9', '10', '11', '12'];

/**
 * First-login onboarding gate.
 *
 * Guests are never blocked — the study desk stays usable without an account.
 * Signed-in students whose account has no study profile yet (no stream, class
 * or target year) are sent to /onboarding once. When the account profile is
 * already complete, it is copied into local storage so the desk stays in sync.
 */
export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, profile: authProfile, initialized } = useAuth();
  const { profile, updateProfile, mounted } = useStudyStore();

  const meta: Partial<AuthProfile> = authProfile ?? {};
  const metaStream = typeof meta.stream === 'string' ? meta.stream : undefined;
  const metaGrade = meta.class_grade != null ? String(meta.class_grade) : undefined;
  const metaYear = meta.target_year != null ? String(meta.target_year) : undefined;
  const metaGoal = typeof meta.daily_hours_goal === 'number' ? meta.daily_hours_goal : undefined;
  const metaName = typeof meta.full_name === 'string' ? meta.full_name.trim() : '';

  const remoteStream = (authProfile?.stream ?? metaStream) as StreamType | undefined;
  const remoteGrade =
    authProfile?.class_grade != null
      ? (String(authProfile.class_grade) as ClassGrade)
      : (metaGrade as ClassGrade | undefined);
  const remoteYear =
    authProfile?.target_year != null ? String(authProfile.target_year) : metaYear;
  const remoteName = authProfile?.full_name?.trim() || metaName;

  const remoteComplete = Boolean(
    remoteStream &&
      VALID_STREAMS.includes(remoteStream) &&
      remoteGrade &&
      VALID_GRADES.includes(remoteGrade) &&
      remoteYear
  );

  useEffect(() => {
    if (!mounted || !initialized) return;
    if (!user) return;
    if (profile.onboardingComplete) return;

    if (remoteComplete && remoteStream && remoteGrade && remoteYear) {
      updateProfile({
        name: remoteName || profile.name,
        stream: remoteStream,
        classGrade: remoteGrade,
        targetYear: remoteYear,
        dailyHoursGoal: metaGoal && metaGoal >= 1 && metaGoal <= 24 ? metaGoal : profile.dailyHoursGoal,
        onboardingComplete: true,
      });
      return;
    }

    router.replace('/onboarding');
  }, [
    mounted,
    initialized,
    user,
    profile.onboardingComplete,
    profile.name,
    profile.dailyHoursGoal,
    remoteComplete,
    remoteStream,
    remoteGrade,
    remoteYear,
    remoteName,
    metaGoal,
    updateProfile,
    router,
  ]);

  // While a signed-in student's onboarding state is being resolved (redirect
  // to /onboarding or hydrate from the account profile), avoid flashing the
  // default desk with placeholder values.
  const resolving = mounted && initialized && Boolean(user) && !profile.onboardingComplete;

  if (resolving) {
    return (
      <div
        className="min-h-dvh flex items-center justify-center px-6"
        style={{ backgroundColor: 'var(--surface-bg)' }}
        role="status"
        aria-live="polite"
      >
        <span className="text-sm" style={{ color: 'var(--text-3)' }}>
          Setting up your study desk…
        </span>
      </div>
    );
  }

  return <>{children}</>;
}
