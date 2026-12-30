'use client';

/* Discussion — production subject chatrooms.
   Messages, roles and bot protection all live on the server
   (app/api/chat/*); this page only renders and sends. Login required. */

import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Atom, BookOpen, Calculator, ChevronDown, Dna, Flag, FlaskConical, LogIn,
  Send, ShieldCheck, Shield, SlidersHorizontal, Trash2, Users, X,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import {
  anonIdFor, ROLE_LABEL, ROLE_RANK, DEFAULT_PROTECTION,
  type ChatRole, type ProtectionSettings,
} from '@/lib/chat/bot';
import { SkeletonBlock, Spinner } from '../../components/Loaders';

interface ChatMessage {
  id: string;
  kind: 'user' | 'bot' | 'deleted' | 'system';
  author: string;
  authorId: string | null;
  time: string;
  body: string;
  reason?: string;
  mine?: boolean;
}

interface Member {
  id: string;
  name: string;
  role: ChatRole;
  strikes: number;
  mutedUntil: string | null;
  banned: boolean;
}

interface MeInfo {
  id: string;
  name: string;
  role: ChatRole;
}

const ROOMS = [
  { id: 'physics', label: 'Physics', desc: 'JEE + NEET physics doubts and revision', icon: Atom, symbols: ['π', '√', 'θ', 'Δ', '→', '²', '³', '∫', 'ω', '°'] },
  { id: 'chemistry', label: 'Chemistry', desc: 'Physical, organic and inorganic — NCERT-first chat', icon: FlaskConical, symbols: ['H₂O', 'CO₂', '→', '⇌', 'ΔH', '°C', 'sp³', 'π', '↑', '↓'] },
  { id: 'maths', label: 'Mathematics', desc: 'JEE maths practice, tricks and silly-mistake fixes', icon: Calculator, symbols: ['π', '√', '∫', '∞', 'Σ', 'θ', '²', '³', '≤', '≥'] },
  { id: 'biology', label: 'Biology', desc: 'NEET NCERT lines, diagrams and mnemonics', icon: Dna, symbols: ['→', '↑', '↓', '•', '×', '°C', 'DNA', 'ATP', '♀', '♂'] },
  { id: 'general', label: 'General', desc: 'Mocks, daily plans, study habits — everything else', icon: BookOpen, symbols: ['•', '→', '✓', '★', '—'] },
] as const;

const MAX_LEN = 1000;
const POLL_MS = 5000;

/** Single place that reads the clock (keeps the purity lint happy). */
const stamp = () => Date.now();

const initials = (name: string) =>
  name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

export default function DiscussionPage() {
  const { user, initialized } = useAuth();

  const [activeRoomId, setActiveRoomId] = useState<string>(ROOMS[0].id);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [settings, setSettings] = useState<ProtectionSettings>(DEFAULT_PROTECTION);
  const [me, setMe] = useState<MeInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [sending, setSending] = useState(false);
  const [reported, setReported] = useState<string[]>([]);
  const [manageOpen, setManageOpen] = useState(false);
  const [symbolsOpen, setSymbolsOpen] = useState(false);
  const [localNotice, setLocalNotice] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const roomRef = useRef(activeRoomId);

  const showNotice = useCallback((text: string) => {
    setLocalNotice(text);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setLocalNotice(null), 6000);
  }, []);

  const [fetching, setFetching] = useState(false);

  const loadRoom = useCallback(async (room: string, silent = false) => {
    if (!silent) setLoading(true);
    else setFetching(true);
    try {
      const res = await fetch(`/api/chat?room=${encodeURIComponent(room)}`, { credentials: 'same-origin', cache: 'no-store' });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.ok) throw new Error(body?.error || 'Could not load this room.');
      if (roomRef.current !== room) return; // switched away mid-flight
      setMessages(body.messages as ChatMessage[]);
      setMembers(body.members as Member[]);
      setSettings(body.settings as ProtectionSettings);
      setMe(body.me as MeInfo);
      setLoadError(null);
    } catch (e) {
      if (roomRef.current === room) {
        setLoadError(e instanceof Error ? e.message : 'Could not load this room.');
      }
    } finally {
      if (roomRef.current === room) {
        setLoading(false);
        setFetching(false);
      }
    }
  }, []);

  /* keep the ref in sync for pollers/handlers (effect, not render) */
  useEffect(() => {
    roomRef.current = activeRoomId;
  }, [activeRoomId]);

  /* initial load + room switches (deferred a tick so first paint stays in sync) */
  useEffect(() => {
    if (!user) return;
    const t = window.setTimeout(() => {
      stickRef.current = true;
      setMessages([]);
      setLoading(true);
      void loadRoom(activeRoomId);
    }, 0);
    return () => window.clearTimeout(t);
  }, [user, activeRoomId, loadRoom]);

  /* live updates while the tab is visible */
  useEffect(() => {
    if (!user) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') void loadRoom(roomRef.current, true);
    }, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void loadRoom(roomRef.current, true);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [user, loadRoom]);

  /* stick to bottom only when the student is already near it */
  useEffect(() => {
    if (stickRef.current) bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  /* Escape closes the Manage dialog */
  useEffect(() => {
    if (!manageOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setManageOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [manageOpen]);

  const room = ROOMS.find((r) => r.id === activeRoomId) ?? ROOMS[0];
  const myRole: ChatRole = me?.role ?? 'member';
  const myRank = ROLE_RANK[myRole];
  const canModerate = myRank >= 1;
  const canPromote = myRole === 'owner';
  const canConfigure = myRank >= 2;
  const myAnonId = me ? anonIdFor(me.id) : 'Student';

  const memberById = useCallback((id: string | null): Member | undefined =>
    id ? members.find((m) => m.id === id) : undefined, [members]);

  const postMessage = useCallback(async (text: string, asAnonymous: boolean) => {
    const res = await fetch('/api/chat', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room: roomRef.current, body: text, anonymous: asAnonymous }),
    });
    const body = await res.json().catch(() => null);
    if (!res.ok || !body?.ok) {
      showNotice(body?.error || 'Could not send that message.');
      return false;
    }
    if (body.action === 'deleted') {
      showNotice(`Removed by the bot: ${body.reason}.`);
    }
    await loadRoom(roomRef.current, true);
    return true;
  }, [loadRoom, showNotice]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    const ok = await postMessage(text, anonymous);
    if (ok) setDraft('');
    setSending(false);
  };

  const runMemberCommand = async (command: string) => {
    await postMessage(command, false);
  };

  const report = async (m: ChatMessage) => {
    if (reported.includes(m.id)) return;
    setReported((p) => [...p, m.id]);
    try {
      const res = await fetch('/api/chat/report', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId: m.id }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.ok) throw new Error(body?.error || 'Report failed.');
      showNotice(body.hidden ? 'That message was hidden after multiple reports.' : 'Reported privately to the moderators.');
      await loadRoom(roomRef.current, true);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Could not report that message.');
    }
  };

  const updateSettings = async (patch: Partial<ProtectionSettings>) => {
    const merged = { ...settings, ...patch };
    setSettings(merged);
    try {
      const res = await fetch('/api/chat/settings', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.ok) throw new Error(body?.error || 'Could not save settings.');
      setSettings(body.settings as ProtectionSettings);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Could not save settings.');
      await loadRoom(roomRef.current, true);
    }
  };

  const insertSymbol = (sym: string) => setDraft((d) => `${d}${d && !d.endsWith(' ') ? ' ' : ''}${sym} `);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
  };

  /* ── login gate ── */
  if (!initialized) {
    return (
      <div className="page-container pt-5 pb-8 md:py-8">
        <div className="surface-card p-10 text-center" role="status" aria-live="polite">
          <p className="text-sm font-semibold" style={{ color: 'var(--text-2)' }}>Checking your sign-in…</p>
        </div>
      </div>
    );
  }
  if (!user) {
    return (
      <div className="page-container pt-5 pb-8 md:py-8">
        <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--text-1)' }}>Discussion</h1>
        <p className="text-sm mt-1 mb-6" style={{ color: 'var(--text-3)' }}>One simple chatroom per subject. Pick a subject and join the conversation.</p>
        <div className="surface-card p-8 sm:p-12 text-center max-w-lg mx-auto space-y-4">
          <span className="w-14 h-14 rounded-full flex items-center justify-center mx-auto" style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}><LogIn className="w-6 h-6" /></span>
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-1)' }}>Login required</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>Sign in to join the subject chatrooms, so every message comes from a real student and your chats stay tied to your account.</p>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
            <Link href="/login?next=%2Fdiscussion" className="btn btn-primary text-sm px-6 py-3"><LogIn className="w-4 h-4" /> Sign in to continue</Link>
            <Link href="/dashboard" className="btn btn-secondary text-sm px-6 py-3">Back to study desk</Link>
          </div>
        </div>
      </div>
    );
  }

  const isMutedMember = (m: Member) => !!m.mutedUntil && Date.parse(m.mutedUntil) > stamp();

  const renderMessage = (m: ChatMessage, grouped = false) => {
    if (m.kind === 'system') {
      return (
        <div key={m.id} className="flex justify-center">
          <p className="text-[11px] font-semibold rounded-full px-3.5 py-1.5 border" style={{ color: 'var(--amber)', backgroundColor: 'var(--amber-soft)', borderColor: 'var(--border-1)' }}>{m.body}</p>
        </div>
      );
    }
    if (m.kind === 'deleted') {
      return (
        <div key={m.id} className="flex justify-start">
          <p className="inline-flex items-center gap-1.5 text-xs italic px-3.5 py-2 rounded-xl border border-dashed" style={{ color: 'var(--text-3)', borderColor: 'var(--border-2)' }}>
            <Trash2 className="w-3.5 h-3.5 shrink-0" /> Message from {m.author} deleted by CrazyGuard — {m.reason}
          </p>
        </div>
      );
    }
    if (m.kind === 'bot') {
      return (
        <div key={m.id} className="flex gap-2.5">
          <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white mt-4" style={{ backgroundColor: 'var(--brand)' }} aria-hidden="true"><ShieldCheck className="w-4 h-4" /></span>
          <div className="min-w-0 max-w-[88%] sm:max-w-[78%]">
            <p className="text-xs font-bold" style={{ color: 'var(--brand)' }}>{m.author} <span className="badge badge-sage ml-1">Bot</span> <span className="font-normal" style={{ color: 'var(--text-4)' }}>· {m.time}</span></p>
            <div className="mt-1 rounded-2xl rounded-tl-md px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words" style={{ backgroundColor: 'var(--surface-card)', color: 'var(--text-1)', border: '1px solid color-mix(in srgb, var(--brand) 45%, var(--border-1))', boxShadow: '0 1px 3px rgba(16,24,40,.08)' }}>{m.body}</div>
          </div>
        </div>
      );
    }
    const authorMember = memberById(m.authorId);
    const r: ChatRole = authorMember?.role ?? (m.mine ? myRole : 'member');
    return (
      <div key={m.id} className={`flex gap-2.5 ${grouped ? '-mt-3' : ''} ${m.mine ? 'justify-end' : 'justify-start'}`}>
        {!m.mine && (grouped ? (
          <span className="w-8 shrink-0" aria-hidden="true" />
        ) : (
          <span className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 border mt-5"
            style={{ backgroundColor: 'var(--surface-card)', color: 'var(--brand)', borderColor: 'var(--border-2)' }} aria-hidden="true">
            {initials(m.author)}
          </span>
        ))}
        <div className="max-w-[85%] sm:max-w-[72%] min-w-0">
          {!m.mine && !grouped && (
            <p className="flex items-center gap-1.5 flex-wrap mb-1 px-0.5">
              <span className="text-xs font-bold" style={{ color: 'var(--text-1)' }}>{m.author}</span>
              {r !== 'member' && (<span className="badge inline-flex items-center gap-0.5" style={{ backgroundColor: 'var(--amber-soft)', color: 'var(--amber)' }}><Shield className="w-3 h-3" />{ROLE_LABEL[r]}</span>)}
              <button type="button" onClick={() => void report(m)} aria-pressed={reported.includes(m.id)} aria-label="Report message" title="Report message"
                className="cursor-pointer opacity-40 hover:opacity-100 transition-opacity"
                style={{ color: reported.includes(m.id) ? 'var(--amber)' : 'var(--text-4)' }}>
                <Flag className="w-3 h-3" />
              </button>
            </p>
          )}
          <div className="rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap break-words"
            style={m.mine
              ? { backgroundColor: 'var(--brand)', color: 'var(--brand-contrast)', borderBottomRightRadius: 6, boxShadow: '0 1px 3px rgba(16,24,40,.18)' }
              : { backgroundColor: 'var(--surface-card)', color: 'var(--text-1)', border: '1px solid var(--border-2)', borderBottomLeftRadius: 6, boxShadow: '0 1px 3px rgba(16,24,40,.08)' }}>
            {m.body}
            <span className="block text-right text-[10px] leading-none mt-1.5" style={{ color: m.mine ? 'inherit' : 'var(--text-4)', opacity: m.mine ? 0.75 : 1 }}>
              {m.time}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="page-container pt-3 pb-6 md:pt-5">
      <h1 className="sr-only">Discussion</h1>

      <div className="space-y-3 max-w-3xl mx-auto">
        {/* subject rooms — one slim chip bar */}
        <nav aria-label="Subject chatrooms" className="flex gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
          {ROOMS.map(({ id, label, icon: Icon }) => {
            const active = activeRoomId === id;
            return (
              <button key={id} type="button" onClick={() => setActiveRoomId(id)} aria-pressed={active}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer border transition-colors"
                style={{
                  color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
                  backgroundColor: active ? 'var(--brand)' : 'var(--surface-card)',
                  borderColor: active ? 'var(--brand)' : 'var(--border-1)',
                }}>
                <Icon className="w-3.5 h-3.5" />{label}
              </button>
            );
          })}
        </nav>

        {/* the one chat — full width, focused */}
        <section aria-label={`${room.label} chatroom`} className="surface-card overflow-hidden flex flex-col min-w-0">
          <header className="px-4 sm:px-5 py-3 border-b flex items-center gap-3" style={{ borderColor: 'var(--border-1)' }}>
            <span className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}><room.icon className="w-4.5 h-4.5" /></span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold leading-tight" style={{ color: 'var(--text-1)' }}>{room.label}</h2>
              <p className="text-[11px] truncate" style={{ color: 'var(--text-4)' }}>
                {fetching ? 'Syncing messages…' : `${members.length} members · CrazyGuard on duty`}
              </p>
            </div>
            <button type="button" onClick={() => setManageOpen((s) => !s)} aria-expanded={manageOpen} aria-controls="discussion-manage-dialog" aria-label="Manage members and protection"
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold cursor-pointer shrink-0 transition-all hover:border-[var(--brand)] hover:text-[var(--brand)] active:scale-95"
              style={{
                borderColor: manageOpen ? 'var(--brand)' : 'var(--border-2)',
                color: manageOpen ? 'var(--brand)' : 'var(--text-2)',
                backgroundColor: manageOpen ? 'var(--brand-soft)' : 'var(--surface-card)',
              }}>
              <SlidersHorizontal className="w-4 h-4" /><span className="hidden sm:inline">Manage</span>
            </button>
          </header>

          <div ref={scrollRef} onScroll={onScroll} className="px-3.5 sm:px-5 py-5 space-y-4 overflow-y-auto" style={{ height: 'clamp(300px, calc(100dvh - 250px), 640px)', backgroundColor: 'var(--surface-inset)' }} aria-live="polite">
            {loading && messages.length === 0 ? (
              <div className="space-y-4 py-2" aria-busy="true" aria-label={`Loading the ${room.label} room`}>
                <div className="flex justify-center pb-1"><Spinner size="sm" label={`Loading ${room.label} messages…`} /></div>
                {[0, 1, 2].map((i) => (
                  <div key={i} className={`flex ${i % 2 ? 'justify-end' : 'justify-start'}`}>
                    <SkeletonBlock className="h-12 rounded-2xl" style={{ width: `${52 + i * 9}%`, maxWidth: 420 }} />
                  </div>
                ))}
              </div>
            ) : loadError && messages.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <p className="text-sm font-semibold" style={{ color: 'var(--danger)' }}>{loadError}</p>
                <button type="button" onClick={() => void loadRoom(activeRoomId)} className="btn btn-secondary text-xs px-4 py-2 cursor-pointer">Retry</button>
              </div>
            ) : (
              <>
                {messages.map((m, i) => {
                  const prev = messages[i - 1];
                  const grouped = !!prev && prev.kind === 'user' && m.kind === 'user' && prev.author === m.author && !!prev.mine === !!m.mine;
                  return (
                    <Fragment key={m.id}>
                      {i === 0 && (
                        <div className="flex justify-center pb-1">
                          <span className="text-[11px] font-bold rounded-full px-3 py-1 border" style={{ color: 'var(--text-3)', backgroundColor: 'var(--surface-card)', borderColor: 'var(--border-1)' }}>Today</span>
                        </div>
                      )}
                      {renderMessage(m, grouped)}
                    </Fragment>
                  );
                })}
                <div ref={bottomRef} />
              </>
            )}
          </div>

          {localNotice && (
            <div className="flex justify-center px-4 pt-3">
              <p className="text-[11px] font-semibold rounded-full px-3.5 py-1.5 border" style={{ color: 'var(--amber)', backgroundColor: 'var(--amber-soft)', borderColor: 'var(--border-1)' }} role="status">{localNotice}</p>
            </div>
          )}

          {/* symbols — collapsible, closed by default */}
          <div className="px-4 sm:px-5 pt-2">
            <button type="button" onClick={() => setSymbolsOpen((s) => !s)} aria-expanded={symbolsOpen}
              className="inline-flex items-center gap-1 text-[11px] font-bold tracking-wider uppercase cursor-pointer" style={{ color: 'var(--text-4)' }}>
              Ω Symbols <ChevronDown className={`w-3.5 h-3.5 transition-transform ${symbolsOpen ? 'rotate-180' : ''}`} />
            </button>
            {symbolsOpen && (
              <div className="flex items-center gap-1.5 flex-wrap mt-2" aria-label="Insert symbol">
                {room.symbols.map((s) => (
                  <button key={s} type="button" onClick={() => insertSymbol(s)}
                    className="min-w-8 h-8 px-1.5 rounded-lg border text-[13px] font-semibold cursor-pointer hover:border-[var(--brand)] transition-colors"
                    style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-card)', color: 'var(--text-2)' }}>{s}</button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={send} className="border-t px-3.5 sm:px-5 py-3.5 mt-2" style={{ borderColor: 'var(--border-1)' }}>
            <div className="flex items-center gap-2">
              <label htmlFor="chat-draft" className="sr-only">Type a message in {room.label}</label>
              <textarea id="chat-draft" rows={1} value={draft} maxLength={MAX_LEN}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }}
                placeholder={`Message ${room.label}…`}
                className="flex-1 min-w-0 resize-none rounded-full border px-4 py-2.5 text-base sm:text-[15px] outline-none transition-shadow"
                style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--border-1)', color: 'var(--text-1)' }} />
              <button type="submit" disabled={!draft.trim() || sending} aria-label="Send message"
                className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40 transition-all hover:scale-105 active:scale-95"
                style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-contrast)' }}>
                {sending ? <Spinner size="xs" /> : <Send className="w-4.5 h-4.5" />}
              </button>
            </div>
            <div className="flex items-center justify-between flex-wrap gap-2 mt-2 px-1">
              <label className="inline-flex items-center gap-1.5 text-[11px] font-medium cursor-pointer" style={{ color: 'var(--text-4)' }}>
                <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} className="accent-[var(--brand)]" />
                Post anonymously{me ? ` as ${myAnonId}` : ''}
              </label>
              <span className="text-[11px] font-mono-tabular" style={{ color: 'var(--text-4)' }}>Text only · Enter ↵ · {draft.length}/{MAX_LEN}</span>
            </div>
          </form>
        </section>

        {/* Manage dialog — proper modal sheet */}
        {manageOpen && (
        <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true" aria-label="Manage room">
          <button type="button" aria-label="Close manage dialog" onClick={() => setManageOpen(false)}
            className="cl-manage-backdrop absolute inset-0 cursor-default"
            style={{ backgroundColor: 'rgba(12, 16, 14, 0.55)', backdropFilter: 'blur(2px)', WebkitBackdropFilter: 'blur(2px)' }} />
          <div id="discussion-manage-dialog"
            className="cl-manage-dialog relative w-full sm:max-w-xl max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border shadow-2xl"
            style={{ backgroundColor: 'var(--surface-card)', borderColor: 'var(--border-2)' }}>
            <header className="sticky top-0 z-10 flex items-center gap-3 px-5 py-4 border-b" style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-card)' }}>
              <span className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}>
                <room.icon className="w-5 h-5" />
              </span>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-bold leading-tight" style={{ color: 'var(--text-1)' }}>Manage {room.label} room</h3>
                <p className="text-xs" style={{ color: 'var(--text-3)' }}>Members · CrazyGuard protection</p>
              </div>
              <button type="button" onClick={() => setManageOpen(false)} aria-label="Close manage dialog" autoFocus
                className="w-9 h-9 rounded-full border flex items-center justify-center shrink-0 cursor-pointer hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors"
                style={{ borderColor: 'var(--border-1)', color: 'var(--text-2)' }}>
                <X className="w-4.5 h-4.5" />
              </button>
            </header>
            <div className="grid sm:grid-cols-2 items-start">
              <section className="p-5">
                <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--text-1)' }}><Users className="w-4 h-4" style={{ color: 'var(--brand)' }} /> Members · {members.length}</h3>
                <p className="text-[11px] mt-1 mb-3" style={{ color: 'var(--text-4)' }}>
                  {canPromote ? 'Owner tools: promote anyone to Moderator/Admin.' : canModerate ? 'Moderator tools: mute and kick spammers.' : 'Moderators keep the rooms clean.'}
                </p>
                <ul className="space-y-2.5">
                  {members.map((member) => {
                    const mine = me?.id === member.id;
                    const muted = isMutedMember(member);
                    const r = member.role;
                    return (
                      <li key={member.id} className="flex items-center gap-2 min-w-0">
                        <span className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 border" style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)', borderColor: 'var(--border-1)' }} aria-hidden="true">{initials(member.name)}</span>
                        <span className="flex-1 min-w-0">
                          <span className="block text-xs font-bold truncate" style={{ color: 'var(--text-1)' }}>{member.name}{mine ? ' (You)' : ''}</span>
                          <span className="block text-[10px]" style={{ color: muted ? 'var(--amber)' : member.banned ? 'var(--danger)' : 'var(--text-4)' }}>
                            {member.banned ? 'Banned' : muted ? 'Muted' : ROLE_LABEL[r]}{member.strikes ? ` · ${member.strikes} strike${member.strikes === 1 ? '' : 's'}` : ''}
                          </span>
                        </span>
                        {!mine && canModerate && (
                          <span className="flex gap-1 shrink-0">
                            {canPromote && r === 'member' && <button type="button" onClick={() => void runMemberCommand(`/promote ${member.name} moderator`)} className="text-[10px] font-bold px-2 py-1 rounded-md border cursor-pointer hover:border-[var(--brand)]" style={{ borderColor: 'var(--border-2)', color: 'var(--brand)' }}>+Mod</button>}
                            {canPromote && r === 'moderator' && <button type="button" onClick={() => void runMemberCommand(`/promote ${member.name} admin`)} className="text-[10px] font-bold px-2 py-1 rounded-md border cursor-pointer hover:border-[var(--brand)]" style={{ borderColor: 'var(--border-2)', color: 'var(--brand)' }}>+Admin</button>}
                            {canPromote && r !== 'member' && <button type="button" onClick={() => void runMemberCommand(`/demote ${member.name}`)} className="text-[10px] font-bold px-2 py-1 rounded-md border cursor-pointer" style={{ borderColor: 'var(--border-2)', color: 'var(--text-3)' }}>Demote</button>}
                            <button type="button" onClick={() => void runMemberCommand(muted ? `/unmute ${member.name}` : `/mute ${member.name} 10`)} className="text-[10px] font-bold px-2 py-1 rounded-md border cursor-pointer" style={{ borderColor: 'var(--border-2)', color: muted ? 'var(--sage)' : 'var(--text-3)' }}>{muted ? 'Unmute' : 'Mute'}</button>
                          </span>
                        )}
                      </li>
                    );
                  })}
                  {members.length === 0 && (
                    <li className="text-xs py-2" style={{ color: 'var(--text-4)' }}>No members yet — be the first to post.</li>
                  )}
                </ul>
              </section>

              <section className="p-5 space-y-2.5 border-t sm:border-t-0 sm:border-l" style={{ borderColor: 'var(--border-1)' }} aria-label="Protection settings">
                <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--text-1)' }}><ShieldCheck className="w-4 h-4" style={{ color: 'var(--brand)' }} /> CrazyGuard protection</h3>
                {([
                  ['profanity', 'Auto-delete vulgar language'],
                  ['links', 'Block external links'],
                  ['phones', 'Block phone numbers'],
                  ['flood', 'Flood, spam & CAPS control'],
                ] as [keyof ProtectionSettings, string][]).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-xs font-medium cursor-pointer" style={{ color: 'var(--text-2)' }}>
                    <input type="checkbox" disabled={!canConfigure} checked={Boolean(settings[key])}
                      onChange={(e) => void updateSettings({ [key]: e.target.checked })}
                      className="accent-[var(--brand)] w-4 h-4" />
                    {label}
                  </label>
                ))}
                <label className="flex items-center justify-between gap-2 text-xs font-medium pt-1" style={{ color: 'var(--text-2)' }}>
                  <span>Slow mode</span>
                  <select value={settings.slowModeSec} disabled={!canConfigure}
                    onChange={(e) => void updateSettings({ slowModeSec: parseInt(e.target.value, 10) || 0 })}
                    className="input-base text-xs w-auto py-1.5" aria-label="Slow mode seconds">
                    <option value={0}>Off</option><option value={10}>10s</option><option value={30}>30s</option><option value={60}>60s</option>
                  </select>
                </label>
                <p className="text-[11px] leading-relaxed pt-1 border-t" style={{ color: 'var(--text-4)', borderColor: 'var(--border-1)' }}>
                  3 strikes = auto-mute 10 min. Staff commands: type <span className="font-mono-tabular">/help</span> in the chat.
                  Settings are saved for everyone, instantly.
                </p>
              </section>
            </div>
            <footer className="px-5 py-3.5 border-t flex items-center gap-2" style={{ borderColor: 'var(--border-1)' }}>
              <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--brand)' }} />
              <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-4)' }}>
                Live now — messages, roles and bot actions are saved on the server for all signed-in students.
              </p>
            </footer>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
