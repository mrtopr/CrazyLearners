'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  BookOpen,
  BarChart3,
  FlaskConical,
  Home,
  Library,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  User,
  GraduationCap,
  LogIn,
} from 'lucide-react';
import { Logo } from '@/app/components/Logo';
import { ThemeToggle } from '@/app/components/ThemeToggle';
import { useAuth } from '@/lib/auth-context';
import { useStudyStore, type StreamType } from '@/lib/study-store';

type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  match?: (pathname: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/dashboard', icon: Home },
  { label: 'Practice (PYQs)', href: '/practice', icon: BookOpen, match: (p) => p.startsWith('/practice') || p.startsWith('/pyqs') },
  { label: 'Tests', href: '/cbt', icon: FlaskConical, match: (p) => p.startsWith('/cbt') },
  { label: 'Notebooks', href: '/notebooks', icon: NotebookPen, match: (p) => p.startsWith('/notebooks') || p.startsWith('/bookmarks') || p.startsWith('/review-mistakes') },
  { label: 'Resources', href: '/resources', icon: Library, match: (p) => p.startsWith('/resources') || p.startsWith('/library') || p.startsWith('/ncert') },
  { label: 'Analysis', href: '/analysis', icon: BarChart3 },
  { label: 'Profile', href: '/profile', icon: User },
  { label: 'Settings', href: '/settings', icon: Settings },
];

const EXAM_OPTIONS: { value: StreamType; label: string }[] = [
  { value: 'JEE', label: 'JEE' },
  { value: 'NEET', label: 'NEET' },
  { value: 'Both', label: 'JEE + NEET' },
  { value: 'Foundation', label: 'Foundation' },
];

function isChapterLikePath(pathname: string) {
  if (pathname.startsWith('/reader')) return true;
  const parts = pathname.split('/').filter(Boolean);
  // /notes/:track/:subject/:chapterSlug
  if (parts[0] === 'notes' && parts.length >= 4) return true;
  return false;
}

function isActive(pathname: string, item: NavItem) {
  if (item.match) return item.match(pathname);
  return pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href + '/'));
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, initialized, profile: authProfile } = useAuth();
  const { profile, updateProfile } = useStudyStore();
  const [manualCollapsed, setManualCollapsed] = useState(false);

  const chapterMode = isChapterLikePath(pathname);
  const collapsed = chapterMode || manualCollapsed;
  const displayName = authProfile?.full_name?.split(' ')[0] || (profile.name && profile.name !== 'Student' ? profile.name : '') || user?.email?.split('@')[0] || 'there';
  const pageLabel = useMemo(() => NAV_ITEMS.find((i) => isActive(pathname, i))?.label ?? 'Study', [pathname]);

  return (
    <div className="min-h-dvh" style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}>
      <div className="flex min-h-dvh">
        {/* Desktop sidebar */}
        <aside
          className="hidden md:flex md:flex-col md:sticky md:top-0 md:h-dvh border-r shrink-0 transition-[width] duration-150"
          style={{ width: collapsed ? 72 : 252, borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-bg)' }}
        >
          <div className="h-16 flex items-center justify-between px-4 border-b" style={{ borderColor: 'var(--border-1)' }}>
            <Link href="/dashboard" className="flex items-center gap-2 min-w-0" aria-label="CrazyLearners home">
              <Logo size="sm" withText={!collapsed} subtitle="" />
            </Link>
            {!chapterMode && (
              <button
                type="button"
                onClick={() => setManualCollapsed((v) => !v)}
                className="p-2 rounded-lg hover:bg-[var(--surface-hover)]"
                style={{ color: 'var(--text-3)' }}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-expanded={!collapsed}
              >
                {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
              </button>
            )}
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors"
                  style={{
                    color: active ? 'var(--brand)' : 'var(--text-2)',
                    backgroundColor: active ? 'var(--brand-soft)' : 'transparent',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                  }}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="p-3 border-t space-y-2" style={{ borderColor: 'var(--border-1)' }}>
            {initialized && !user && (
              <Link
                href={`/login?next=${encodeURIComponent(pathname)}`}
                title={collapsed ? 'Sign in' : undefined}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--brand-soft)]"
                style={{
                  color: 'var(--brand)',
                  backgroundColor: collapsed ? 'transparent' : 'var(--brand-soft)',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                }}
              >
                <LogIn className="w-[18px] h-[18px] shrink-0" />
                {!collapsed && <span className="truncate">Sign in to sync</span>}
              </Link>
            )}
            {!collapsed ? (
              <div className="rounded-xl border px-3 py-3" style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-card)' }}>
                <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-4)' }}>Exam focus</p>
                <p className="mt-1 text-sm font-medium" style={{ color: 'var(--text-1)' }}>{profile.stream} · {profile.targetYear}</p>
              </div>
            ) : (
              <div className="flex justify-center" title={`${profile.stream} · ${profile.targetYear}`}>
                <GraduationCap className="w-4 h-4" style={{ color: 'var(--text-3)' }} />
              </div>
            )}
          </div>
        </aside>

        {/* Main area */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header className="sticky top-0 z-40 border-b" style={{ backgroundColor: 'var(--surface-nav)', borderColor: 'var(--border-1)', backdropFilter: 'blur(10px)' }}>
            <div className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
              <div className="min-w-0 flex items-center gap-3">
                <div className="md:hidden">
                  <Logo size="sm" withText={false} subtitle="" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-semibold truncate" style={{ color: 'var(--text-1)' }}>
                    Hi, {displayName}
                  </p>
                  <p className="hidden sm:block text-xs truncate" style={{ color: 'var(--text-3)' }}>
                    {pageLabel} · Keep it simple. Practice daily.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <label className="flex items-center gap-2 rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-card)' }}>
                  <span className="hidden sm:inline text-xs font-medium" style={{ color: 'var(--text-3)' }}>Exam</span>
                  <select
                    value={profile.stream}
                    onChange={(e) => updateProfile({ stream: e.target.value as StreamType })}
                    className="bg-transparent text-sm font-medium outline-none cursor-pointer min-w-0"
                    style={{ color: 'var(--text-1)' }}
                    aria-label="Switch exam"
                  >
                    {EXAM_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} style={{ color: '#111', background: '#fff' }}>{opt.label}</option>
                    ))}
                  </select>
                </label>
                {initialized && !user && (
                  <Link
                    href={`/login?next=${encodeURIComponent(pathname)}`}
                    className="inline-flex items-center justify-center gap-1.5 btn btn-secondary text-xs py-2 px-2.5 sm:px-3"
                    aria-label="Sign in"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Sign in</span>
                  </Link>
                )}
                <ThemeToggle />
              </div>
            </div>
          </header>

          <div className="flex-1 pb-24 md:pb-0">
            {children}
          </div>
        </div>
      </div>

      {/* Mobile bottom bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2"
        style={{ backgroundColor: 'var(--surface-nav)', borderColor: 'var(--border-1)', backdropFilter: 'blur(10px)' }}
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.filter((i) => ['Home', 'Practice (PYQs)', 'Tests', 'Notebooks', 'Analysis'].includes(i.label)).map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className="flex flex-col items-center justify-center gap-1 rounded-xl py-2 min-h-[52px]"
                style={{ color: active ? 'var(--brand)' : 'var(--text-3)', backgroundColor: active ? 'var(--brand-soft)' : 'transparent' }}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium leading-none">{item.label === 'Practice (PYQs)' ? 'Practice' : item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
