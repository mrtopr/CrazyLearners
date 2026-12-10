'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

/**
 * Global back button for the site header (and reusable pill variant).
 *
 * "Back" means back *within CrazyLearners*: we only call router.back()
 * when this tab has genuinely navigated between in-app routes (tracked
 * in sessionStorage as the pathname changes). On a direct landing —
 * from Google, a shared link, or a fresh tab — there is no in-app
 * previous page, so we fall back to the parent route instead of
 * bouncing the student off the site: /notes/class-12/physics/x →
 * /notes/class-12/physics, /premium → /.
 * Hidden on the home page, where there is nowhere to go back to.
 */
const LAST_PATH_KEY = 'cl-last-path';
const INAPP_NAV_KEY = 'cl-inapp-nav';

function markInAppNav(pathname: string) {
  try {
    const prev = window.sessionStorage.getItem(LAST_PATH_KEY);
    if (prev && prev !== pathname) {
      window.sessionStorage.setItem(INAPP_NAV_KEY, '1');
    }
    window.sessionStorage.setItem(LAST_PATH_KEY, pathname);
  } catch {
    // storage unavailable — back falls back to the parent route
  }
}

function canGoBackInApp(): boolean {
  try {
    return window.sessionStorage.getItem(INAPP_NAV_KEY) === '1';
  } catch {
    return false;
  }
}

export function BackButton() {
  const router = useRouter();
  const pathname = usePathname() || '/';

  useEffect(() => {
    markInAppNav(pathname);
  }, [pathname]);

  if (pathname === '/') return null;

  const parentPath = () => {
    const parts = pathname.split('/').filter(Boolean);
    parts.pop();
    return parts.length > 0 ? `/${parts.join('/')}` : '/';
  };

  const goBack = () => {
    if (canGoBackInApp()) {
      router.back();
    } else {
      router.push(parentPath());
    }
  };

  return (
    <button
      type="button"
      onClick={goBack}
      aria-label="Go back"
      title="Go back"
      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition hover:-translate-x-0.5 active:scale-95"
      style={{
        borderColor: 'var(--border-2)',
        backgroundColor: 'var(--surface-card)',
        color: 'var(--text-1)',
      }}
    >
      <ArrowLeft className="h-4 w-4" />
    </button>
  );
}

/** Labelled pill variant for in-page use (heroes, empty states). */
export function BackPill({ fallback = '/' }: { fallback?: string }) {
  const router = useRouter();
  const goBack = () => {
    if (canGoBackInApp()) {
      router.back();
    } else {
      router.push(fallback);
    }
  };
  return (
    <button
      type="button"
      onClick={goBack}
      className="btn btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
    >
      <ArrowLeft className="h-3.5 w-3.5" /> Go back
    </button>
  );
}
