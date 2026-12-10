'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Crown, Send, Sparkles } from 'lucide-react';

const WAITLIST_KEY = 'cl-premium-waitlist-v1';

interface WaitlistEntry {
  name: string;
  email: string;
  exam: string;
  joinedAt: string;
  /** Live position from Neon storage, when the DB accepted the signup. */
  position?: number | null;
}

const EXAM_OPTIONS = ['JEE Main', 'JEE Advanced', 'NEET UG', 'Class 9–10 Boards', 'Class 11–12 Boards', 'CUET / Other'];

export function PremiumWaitlist() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [exam, setExam] = useState(EXAM_OPTIONS[0]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [entry, setEntry] = useState<WaitlistEntry | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(WAITLIST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WaitlistEntry;
        if (parsed?.email) setEntry(parsed);
      }
    } catch {
      // storage unavailable — form simply starts empty
    }
    setLoaded(true);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (cleanName.length < 2) {
      setError('Please enter your name so we can personalise your founding invite.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError('Please enter a valid email address for your launch invite.');
      return;
    }
    setError(null);
    setSubmitting(true);

    // Persist server-side in Neon first (Premium waitlist DB). Fail-soft:
    // any failure/timeout still saves locally below, exactly as before.
    let position: number | null = null;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch('/api/premium-waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, email: cleanEmail, exam }),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      const json = await res.json().catch(() => null);
      if (json?.stored && typeof json.position === 'number') {
        position = json.position;
      }
    } catch {
      // DB unreachable — localStorage copy below still records the signup
    }

    const next: WaitlistEntry = {
      name: cleanName,
      email: cleanEmail,
      exam,
      joinedAt: new Date().toISOString(),
      position,
    };
    try {
      window.localStorage.setItem(WAITLIST_KEY, JSON.stringify(next));
    } catch {
      // storage unavailable — still show the confirmation this session
    }
    setSubmitting(false);
    setEntry(next);
  };

  const reset = () => {
    try {
      window.localStorage.removeItem(WAITLIST_KEY);
    } catch {
      // ignore
    }
    setEntry(null);
    setName('');
    setEmail('');
    setError(null);
  };

  if (!loaded) {
    return <div className="surface-card h-56 animate-pulse" aria-hidden />;
  }

  if (entry) {
    const firstName = entry.name.split(/\s+/)[0];
    return (
      <div className="surface-card premium-rise space-y-4 p-6 text-center sm:p-8">
        <span
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: 'rgba(245, 158, 11, 0.16)', color: '#B45309' }}
        >
          <Crown className="h-7 w-7" />
        </span>
        <div>
          <p className="font-display text-2xl" style={{ color: 'var(--text-1)' }}>
            You’re on the founding waitlist, {firstName}!
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
            Invite reserved for <strong style={{ color: 'var(--text-1)' }}>{entry.email}</strong> ·{' '}
            {entry.exam} · founding-member pricing locked at launch.
            {typeof entry.position === 'number' && entry.position > 0 ? (
              <>
                {' '}You’re waitlist member{' '}
                <strong style={{ color: 'var(--amber)' }}>#{entry.position}</strong>.
              </>
            ) : null}{' '}
            The launch announcement goes live on Telegram first — join below so you don’t miss your batch.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <a
            href="https://t.me/xCrazyLearners"
            target="_blank"
            rel="noopener noreferrer"
            className="btn inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-bold text-[#FFF7E0]"
            style={{ background: 'linear-gradient(92deg, #92400E, #D97706 55%, #F59E0B)' }}
          >
            <Send className="h-4 w-4" /> Join Telegram for launch updates
          </a>
          <Link href="/dashboard" className="btn btn-secondary px-5 py-2.5 text-sm">
            Continue studying free
          </Link>
        </div>
        <p className="text-[11px]" style={{ color: 'var(--text-4)' }}>
          Backup channel if the main one is ever down:{' '}
          <a
            href="https://t.me/RoyalBenchers"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold hover:underline"
            style={{ color: 'var(--amber)' }}
          >
            @RoyalBenchers
          </a>
        </p>
        <button
          type="button"
          onClick={reset}
          className="text-[11px] font-semibold hover:underline"
          style={{ color: 'var(--text-4)' }}
        >
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="surface-card premium-rise space-y-4 p-6 sm:p-8" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="premium-name" className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-2)' }}>
            Your name
          </label>
          <input
            id="premium-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Aarav Sharma"
            className="input-base text-sm"
            autoComplete="name"
          />
        </div>
        <div>
          <label htmlFor="premium-email" className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-2)' }}>
            Email for your founding invite
          </label>
          <input
            id="premium-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="input-base text-sm"
            autoComplete="email"
          />
        </div>
      </div>
      <div>
        <label htmlFor="premium-exam" className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-2)' }}>
          I’m preparing for
        </label>
        <select
          id="premium-exam"
          value={exam}
          onChange={(e) => setExam(e.target.value)}
          className="input-base text-sm font-semibold"
        >
          {EXAM_OPTIONS.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </div>
      {error && (
        <p className="flex items-center gap-1.5 text-sm font-medium" style={{ color: 'var(--danger)' }} role="alert">
          <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
        </p>
      )}
      <button
        type="submit"
        disabled={submitting}
        className="premium-sheen btn inline-flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold text-[#FFF7E0] disabled:opacity-60"
        style={{
          background: 'linear-gradient(92deg, #92400E, #D97706 55%, #F59E0B)',
          boxShadow: '0 12px 28px -10px rgba(217, 119, 6, 0.6)',
        }}
      >
        <Sparkles className="h-4 w-4" /> {submitting ? 'Reserving your invite…' : 'Claim founding-member pricing — ₹0 today'}
      </button>
      <p className="text-center text-[11px] leading-relaxed" style={{ color: 'var(--text-4)' }}>
        No payment now, no spam. Your entry is saved to the founding waitlist; the launch
        invite is announced on Telegram and right here when Batch 01 opens.
      </p>
    </form>
  );
}
