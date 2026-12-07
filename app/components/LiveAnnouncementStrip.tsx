'use client';

import { useState, useEffect } from 'react';
import { ArrowRight, Radio } from 'lucide-react';
import Link from 'next/link';

const ANNOUNCEMENTS = [
  { text: 'JEE Main 2027 Session 1 — NTA Mock & Syllabus Readiness Live', href: '/cbt' },
  { text: 'Official Class 9–12 NCERT Textbooks & Exemplars Inline Reader', href: '/ncert' },
  { text: '15 Full JEE/NEET Shift Papers with KaTeX Math in CBT Simulator', href: '/pyqs' },
  { text: 'Live NTA Notice Board Sync — Check Admit Cards & Circulars', href: '/announcements' },
];

export function LiveAnnouncementStrip() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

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
          <Link
            href={ANNOUNCEMENTS[index].href}
            className="font-medium hover:underline truncate transition-opacity duration-150"
            style={{ color: 'var(--text-1)' }}
          >
            {ANNOUNCEMENTS[index].text}
          </Link>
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
