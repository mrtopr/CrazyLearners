'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  BookOpenCheck,
  FileText,
  Library,
  MonitorCheck,
  LayoutDashboard,
  CalendarCheck,
  BookMarked,
  BrainCircuit,
  Megaphone,
  PlaySquare,
  Send,
  Menu,
  X,
  Settings,
  GraduationCap,
  Crown,
  ChevronRight,
  LogIn,
  User,
} from 'lucide-react';
import { Logo } from './Logo';
import { BackButton } from './BackButton';
import { ThemeToggle } from './ThemeToggle';
import { SearchCommand } from './SearchCommand';
import { LiveAnnouncementStrip } from './LiveAnnouncementStrip';
import { useAuth } from '@/lib/auth-context';

const PRIMARY_NAV = [
  { label: 'Study Desk', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Notes', href: '/notes', icon: BookOpen },
  { label: 'NCERT', href: '/ncert', icon: BookOpenCheck },
  { label: 'PYQ Bank', href: '/pyqs', icon: FileText },
  { label: 'CBT Mock', href: '/cbt', icon: MonitorCheck },
  { label: 'Library', href: '/library', icon: Library },
  { label: 'Planner', href: '/planner', icon: CalendarCheck },
  { label: 'Exams', href: '/exams', icon: GraduationCap },
  { label: 'Blog', href: '/blog', icon: BookMarked },
  { label: 'Premium', href: '/premium', icon: Crown },
];

const SECONDARY_NAV = [
  { label: 'Doubt Solver', href: '/doubts', icon: BrainCircuit },
  { label: 'NTA Notices', href: '/announcements', icon: Megaphone },
  { label: 'YouTube Hub', href: '/youtube', icon: PlaySquare },
  { label: 'Telegram Hub', href: '/telegram', icon: Send },
  { label: 'Preferences', href: '/settings', icon: Settings },
];

export function SiteHeader({ showBulletin = true }: { showBulletin?: boolean }) {
  const pathname = usePathname();
  const { user, initialized } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(href + '/'));

  return (
    <>
      {showBulletin && <LiveAnnouncementStrip />}
      <header className="surface-nav sticky top-0 z-50">
        <div className="page-container">
          <div className="flex items-center justify-between h-16 gap-3">
            <div className="flex items-center gap-2.5 shrink-0">
              <BackButton />
              <Link href="/" className="shrink-0" aria-label="CrazyLearners Home">
                <Logo size="md" subtitle="JEE · NEET · Class 9–12" hideTextOnSmall />
              </Link>
            </div>

            <nav className="hidden 2xl:flex items-center gap-0.5" aria-label="Primary navigation">
              {PRIMARY_NAV.map(({ label, href, icon: Icon }) => {
                const active = isActive(href);
                if (href === '/premium') {
                  return (
                    <Link
                      key={href}
                      href={href}
                      className="premium-sheen ml-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-bold whitespace-nowrap transition-transform hover:-translate-y-px"
                      style={{
                        background: 'linear-gradient(92deg, #92400E, #D97706 55%, #F59E0B)',
                        color: '#FFF7E0',
                        boxShadow: active ? undefined : '0 4px 14px -6px rgba(217, 119, 6, 0.55)',
                      }}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>Premium</span>
                      <span className="rounded-full bg-white/20 px-1.5 py-px text-[9px] font-bold tracking-wide uppercase">
                        Soon
                      </span>
                    </Link>
                  );
                }
                return (
                  <Link
                    key={href}
                    href={href}
                    className="px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap hover:bg-[var(--surface-inset)]"
                    style={{
                      color: active ? 'var(--brand)' : 'var(--text-2)',
                      backgroundColor: active ? 'var(--brand-soft)' : 'transparent',
                    }}
                  >
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <SearchCommand />
              <ThemeToggle />

              {initialized &&
                (user ? (
                  <Link
                    href="/profile"
                    className="inline-flex items-center justify-center gap-1.5 btn btn-secondary text-xs py-2 px-2.5 sm:px-3.5"
                    aria-label="Your account"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Account</span>
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center gap-1.5 btn btn-secondary text-xs py-2 px-2.5 sm:px-3.5"
                    aria-label="Sign in"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Sign in</span>
                  </Link>
                ))}

              <Link
                href="/doubts"
                className="hidden lg:inline-flex btn btn-primary text-xs py-2 px-3.5"
              >
                <BrainCircuit className="w-3.5 h-3.5" />
                Ask Doubt
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen((o) => !o)}
                className="2xl:hidden h-9 px-2.5 rounded-lg border flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                style={{
                  borderColor: 'var(--border-2)',
                  backgroundColor: 'var(--surface-card)',
                  color: 'var(--text-1)',
                }}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                <span className="hidden sm:inline text-xs font-bold">{mobileOpen ? 'Close' : 'Menu'}</span>
              </button>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <div
            className="2xl:hidden border-t"
            style={{
              borderColor: 'var(--border-1)',
              backgroundColor: 'var(--surface-card)',
            }}
          >
            <div className="page-container py-4 space-y-4">
              {initialized && !user && (
                <Link
                  href="/login"
                  className="btn btn-primary w-full py-2.5 text-sm"
                >
                  <LogIn className="w-4 h-4" />
                  Sign in or create an account
                </Link>
              )}
              <Link
                href="/premium"
                className="premium-sheen flex items-center gap-3 rounded-2xl border px-4 py-3.5"
                style={{
                  background: 'linear-gradient(92deg, #18181B 0%, #33270A 60%, #4A3608 100%)',
                  borderColor: 'rgba(245, 158, 11, 0.45)',
                }}
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                  style={{ background: 'linear-gradient(135deg, #F59E0B, #B45309)', color: '#FFF7E0' }}
                >
                  <Crown className="h-4.5 w-4.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold" style={{ color: '#FFFBEB' }}>CrazyLearners Premium</span>
                  <span className="block text-[11px]" style={{ color: 'rgba(253, 230, 138, 0.75)' }}>
                    Launching soon · founding waitlist open
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0" style={{ color: '#FCD34D' }} />
              </Link>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-4)' }}>
                  Study Workspace
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {PRIMARY_NAV.filter((n) => n.href !== '/premium').map(({ label, href, icon: Icon }) => {
                    const active = isActive(href);
                    return (
                      <Link
                        key={href}
                        href={href}
                        className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors"
                        style={{
                          color: active ? 'var(--brand)' : 'var(--text-2)',
                          backgroundColor: active ? 'var(--brand-soft)' : 'var(--surface-inset)',
                        }}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-4)' }}>
                  Resources &amp; Community
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {SECONDARY_NAV.map(({ label, href, icon: Icon }) => {
                    const active = isActive(href);
                    return (
                      <Link
                        key={href}
                        href={href}
                        className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors"
                        style={{
                          color: active ? 'var(--brand)' : 'var(--text-2)',
                          backgroundColor: active ? 'var(--brand-soft)' : 'transparent',
                        }}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
