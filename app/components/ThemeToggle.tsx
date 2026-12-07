'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';

/**
 * ThemeToggle — Warm Editorial Study Desk day/night switch.
 * Uses resolvedTheme and disables CSS transitions for one rAF cycle to avoid flash.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = resolvedTheme === 'dark';

  const toggle = () => {
    const root = document.documentElement;
    root.classList.add('no-transitions');
    setTheme(isDark ? 'light' : 'dark');
    requestAnimationFrame(() =>
      requestAnimationFrame(() => root.classList.remove('no-transitions'))
    );
  };

  if (!mounted) {
    return (
      <div
        aria-hidden="true"
        className="w-12 h-7 rounded-full border shrink-0"
        style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-inset)' }}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title={isDark ? 'Switch to paper light mode' : 'Switch to midnight study mode'}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="relative inline-flex items-center w-12 h-7 rounded-full p-0.5 border transition-colors shrink-0 cursor-pointer"
      style={{
        borderColor: 'var(--border-2)',
        backgroundColor: 'var(--surface-inset)',
      }}
    >
      <span
        className="absolute left-1.5 flex items-center pointer-events-none transition-opacity"
        style={{ opacity: isDark ? 0.35 : 0 }}
      >
        <Sun className="w-3 h-3" style={{ color: 'var(--text-3)' }} />
      </span>
      <span
        className="absolute right-1.5 flex items-center pointer-events-none transition-opacity"
        style={{ opacity: isDark ? 0 : 0.45 }}
      >
        <Moon className="w-3 h-3" style={{ color: 'var(--text-3)' }} />
      </span>
      <span
        className="w-5 h-5 rounded-full flex items-center justify-center shadow-sm transition-transform duration-200"
        style={{
          transform: isDark ? 'translateX(20px)' : 'translateX(0px)',
          backgroundColor: isDark ? 'var(--brand)' : '#FFFFFF',
          color: isDark ? 'var(--brand-contrast)' : 'var(--brand)',
        }}
      >
        {isDark ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
      </span>
    </button>
  );
}
