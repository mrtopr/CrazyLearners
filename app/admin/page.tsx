'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  FileText,
  Megaphone,
  LayoutDashboard,
  ShieldAlert,
  BookOpenCheck,
  Database,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { NCERT_BOOKS, PYQ_PAPERS, BLOG_POSTS } from '@/lib/catalog';
import { ThemeToggle } from '../components/ThemeToggle';

type Announcement = {
  id: string;
  title: string;
  tag: string;
  link: string | null;
  created_at: string;
};

function AnnouncementsPanel() {
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('Announcement');
  const [link, setLink] = useState('');
  const [items, setItems] = useState<Announcement[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await fetch('/api/admin/announcement', { credentials: 'same-origin', cache: 'no-store' });
      const body = await res.json().catch(() => null);
      if (res.ok && body?.announcements) setItems(body.announcements);
    } catch {
      // Ignore load errors; the list stays as-is.
    }
  };

  useEffect(() => {
    let active = true;
    fetch('/api/admin/announcement', { credentials: 'same-origin', cache: 'no-store' })
      .then((res) => res.json().catch(() => null))
      .then((body) => {
        if (active && body?.announcements) setItems(body.announcements);
      })
      .catch(() => {
        // Ignore load errors; the list stays empty.
      });
    return () => {
      active = false;
    };
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/admin/announcement', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), tag: tag.trim() || 'Announcement', link: link.trim() || null }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.success) {
        setError(body?.error || 'Could not post the announcement.');
      } else {
        setTitle('');
        setTag('Announcement');
        setLink('');
        setMessage('Announcement posted. It will appear in the notice bell for all students.');
        await load();
      }
    } catch {
      setError('Could not reach the server. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="surface-card p-5 space-y-4">
        <h2 className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>Post an announcement</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="sm:col-span-2 space-y-1 text-xs font-semibold" style={{ color: 'var(--text-2)' }}>
            Title
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-base py-2.5 text-sm font-normal"
              placeholder="e.g. New mock test series is live"
              disabled={busy}
            />
          </label>
          <label className="space-y-1 text-xs font-semibold" style={{ color: 'var(--text-2)' }}>
            Tag
            <input
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="input-base py-2.5 text-sm font-normal"
              placeholder="Announcement"
              disabled={busy}
            />
          </label>
          <label className="sm:col-span-3 space-y-1 text-xs font-semibold" style={{ color: 'var(--text-2)' }}>
            Link (optional)
            <input
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="input-base py-2.5 text-sm font-normal"
              placeholder="https://..."
              disabled={busy}
            />
          </label>
        </div>
        {error && <p role="alert" className="text-xs font-medium" style={{ color: 'var(--danger)' }}>{error}</p>}
        {message && <p role="status" className="text-xs font-medium" style={{ color: 'var(--sage)' }}>{message}</p>}
        <button type="submit" disabled={busy} className="btn btn-primary text-xs px-4 py-2.5">
          {busy ? 'Posting…' : 'Post announcement'}
        </button>
      </form>

      <div className="surface-card divide-y overflow-hidden" style={{ borderColor: 'var(--border-1)' }}>
        {items.length === 0 ? (
          <p className="px-5 py-4 text-sm" style={{ color: 'var(--text-3)' }}>No active announcements yet.</p>
        ) : (
          items.map((a) => (
            <div key={a.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
              <span className="font-semibold" style={{ color: 'var(--text-1)' }}>{a.title}</span>
              <span className="badge badge-neutral shrink-0">{a.tag}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'resources' | 'blog' | 'announcements'>('overview');

  if (profile?.role !== 'admin' && user) {
    return (
      <div
        className="min-h-dvh flex items-center justify-center p-6 text-center"
        style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}
      >
        <div className="max-w-md surface-card p-8 space-y-5">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto"
            style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
          >
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl" style={{ color: 'var(--text-1)' }}>Access Restricted</h1>
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>
            This administration console is reserved for CrazyLearners maintainers.
          </p>
          <Link href="/dashboard" className="btn btn-primary text-xs px-6 py-2.5">
            Return to Study Desk
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col lg:flex-row" style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}>
      {/* Sidebar */}
      <aside
        className="w-full lg:w-64 border-b lg:border-b-0 lg:border-r p-5 flex flex-col justify-between gap-6 shrink-0"
        style={{ backgroundColor: 'var(--surface-card)', borderColor: 'var(--border-1)' }}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-sm tracking-tight" style={{ color: 'var(--text-1)' }}>
              Crazy<span style={{ color: 'var(--brand)' }}>Learners</span> Admin
            </span>
            <ThemeToggle />
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'resources', label: 'Catalog Index', icon: FileText },
              { id: 'blog', label: 'Journal Articles', icon: Megaphone },
              { id: 'announcements', label: 'Announcements', icon: Megaphone },
            ].map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id as 'overview' | 'resources' | 'blog' | 'announcements')}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--brand-soft)' : 'transparent',
                    color: active ? 'var(--brand)' : 'var(--text-2)',
                  }}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <Link href="/dashboard" className="btn btn-secondary text-xs w-full">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Study Desk
        </Link>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 space-y-8">
        <div className="pb-5 border-b" style={{ borderColor: 'var(--border-1)' }}>
          <h1 className="font-display text-3xl tracking-tight" style={{ color: 'var(--text-1)' }}>
            Content &amp; Catalog Overview
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-3)' }}>
            Live summary of verified CrazyLearners books, PYQ papers, and journal articles.
          </p>
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="surface-card p-5 space-y-1">
              <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-3)' }}>
                <BookOpenCheck className="w-4 h-4" style={{ color: 'var(--sage)' }} /> NCERT Volumes
              </span>
              <p className="font-mono-tabular text-3xl font-bold">{NCERT_BOOKS.length}</p>
            </div>
            <div className="surface-card p-5 space-y-1">
              <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-3)' }}>
                <FileText className="w-4 h-4" style={{ color: 'var(--brand)' }} /> PYQ Papers
              </span>
              <p className="font-mono-tabular text-3xl font-bold">{PYQ_PAPERS.length}</p>
            </div>
            <div className="surface-card p-5 space-y-1">
              <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-3)' }}>
                <Users className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Journal Guides
              </span>
              <p className="font-mono-tabular text-3xl font-bold">{BLOG_POSTS.length}</p>
            </div>
            <div className="surface-card p-5 space-y-1">
              <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-3)' }}>
                <Database className="w-4 h-4" style={{ color: 'var(--sage)' }} /> Storage Mode
              </span>
              <p className="text-lg font-bold pt-1">Local-First + Neon</p>
            </div>
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="surface-card divide-y overflow-hidden" style={{ borderColor: 'var(--border-1)' }}>
            {PYQ_PAPERS.map((p) => (
              <div key={p.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                <span className="font-semibold" style={{ color: 'var(--text-1)' }}>{p.title}</span>
                <span className="badge badge-neutral font-mono-tabular">{p.type} · {p.questions} Qs</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'blog' && (
          <div className="surface-card divide-y overflow-hidden" style={{ borderColor: 'var(--border-1)' }}>
            {BLOG_POSTS.map((b) => (
              <div key={b.slug} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                <Link href={`/blog/${b.slug}`} className="font-semibold hover:underline" style={{ color: 'var(--text-1)' }}>
                  {b.title}
                </Link>
                <span className="badge badge-terracotta shrink-0">{b.category}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'announcements' && <AnnouncementsPanel />}
      </main>
    </div>
  );
}
