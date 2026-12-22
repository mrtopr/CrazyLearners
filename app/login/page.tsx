import { Suspense } from 'react';
import type { Metadata } from 'next';
import LoginClient from './LoginClient';

export const metadata: Metadata = {
  title: 'Sign in',
  description:
    'Sign in or create a free CrazyLearners account to keep your study setup and progress synced across devices.',
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-dvh"
          style={{ backgroundColor: 'var(--surface-bg)' }}
          aria-hidden="true"
        />
      }
    >
      <LoginClient />
    </Suspense>
  );
}
