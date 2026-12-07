'use client';

import { useEffect, useState, Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Spinner } from './Loaders';

function NavigationLoaderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigating, setNavigating] = useState(false);
  const [showPill, setShowPill] = useState(false);

  const routeKey = `${pathname}?${searchParams?.toString() || ''}`;

  // Clear loader as soon as Next.js finishes navigating to the target route
  useEffect(() => {
    setNavigating(false);
    setShowPill(false);
  }, [routeKey]);

  // Delay pill slightly (90ms) so fast <50ms transitions only flash the hairline top bar without UI noise
  useEffect(() => {
    if (!navigating) {
      setShowPill(false);
      return;
    }
    const pillTimer = setTimeout(() => setShowPill(true), 90);
    const safetyTimer = setTimeout(() => {
      setNavigating(false);
      setShowPill(false);
    }, 6000);
    return () => {
      clearTimeout(pillTimer);
      clearTimeout(safetyTimer);
    };
  }, [navigating]);

  // Detect internal link clicks immediately for instant visual feedback
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        const currentFull = window.location.pathname + window.location.search;
        const nextFull = nextUrl.pathname + nextUrl.search;
        if (nextFull === currentFull) return;

        setNavigating(true);
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  if (!navigating) return null;

  return (
    <>
      <div
        className="fixed top-0 left-0 right-0 h-[3px] z-[100] overflow-hidden pointer-events-none"
        style={{ backgroundColor: 'var(--brand-soft)' }}
        role="progressbar"
        aria-label="Navigating"
      >
        <div
          className="h-full w-1/3 rounded-full nav-progress-sweep"
          style={{ backgroundColor: 'var(--brand)' }}
        />
      </div>

      {showPill && (
        <div
          className="fixed bottom-20 lg:bottom-5 right-4 z-[95] surface-card px-3.5 py-2 flex items-center gap-2 pointer-events-none"
          style={{ boxShadow: 'var(--shadow-pop)', borderColor: 'var(--brand)' }}
        >
          <Spinner size="xs" label="Loading page…" />
        </div>
      )}
    </>
  );
}

export function NavigationLoader() {
  return (
    <Suspense fallback={null}>
      <NavigationLoaderInner />
    </Suspense>
  );
}
