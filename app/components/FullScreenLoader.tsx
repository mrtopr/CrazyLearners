'use client';

import { useEffect, useState } from 'react';
import { Logo } from './Logo';
import { HourglassLoader } from './HourglassLoader';

const MESSAGES = [
  'Opening your study desk…',
  'Loading notes, PYQs & CBT…',
  'Syncing your saved progress…',
];

const SESSION_KEY = 'cl-splash-shown';
const MIN_DISPLAY_MS = 120;
const FADE_MS = 280;

/**
 * Branded full-screen splash shown on first load of a tab session.
 * Fades out as soon as React hydrates (short minimum display so it never
 * flashes), and never re-appears within the same session — route
 * transitions are covered by NavigationLoader instead.
 */
export function FullScreenLoader() {
  const [visible, setVisible] = useState(true);
  const [gone, setGone] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const finish = (immediate = false) => {
      if (cancelled) return;
      setVisible(false);
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // storage unavailable — splash simply shows again next load
      }
      if (immediate) {
        setGone(true);
        return;
      }
      window.setTimeout(() => {
        if (!cancelled) setGone(true);
      }, FADE_MS);
    };

    let alreadyShown = false;
    try {
      alreadyShown = window.sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      alreadyShown = false;
    }

    if (alreadyShown) {
      finish(true);
      return () => {
        cancelled = true;
      };
    }

    const messageTimer = window.setInterval(() => {
      setMessageIndex((i) => (i + 1) % MESSAGES.length);
    }, 900);
    const dismissTimer = window.setTimeout(() => finish(), MIN_DISPLAY_MS);

    return () => {
      cancelled = true;
      window.clearInterval(messageTimer);
      window.clearTimeout(dismissTimer);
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
    window.setTimeout(() => setGone(true), FADE_MS);
  };

  return (
    <div
      aria-hidden={!visible}
      onClick={dismissNow}
      title="Click to enter"
      className="cl-loader-autohide fixed inset-0 z-[100] flex flex-col items-center justify-center gap-1 transition-opacity duration-300 cursor-pointer"
      style={{
        backgroundColor: 'var(--surface-bg)',
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
      }}
    >
      <Logo size="md" subtitle="JEE · NEET · Class 9–12" />

      <HourglassLoader />

      <p
        role="status"
        aria-live="polite"
        className="text-xs font-semibold tracking-wide"
        style={{ color: 'var(--text-3)' }}
      >
        {MESSAGES[messageIndex]}
      </p>
    </div>
  );
}
