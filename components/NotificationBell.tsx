'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, Megaphone, X } from 'lucide-react';

interface NoticeItem {
  id: string;
  title: string;
  date?: string;
  tag?: string;
  link?: string;
}

const SEEN_NOTICES_KEY = 'cl-notices-seen-v1';
const POLL_MS = 60_000;

function loadSeen(): Set<string> | null {
  try {
    const raw = window.localStorage.getItem(SEEN_NOTICES_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? new Set(parsed.filter((v): v is string => typeof v === 'string')) : null;
  } catch {
    return null;
  }
}

function saveSeen(ids: Set<string>) {
  try {
    window.localStorage.setItem(SEEN_NOTICES_KEY, JSON.stringify([...ids].slice(-200)));
  } catch {
    // storage unavailable — badge simply resets next visit
  }
}

/**
 * Broadcast bell in the top bar. Polls the live NTA notice feed; anything
 * newly published since the student's last visit pops as a toast and
 * raises the badge until opened. Guests see it too (notices are public).
 */
export function NotificationBell() {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [unseen, setUnseen] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<NoticeItem | null>(null);
  const seenRef = useRef<Set<string>>(new Set());
  const baselinedRef = useRef(false);

  const poll = useCallback(async () => {
    try {
      const res = await fetch('/api/notices', { cache: 'default' });
      if (!res.ok) return;
      const body = await res.json().catch(() => null);
      const incoming: NoticeItem[] = Array.isArray(body?.data) ? body.data : [];
      if (incoming.length === 0) return;

      const stored = loadSeen();
      if (!baselinedRef.current) {
        baselinedRef.current = true;
        if (stored) {
          seenRef.current = stored;
        } else {
          // First ever visit: treat the current feed as read so the bell
          // starts quiet; only genuinely new circulars notify afterwards.
          seenRef.current = new Set(incoming.map((n) => n.id));
          saveSeen(seenRef.current);
        }
      }

      const fresh = incoming.filter((n) => !seenRef.current.has(n.id));
      setNotices(incoming.slice(0, 20));
      setUnseen(fresh.map((n) => n.id));
      if (fresh.length > 0 && document.visibilityState === 'visible') {
        setToast(fresh[0]);
      }
    } catch {
      // offline / feed down — bell just stays as-is
    }
  }, []);

  useEffect(() => {
    const kick = window.setTimeout(() => void poll(), 0);
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') void poll();
    }, POLL_MS);
    return () => {
      window.clearTimeout(kick);
      window.clearInterval(id);
    };
  }, [poll]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 9000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const markSeen = useCallback((ids: string[]) => {
    ids.forEach((id) => seenRef.current.add(id));
    saveSeen(seenRef.current);
    setUnseen((prev) => prev.filter((id) => !seenRef.current.has(id)));
  }, []);

  const openPanel = () => {
    setOpen(true);
    if (unseen.length > 0) markSeen(unseen);
  };

  return (
    <>
      <div className="relative">
        <button
          type="button"
          onClick={() => (open ? setOpen(false) : openPanel())}
          aria-label={unseen.length > 0 ? `Notifications, ${unseen.length} new` : 'Notifications'}
          aria-expanded={open}
          className="relative flex h-9 w-9 items-center justify-center rounded-full border shrink-0 cursor-pointer"
          style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-card)', color: 'var(--text-2)' }}
        >
          <Bell className="w-4 h-4" />
          {unseen.length > 0 && (
            <span
              className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold"
              style={{ backgroundColor: 'var(--danger)', color: '#fff' }}
            >
              {unseen.length > 9 ? '9+' : unseen.length}
            </span>
          )}
        </button>

        {open && (
          <>
            <button
              type="button"
              aria-label="Close notifications"
              className="fixed inset-0 z-40 cursor-default"
              onClick={() => setOpen(false)}
            />
            <div
              className="fixed inset-x-3 top-16 z-50 rounded-2xl border p-2 shadow-xl md:absolute md:inset-x-auto md:right-0 md:top-[calc(100%+8px)] md:w-80"
              style={{ backgroundColor: 'var(--surface-card)', borderColor: 'var(--border-2)' }}
              role="dialog"
              aria-label="Notifications"
            >
              <p className="px-2 pb-1 pt-1 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-3)' }}>
                Announcements
              </p>
              {notices.length === 0 ? (
                <p className="px-2 py-3 text-sm" style={{ color: 'var(--text-3)' }}>No notices yet.</p>
              ) : (
                <div className="max-h-[50dvh] overflow-y-auto">
                  {notices.map((n) => (
                    <Link
                      key={n.id}
                      href="/announcements"
                      onClick={() => setOpen(false)}
                      className="flex items-start gap-2.5 rounded-xl px-2 py-2.5 transition-colors hover:bg-[var(--surface-hover)]"
                    >
                      <Megaphone className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--brand)' }} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold" style={{ color: 'var(--text-1)' }}>{n.title}</span>
                        <span className="block text-[11px]" style={{ color: 'var(--text-3)' }}>
                          {[n.tag, n.date].filter(Boolean).join(' · ')}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              )}
              <Link
                href="/announcements"
                onClick={() => setOpen(false)}
                className="mt-1 block rounded-xl px-2 py-2 text-center text-xs font-bold hover:underline"
                style={{ color: 'var(--brand)' }}
              >
                View all announcements
              </Link>
            </div>
          </>
        )}
      </div>

      {toast && (
        <div
          className="fixed inset-x-3 top-16 z-[95] mx-auto flex w-auto max-w-md items-start gap-3 rounded-2xl border p-3 shadow-2xl md:top-[4.5rem]"
          style={{ backgroundColor: 'var(--surface-card)', borderColor: 'var(--border-2)' }}
          role="alert"
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}
          >
            <Megaphone className="h-4 w-4" />
          </span>
          <Link
            href="/announcements"
            className="min-w-0 flex-1"
            onClick={() => {
              markSeen([toast.id]);
              setToast(null);
            }}
          >
            <span className="block text-[10px] font-bold uppercase tracking-wide" style={{ color: 'var(--brand)' }}>
              New announcement
            </span>
            <span className="mt-0.5 block truncate text-sm font-semibold" style={{ color: 'var(--text-1)' }}>
              {toast.title}
            </span>
          </Link>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => {
              markSeen([toast.id]);
              setToast(null);
            }}
            className="shrink-0 cursor-pointer rounded-lg p-1.5 hover:bg-[var(--surface-hover)]"
            style={{ color: 'var(--text-3)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
}
