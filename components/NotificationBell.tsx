'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Megaphone, Trash2, X } from 'lucide-react';

interface NoticeItem {
  id: string;
  title: string;
  date?: string;
  tag?: string;
  link?: string;
}

const SEEN_NOTICES_KEY = 'cl-notices-seen-v1';
/** Notices already shown as a toast once — never pop up again, even if unread. */
const TOASTED_NOTICES_KEY = 'cl-notices-toasted-v1';
const NOTICES_UPDATE_EVENT = 'cl-notices-update';
const POLL_MS = 60_000;

function loadSet(key: string): Set<string> | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? new Set(parsed.filter((v): v is string => typeof v === 'string')) : null;
  } catch {
    return null;
  }
}

function saveSet(key: string, ids: Set<string>) {
  try {
    window.localStorage.setItem(key, JSON.stringify([...ids].slice(-200)));
  } catch {
    // storage unavailable — badge simply resets next visit
  }
}

const loadSeen = () => loadSet(SEEN_NOTICES_KEY);
const saveSeen = (ids: Set<string>) => saveSet(SEEN_NOTICES_KEY, ids);
const loadToasted = () => loadSet(TOASTED_NOTICES_KEY);
const saveToasted = (ids: Set<string>) => saveSet(TOASTED_NOTICES_KEY, ids);
/** Notices the student cleared after reading — hidden from the panel forever. */
const CLEARED_NOTICES_KEY = 'cl-notices-cleared-v1';
const loadCleared = () => loadSet(CLEARED_NOTICES_KEY);
const saveCleared = (ids: Set<string>) => saveSet(CLEARED_NOTICES_KEY, ids);

/** Tell other bell instances (mobile header + desktop header) right away. */
function emitNoticeUpdate(id: string, source: string) {
  try {
    window.dispatchEvent(new CustomEvent(NOTICES_UPDATE_EVENT, { detail: { id, source } }));
  } catch {
    // non-browser env — nothing to sync
  }
}

/**
 * Broadcast bell in the top bar. Polls the live NTA notice feed; anything
 * newly published since the student's last visit pops as a toast and
 * raises the badge until opened. Guests see it too (notices are public).
 */
export function NotificationBell({ toastVariant }: { toastVariant?: 'mobile' | 'desktop' } = {}) {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [unseen, setUnseen] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<NoticeItem | null>(null);
  const seenRef = useRef<Set<string>>(new Set());
  const toastedRef = useRef<Set<string>>(new Set());
  const clearedRef = useRef<Set<string>>(new Set());
  const [clearedAny, setClearedAny] = useState(false);
  const shownByMeRef = useRef<string | null>(null);
  const baselinedRef = useRef(false);
  const sourceId = useId();

  const poll = useCallback(async () => {
    try {
      const res = await fetch('/api/notices', { cache: 'default' });
      if (!res.ok) return;
      const body = await res.json().catch(() => null);
      const incoming: NoticeItem[] = Array.isArray(body?.data) ? body.data : [];
      if (incoming.length === 0) return;

      // Re-merge storage on EVERY poll: another bell instance (or the
      // Announcements page) may have read/cleared notices since last poll.
      const stored = loadSeen();
      if (stored) stored.forEach((id) => seenRef.current.add(id));
      loadToasted()?.forEach((id) => toastedRef.current.add(id));
      loadCleared()?.forEach((id) => clearedRef.current.add(id));
      if (clearedRef.current.size > 0) setClearedAny(true);
      const visibleIncoming = incoming.filter((n) => !clearedRef.current.has(n.id));

      if (!baselinedRef.current) {
        baselinedRef.current = true;
        if (!stored) {
          // First ever visit: treat the current feed as read so the bell
          // starts quiet; only genuinely new circulars notify afterwards.
          seenRef.current = new Set(incoming.map((n) => n.id));
          saveSeen(seenRef.current);
        }
      }

      const fresh = visibleIncoming.filter((n) => !seenRef.current.has(n.id));
      setNotices(visibleIncoming.slice(0, 20));
      setUnseen(fresh.map((n) => n.id));
      // Toast each notice at most once ever: record it as "shown" the moment
      // the toast appears, so auto-hide or a poll a minute later can't
      // pop it up again. The badge stays until it is actually read/cleared.
      const candidate = fresh.find((n) => !toastedRef.current.has(n.id));
      // Two bells are mounted per tab (mobile + desktop headers). Only the
      // one matching the current viewport may actually pop the toast, so a
      // notice shows at most once per tab instead of once per instance.
      const viewport: 'mobile' | 'desktop' = window.matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop';
      const mayToast = !toastVariant || toastVariant === viewport;
      if (candidate && mayToast && document.visibilityState === 'visible') {
        shownByMeRef.current = candidate.id;
        setToast(candidate);
        toastedRef.current.add(candidate.id);
        saveToasted(toastedRef.current);
        emitNoticeUpdate(candidate.id, sourceId);
      }
    } catch {
      // offline / feed down — bell just stays as-is
    }
  }, [sourceId, toastVariant]);

  useEffect(() => {
    const kick = window.setTimeout(() => void poll(), 0);
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') void poll();
    }, POLL_MS);
    // Re-check the moment this tab becomes visible: another tab may have
    // shown/read the notice meanwhile — merge that before even considering
    // a toast, instead of waiting up to a minute and popping it again.
    const onVisible = () => {
      if (document.visibilityState === 'visible') void poll();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearTimeout(kick);
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [poll]);

  // Auto-hide after 9s. The notice was already recorded as "shown" when the
  // toast appeared, so it never pops up again — but the bell badge remains
  // until the student actually reads/opens it.
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 9000);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Another bell instance read/cleared/shown a notice → sync immediately,
  // so its duplicate toast disappears and its badge clears too.
  useEffect(() => {
    const syncFromStorage = (clearId?: string) => {
      loadSeen()?.forEach((id) => seenRef.current.add(id));
      loadToasted()?.forEach((id) => toastedRef.current.add(id));
      loadCleared()?.forEach((id) => clearedRef.current.add(id));
      if (clearedRef.current.size > 0) setClearedAny(true);
      setNotices((prev) => prev.filter((n) => !clearedRef.current.has(n.id)));
      setUnseen((prev) => prev.filter((id) => !seenRef.current.has(id)));
      setToast((prev) => {
        if (!prev) return prev;
        if (clearId) return prev.id === clearId ? null : prev;
        // 'storage' events (other tabs) carry no id: clear our toast if the
        // notice was read anywhere (seen), or was shown by another tab —
        // but never clear the toast this very instance is showing.
        if (seenRef.current.has(prev.id)) return null;
        if (toastedRef.current.has(prev.id) && prev.id !== shownByMeRef.current) return null;
        return prev;
      });
    };
    const onUpdate = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: string; source?: string }>).detail;
      if (detail?.source === sourceId) return; // our own update — already applied
      syncFromStorage(detail?.id);
    };
    const onStorage = () => syncFromStorage(undefined);
    window.addEventListener(NOTICES_UPDATE_EVENT, onUpdate);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(NOTICES_UPDATE_EVENT, onUpdate);
      window.removeEventListener('storage', onStorage);
    };
  }, [sourceId]);

  const markSeen = useCallback((ids: string[]) => {
    ids.forEach((id) => {
      seenRef.current.add(id);
      toastedRef.current.add(id);
    });
    saveSeen(seenRef.current);
    saveToasted(toastedRef.current);
    setUnseen((prev) => prev.filter((id) => !seenRef.current.has(id)));
    setToast((prev) => (prev && ids.includes(prev.id) ? null : prev));
    ids.forEach((id) => emitNoticeUpdate(id, sourceId));
  }, [sourceId]);

  /** Remove every read notice from the panel — permanently, on this device. */
  const clearRead = useCallback(() => {
    const readIds = notices.filter((n) => seenRef.current.has(n.id)).map((n) => n.id);
    if (readIds.length === 0) return;
    readIds.forEach((id) => clearedRef.current.add(id));
    saveCleared(clearedRef.current);
    setClearedAny(true);
    setNotices((prev) => prev.filter((n) => !clearedRef.current.has(n.id)));
    readIds.forEach((id) => emitNoticeUpdate(id, sourceId));
  }, [notices, sourceId]);

  // Opening the panel no longer force-marks anything read: the student
  // chooses "Mark all as read", taps one notice, or clears read notices.
  const openPanel = () => {
    setOpen(true);
  };

  const readCount = notices.length - notices.filter((n) => unseen.includes(n.id)).length;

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
              <div className="flex items-center gap-2 px-2 pb-1.5 pt-1">
                <p className="flex-1 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-3)' }}>
                  Announcements
                </p>
                {unseen.length > 0 && (
                  <button
                    type="button"
                    onClick={() => markSeen(notices.map((n) => n.id))}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold cursor-pointer hover:underline"
                    style={{ color: 'var(--brand)' }}
                  >
                    <CheckCheck className="h-3.5 w-3.5" /> Mark all as read
                  </button>
                )}
                {readCount > 0 && (
                  <button
                    type="button"
                    onClick={clearRead}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold cursor-pointer hover:underline"
                    style={{ color: 'var(--text-3)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Clear read
                  </button>
                )}
              </div>
              {notices.length === 0 ? (
                <p className="px-2 py-3 text-sm" style={{ color: 'var(--text-3)' }}>
                  {clearedAny ? 'All caught up — cleared notices stay cleared.' : 'No notices yet.'}
                </p>
              ) : (
                <div className="max-h-[50dvh] overflow-y-auto">
                  {notices.map((n) => (
                    <Link
                      key={n.id}
                      href="/announcements"
                      onClick={() => { markSeen([n.id]); setOpen(false); }}
                      className="flex items-start gap-2.5 rounded-xl px-2 py-2.5 transition-colors hover:bg-[var(--surface-hover)]"
                    >
                      <Megaphone className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--brand)' }} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold" style={{ color: 'var(--text-1)' }}>{n.title}</span>
                          {unseen.includes(n.id) && (
                            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: 'var(--danger)' }} aria-label="Unread" />
                          )}
                        </span>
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
