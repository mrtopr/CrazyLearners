'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// The old guest-personalisation form now lives in the guided onboarding flow.
export default function AuthPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/onboarding');
  }, [router]);

  return (
    <div
      className="min-h-dvh flex items-center justify-center px-6"
      style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-3)' }}
      role="status"
      aria-live="polite"
    >
      <p className="text-sm">Taking you to study desk setup…</p>
    </div>
  );
}
