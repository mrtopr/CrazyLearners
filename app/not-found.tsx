import Link from 'next/link';
import { Home, FileText, BookOpenCheck, Megaphone } from 'lucide-react';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';

export default function NotFound() {
  return (
    <div className="min-h-dvh flex flex-col" style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}>
      <SiteHeader showBulletin={false} />
      <main className="flex-1 flex items-center justify-center px-4 py-20 text-center">
        <div className="max-w-md space-y-6">
          <p className="font-mono-tabular text-6xl font-bold" style={{ color: 'var(--brand)' }}>
            404
          </p>
          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl" style={{ color: 'var(--text-1)' }}>
              Page not found in syllabus
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
              The route you requested has moved or does not exist. Jump back to your Study Desk or browse NCERT and PYQ resources.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/dashboard" className="btn btn-primary text-xs px-5 py-2.5">
              <Home className="w-4 h-4" />
              Study Desk
            </Link>
            <Link href="/pyqs" className="btn btn-secondary text-xs px-5 py-2.5">
              <FileText className="w-4 h-4" />
              Browse PYQs
            </Link>
          </div>

          <div className="pt-4 flex items-center justify-center gap-6 text-xs font-semibold" style={{ color: 'var(--text-3)' }}>
            <Link href="/ncert" className="inline-flex items-center gap-1.5 hover:underline">
              <BookOpenCheck className="w-3.5 h-3.5" /> NCERT Hub
            </Link>
            <Link href="/announcements" className="inline-flex items-center gap-1.5 hover:underline">
              <Megaphone className="w-3.5 h-3.5" /> NTA Notices
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
