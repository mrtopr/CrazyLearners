'use client';

import { useEffect, useState } from 'react';
import { Logo } from './Logo';

const MESSAGES = [
  'Opening your study desk…',
  'Loading notes, PYQs & CBT…',
  'Syncing your saved progress…',
];

const SESSION_KEY = 'cl-splash-shown';
const MIN_DISPLAY_MS = 800;
const MAX_DISPLAY_MS = 2200;

/**
 * Branded full-screen splash shown on first load of a tab session.
 * Fades out once the page is ready (minimum display time so it never
 * flashes), and never re-appears within the same session — route
 * transitions are covered by NavigationLoader instead.
 */
export function FullScreenLoader() {
  const [visible, setVisible] = useState(true);
  const [gone, setGone] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const finish = () => {
      if (cancelled) return;
      setVisible(false);
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // storage unavailable — splash simply shows again next load
      }
      window.setTimeout(() => {
        if (!cancelled) setGone(true);
      }, 450);
    };

    let alreadyShown = false;
    try {
      alreadyShown = window.sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      alreadyShown = false;
    }

    if (alreadyShown) {
      finish();
      return () => {
        cancelled = true;
      };
    }

    const startedAt = Date.now();
    const messageTimer = window.setInterval(() => {
      setMessageIndex((i) => (i + 1) % MESSAGES.length);
    }, 1100);

    const tryFinish = () => {
      const elapsed = Date.now() - startedAt;
      const wait = Math.max(0, MIN_DISPLAY_MS - elapsed);
      window.setTimeout(finish, wait);
    };

    if (document.readyState === 'complete') {
      tryFinish();
    } else {
      window.addEventListener('load', tryFinish, { once: true });
    }
    const safetyTimer = window.setTimeout(finish, MAX_DISPLAY_MS);

    return () => {
      cancelled = true;
      window.clearInterval(messageTimer);
      window.clearTimeout(safetyTimer);
    };
  }, []);

  if (gone) return null;

  const dismissNow = () => {
    setVisible(false);
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore
    }
    window.setTimeout(() => setGone(true), 450);
  };

  return (
    <div
      aria-hidden={!visible}
      onClick={dismissNow}
      title="Click to enter"
      className="cl-loader-autohide fixed inset-0 z-[100] flex flex-col items-center justify-center gap-7 transition-opacity duration-500 cursor-pointer"
      style={{
        backgroundColor: 'var(--surface-bg)',
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
      }}
    >
      <div className="animate-pulse">
        <Logo size="lg" subtitle="JEE · NEET · Class 9–12" />
      </div>

      <div
        className="h-1.5 w-52 overflow-hidden rounded-full"
        style={{ backgroundColor: 'var(--surface-inset)' }}
        role="progressbar"
        aria-label="Loading CrazyLearners"
      >
        <div className="cl-loader-bar h-full w-1/3 rounded-full" style={{ backgroundColor: 'var(--brand)' }} />
      </div>

      <p className="text-xs font-semibold tracking-wide" style={{ color: 'var(--text-3)' }}>
        {MESSAGES[messageIndex]}
      </p>
    </div>
  );
}
