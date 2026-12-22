'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// /auth used to be the guest personalisation form; it now points at the real
// sign-in page (onboarding lives at /onboarding after sign-in).
export default function AuthPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/login');
  }, [router]);

  return (
    <div
      className="min-h-dvh flex items-center justify-center px-6"
      style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-3)' }}
      role="status"
      aria-live="polite"
    >
      <p className="text-sm">Taking you to sign in…</p>
    </div>
  );
}
