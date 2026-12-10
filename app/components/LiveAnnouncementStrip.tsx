'use client';

import { useState, useEffect } from 'react';
import { ArrowRight, Radio } from 'lucide-react';
import Link from 'next/link';

interface StripItem {
  text: string;
  href: string;
  external?: boolean;
}

// Shown instantly (and if the live feed is unreachable) — replaced by
// real NTA notices from /api/notices as soon as they load.
const FALLBACK_ITEMS: StripItem[] = [
  { text: 'JEE Main 2027 Session 1 — NTA Mock & Syllabus Readiness Live', href: '/cbt' },
  { text: 'Official Class 9–12 NCERT Textbooks & Exemplars Inline Reader', href: '/ncert' },
  { text: 'Full JEE/NEET Shift Papers with KaTeX Math in CBT Simulator', href: '/pyqs' },
  { text: 'Live NTA Notice Board Sync — Check Admit Cards & Circulars', href: '/announcements' },
];

const ROTATE_MS = 5000;
const POLL_MS = 5 * 60_000;

/**
 * Top bulletin strip. Rotates real, currently-published NTA notices
 * (titles link straight to the official circular PDF) fetched from
 * /api/notices, refreshed every 5 minutes while open. Falls back to
 * static site highlights until/unless the live feed responds.
 */
export function LiveAnnouncementStrip() {
  const [items, setItems] = useState<StripItem[]>(FALLBACK_ITEMS);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch('/api/notices');
        const json = await res.json();
        if (cancelled || !json?.success || !Array.isArray(json.data) || json.data.length === 0) return;
        const live: StripItem[] = json.data.slice(0, 5).map((n: { tag?: string; title: string; link: string }) => ({
          text: n.tag && n.tag !== 'NTA' ? `${n.tag}: ${n.title}` : n.title,
          href: n.link,
          external: true,
        }));
        if (live.length > 0) {
          setItems(live);
          setIndex((i) => (live.length > 0 ? i % live.length : 0));
        }
      } catch {
        // keep fallback items — strip never breaks the header
      }
    };

    void load();
    const poll = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load();
    }, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(poll);
    };
  }, []);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, ROTATE_MS);
    return () => clearInterval(timer);
  }, [items.length]);

  const current = items[index % items.length] || FALLBACK_ITEMS[0];
  const linkClass =
    'font-medium hover:underline truncate transition-opacity duration-150 inline-flex items-center gap-1';

  return (
    <div
      className="hidden md:flex items-center h-9 text-xs border-b overflow-hidden"
      style={{
        backgroundColor: 'var(--surface-inset)',
        borderColor: 'var(--border-1)',
        color: 'var(--text-2)',
      }}
    >
      <div className="page-container w-full flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-semibold text-[11px]"
            style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}
          >
            <Radio className="w-3 h-3" />
            Live Bulletin
          </span>
        </div>

        <div className="flex-1 max-w-2xl h-6 flex items-center justify-center overflow-hidden">
          {current.external ? (
            <a
              key={current.text + current.href}
              href={current.href}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
              title={current.text}
            >
              <span className="truncate">{current.text}</span>
            </a>
          ) : (
            <Link
              key={current.text + current.href}
              href={current.href}
              className={linkClass}
              title={current.text}
            >
              <span className="truncate">{current.text}</span>
            </Link>
          )}
        </div>

        <Link
          href="/announcements"
          className="inline-flex items-center gap-1 shrink-0 font-semibold hover:underline"
          style={{ color: 'var(--brand)' }}
        >
          All Notices <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
