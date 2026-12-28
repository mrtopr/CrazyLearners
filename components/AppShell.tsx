'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  BookOpen,
  BarChart3,
  FlaskConical,
  Home,
  Library,
  LogOut,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Timer,
  User,
  GraduationCap,
  LogIn,
  type LucideIcon,
} from 'lucide-react';
import { Logo } from '@/app/components/Logo';
import { ThemeToggle } from '@/app/components/ThemeToggle';
import { FloatingFocusTimer } from '@/app/components/FocusTimer';
import { NotificationBell } from '@/components/NotificationBell';
import { useAuth } from '@/lib/auth-context';
import { useStudyStore, type StreamType } from '@/lib/study-store';

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  match?: (pathname: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/dashboard', icon: Home },
  { label: 'Practice (PYQs)', href: '/pyqs', icon: BookOpen, match: (p) => p.startsWith('/practice') || p.startsWith('/pyqs') },
  { label: 'Tests', href: '/cbt', icon: FlaskConical, match: (p) => p.startsWith('/cbt') },
  { label: 'Focus Room', href: '/focus', icon: Timer, match: (p) => p.startsWith('/focus') },
  { label: 'Notebooks', href: '/notebooks', icon: NotebookPen, match: (p) => p.startsWith('/notebooks') || p.startsWith('/bookmarks') || p.startsWith('/review-mistakes') },
  { label: 'Resources', href: '/library', icon: Library, match: (p) => p.startsWith('/resources') || p.startsWith('/library') || p.startsWith('/ncert') },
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
  const router = useRouter();
  const { user, initialized, profile: authProfile, signOut } = useAuth();
  const { profile, updateProfile } = useStudyStore();
  const [manualCollapsed, setManualCollapsed] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
    router.refresh();
  };

  const chapterMode = isChapterLikePath(pathname);
  const collapsed = chapterMode || manualCollapsed;
  const displayName = authProfile?.full_name?.split(' ')[0] || (profile.name && profile.name !== 'Student' ? profile.name : '') || user?.email?.split('@')[0] || 'there';
  const avatarInitial = displayName.charAt(0).toUpperCase();
  const pageLabel = useMemo(() => NAV_ITEMS.find((i) => isActive(pathname, i))?.label ?? 'Study', [pathname]);

  return (
    <div className="min-h-dvh app-bg" style={{ color: 'var(--text-1)' }}>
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
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                title={collapsed ? 'Sign out' : undefined}
                aria-label="Sign out"
                className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--surface-hover)] cursor-pointer"
                style={{ color: 'var(--text-2)', justifyContent: collapsed ? 'center' : 'flex-start' }}
              >
                <LogOut className="w-[18px] h-[18px] shrink-0" />
                {!collapsed && <span className="truncate">Sign out</span>}
              </button>
            )}
          </div>
        </aside>

        {/* Main area */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header
            className="sticky top-0 z-40 border-b"
            style={{
              backgroundColor: 'var(--surface-nav)',
              borderColor: 'var(--border-1)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
            }}
          >
            {/* Mobile top bar — compact logo, exam pill, sign in, theme, avatar */}
            <div className="md:hidden h-14 px-4 flex items-center justify-between gap-2">
              <Link href="/dashboard" className="flex items-center min-w-0" aria-label="CrazyLearners home">
                <Logo size="sm" subtitle="" hideTextOnSmall />
              </Link>
              <div className="flex items-center gap-1.5 shrink-0">
                <label
                  className="flex items-center rounded-full border px-2.5 py-1.5"
                  style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-card)' }}
                >
                  <span className="sr-only">Switch exam</span>
                  <select
                    value={profile.stream}
                    onChange={(e) => updateProfile({ stream: e.target.value as StreamType })}
                    className="bg-transparent text-xs font-semibold outline-none cursor-pointer"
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
                    className="w-9 h-9 rounded-full flex items-center justify-center border"
                    style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-card)', color: 'var(--brand)' }}
                    aria-label="Sign in"
                  >
                    <LogIn className="w-4 h-4" />
                  </Link>
                )}
                <NotificationBell toastVariant="mobile" />
                <ThemeToggle />
                <Link
                  href="/profile"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border shrink-0"
                  style={{
                    background: 'linear-gradient(135deg, var(--pastel-blue), var(--pastel-violet))',
                    borderColor: 'var(--border-1)',
                    color: 'var(--pastel-violet-ink)',
                  }}
                  aria-label="Your profile"
                >
                  {avatarInitial}
                </Link>
                {user && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-9 h-9 rounded-full flex items-center justify-center border shrink-0"
                    style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-card)', color: 'var(--text-2)' }}
                    aria-label="Sign out"
                    title="Sign out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Desktop header */}
            <div className="hidden md:flex h-16 px-6 lg:px-8 items-center justify-between gap-4">
              <div className="min-w-0 flex items-center gap-3">
                <div className="min-w-0">
                  <p className="text-base font-semibold truncate" style={{ color: 'var(--text-1)' }}>
                    Hi, {displayName}
                  </p>
                  <p className="text-xs truncate" style={{ color: 'var(--text-3)' }}>
                    {pageLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-card)' }}>
                  <span className="text-xs font-medium" style={{ color: 'var(--text-3)' }}>Exam</span>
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
                    className="inline-flex items-center justify-center gap-1.5 btn btn-secondary text-xs py-2 px-3"
                    aria-label="Sign in"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Sign in
                  </Link>
                )}
                <NotificationBell toastVariant="desktop" />
                <ThemeToggle />
                {user && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center justify-center gap-1.5 btn btn-secondary text-xs py-2 px-3"
                    aria-label="Sign out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign out</span>
                  </button>
                )}
              </div>
            </div>
          </header>

          <div className="flex-1 pb-32 md:pb-0">
            {children}
          </div>
        </div>
      </div>

      <FloatingFocusTimer />

      {/* Mobile bottom bar — floating rounded tab bar */}
      <nav
        className="md:hidden fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] pointer-events-none"
        aria-label="Mobile navigation"
      >
        <div
          className="pointer-events-auto mx-auto max-w-md rounded-[28px] border px-1.5 py-1.5 flex items-center gap-0.5"
          style={{
            backgroundColor: 'var(--surface-card)',
            borderColor: 'var(--border-1)',
            boxShadow: '0 14px 34px -12px rgba(30, 41, 82, 0.28), 0 2px 6px rgba(30, 41, 82, 0.06)',
          }}
        >
          {NAV_ITEMS.filter((i) => ['Home', 'Practice (PYQs)', 'Tests', 'Notebooks', 'Analysis'].includes(i.label)).map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className="flex-1 flex flex-col items-center justify-center gap-0.5 rounded-[20px] py-2 min-h-[52px] transition-colors"
                style={{
                  color: active ? 'var(--brand)' : 'var(--text-3)',
                  backgroundColor: active ? 'var(--brand-soft)' : 'transparent',
                }}
              >
                <Icon className="w-[21px] h-[21px]" strokeWidth={active ? 2.4 : 1.9} />
                <span className="text-[10px] font-semibold leading-none">
                  {item.label === 'Practice (PYQs)' ? 'Practice' : item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
