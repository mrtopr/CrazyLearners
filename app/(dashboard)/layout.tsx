'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  BookOpenCheck,
  FileText,
  MonitorCheck,
  LayoutDashboard,
} from 'lucide-react';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';

const MOBILE_DOCK = [
  { label: 'Desk', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Notes', href: '/notes', icon: BookOpen },
  { label: 'PYQs', href: '/pyqs', icon: FileText },
  { label: 'CBT', href: '/cbt', icon: MonitorCheck },
  { label: 'NCERT', href: '/ncert', icon: BookOpenCheck },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-dvh flex flex-col" style={{ backgroundColor: 'var(--surface-bg)' }}>
      <SiteHeader showBulletin={false} />

      <main className="flex-1">{children}</main>

      <SiteFooter />

      {/* Mobile Study Dock */}
      <nav
        className="lg:hidden fixed bottom-3 left-3 right-3 h-14 rounded-2xl z-[60] flex items-center justify-around px-2 border"
        style={{
          backgroundColor: 'var(--surface-nav)',
          backdropFilter: 'blur(12px)',
          borderColor: 'var(--border-2)',
          boxShadow: 'var(--shadow-pop)',
        }}
        aria-label="Mobile quick navigation"
      >
        {MOBILE_DOCK.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center justify-center relative px-3 py-1.5 rounded-lg"
              style={{ color: active ? 'var(--brand)' : 'var(--text-3)' }}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="text-[10px] font-bold tracking-tight">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="h-20 lg:hidden" />
    </div>
  );
}
