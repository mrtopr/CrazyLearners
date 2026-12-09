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
} from 'lucide-react';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { SearchCommand } from './SearchCommand';
import { LiveAnnouncementStrip } from './LiveAnnouncementStrip';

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
            <Link href="/" className="shrink-0" aria-label="CrazyLearners Home">
              <Logo size="md" subtitle="JEE · NEET · Class 9–12" />
            </Link>

            <nav className="hidden xl:flex items-center gap-0.5" aria-label="Primary navigation">
              {PRIMARY_NAV.map(({ label, href }) => {
                const active = isActive(href);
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

              <Link
                href="/doubts"
                className="hidden sm:inline-flex btn btn-primary text-xs py-2 px-3.5"
              >
                <BrainCircuit className="w-3.5 h-3.5" />
                Ask Doubt
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen((o) => !o)}
                className="xl:hidden w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                style={{
                  borderColor: 'var(--border-2)',
                  backgroundColor: 'var(--surface-card)',
                  color: 'var(--text-1)',
                }}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <div
            className="xl:hidden border-t"
            style={{
              borderColor: 'var(--border-1)',
              backgroundColor: 'var(--surface-card)',
            }}
          >
            <div className="page-container py-4 space-y-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-4)' }}>
                  Study Workspace
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {PRIMARY_NAV.map(({ label, href, icon: Icon }) => {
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
