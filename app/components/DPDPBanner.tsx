'use client';

import { useState, useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import Link from 'next/link';

export default function DPDPBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('dpdp_consent');
    if (!consent) {
      setIsVisible(true);
    }
  }, []);

  const acceptConsent = () => {
    localStorage.setItem('dpdp_consent', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-[80] flex justify-center pointer-events-none">
      <div
        className="w-full max-w-3xl rounded-2xl p-4 sm:p-5 border pointer-events-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative"
        style={{
          backgroundColor: 'var(--surface-card)',
          borderColor: 'var(--border-2)',
          boxShadow: 'var(--shadow-pop)',
        }}
      >
        <button
          type="button"
          onClick={() => setIsVisible(false)}
          className="sm:hidden absolute top-3 right-3 p-1 rounded-md cursor-pointer"
          style={{ color: 'var(--text-3)' }}
          aria-label="Dismiss privacy notice"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3.5 pr-6 sm:pr-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: 'var(--sage-soft)', color: 'var(--sage)' }}
          >
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
              Privacy &amp; Local Study Storage (DPDP Compliant)
            </p>
            <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text-3)' }}>
              Your bookmarks, CBT scores, and study planner stay on your device by default. Read our{' '}
              <Link href="/privacy" className="underline font-medium" style={{ color: 'var(--brand)' }}>
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={acceptConsent}
            className="btn btn-primary w-full sm:w-auto text-xs py-2 px-4"
          >
            Accept &amp; Continue
          </button>
        </div>
      </div>
    </div>
  );
}
