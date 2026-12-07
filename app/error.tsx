'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RefreshCcw, Home, AlertCircle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      className="min-h-dvh flex items-center justify-center p-6 text-center"
      style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}
    >
      <div className="max-w-md surface-card p-8 space-y-6">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto"
          style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
        >
          <AlertCircle className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-3xl" style={{ color: 'var(--text-1)' }}>
            Something interrupted this page
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
            We hit an unexpected runtime error. Retry loading this screen or return to your Study Desk.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button type="button" onClick={() => reset()} className="btn btn-primary text-xs px-5 py-2.5">
            <RefreshCcw className="w-4 h-4" />
            Try Again
          </button>
          <Link href="/dashboard" className="btn btn-secondary text-xs px-5 py-2.5">
            <Home className="w-4 h-4" />
            Study Desk
          </Link>
        </div>

        <p className="text-[11px] font-mono-tabular pt-4 border-t" style={{ borderColor: 'var(--border-1)', color: 'var(--text-4)' }}>
          Ref: {error.digest || 'CLIENT_RECOVERY'}
        </p>
      </div>
    </div>
  );
}
