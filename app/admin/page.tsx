'use client';

import { useState } from 'react';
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

export default function AdminDashboard() {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'resources' | 'blog'>('overview');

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
            ].map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id as 'overview' | 'resources' | 'blog')}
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
              <p className="text-lg font-bold pt-1">Local-First + Supabase</p>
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
      </main>
    </div>
  );
}
