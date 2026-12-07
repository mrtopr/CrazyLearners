'use client';

import { Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface ComingSoonBannerProps {
  title?: string;
  description?: string;
  fullPage?: boolean;
}

export function ComingSoonBanner({
  title = 'In Preparation',
  description = 'This study module is being finalized. Explore NCERT textbooks, PYQs, or the CBT simulator meanwhile.',
  fullPage = true,
}: ComingSoonBannerProps) {
  return (
    <div
      className={`${fullPage ? 'min-h-[70vh]' : 'py-12'} flex flex-col items-center justify-center px-6 text-center`}
      style={{ backgroundColor: 'var(--surface-bg)' }}
    >
      <div className="max-w-lg surface-card p-8 space-y-5">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto"
          style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}
        >
          <Sparkles className="w-6 h-6" />
        </div>
        <h1 className="font-display text-3xl" style={{ color: 'var(--text-1)' }}>
          {title}
        </h1>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
          {description}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/dashboard" className="btn btn-primary text-xs">
            Open Study Desk <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link href="/blog" className="btn btn-secondary text-xs">
            Read Study Blog
          </Link>
        </div>
      </div>
    </div>
  );
}
