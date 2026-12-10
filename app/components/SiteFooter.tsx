import Link from 'next/link';
import { Send, PlaySquare, ExternalLink, ShieldCheck, Crown } from 'lucide-react';
import { Logo } from './Logo';

export function SiteFooter() {
  return (
    <footer
      className="border-t mt-auto"
      style={{
        backgroundColor: 'var(--surface-inset)',
        borderColor: 'var(--border-1)',
      }}
    >
      <div className="page-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <Logo size="md" subtitle="Verified JEE & NEET Command Center" />
            <p className="text-sm leading-relaxed max-w-sm" style={{ color: 'var(--text-3)' }}>
              Free, legally compliant NCERT textbooks, past year question papers, NTA-style CBT mock tests, and curated study roadmaps for Classes 9–12.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="https://t.me/xCrazyLearners"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary text-xs py-2 px-3"
              >
                <Send className="w-3.5 h-3.5" />
                Telegram @xCrazyLearners
              </a>
              <a
                href="https://t.me/RoyalBenchers"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost text-xs py-2 px-3"
                title="Backup channel"
              >
                <Send className="w-3.5 h-3.5" />
                Backup @RoyalBenchers
              </a>
              <a
                href="https://youtube.com/@CrazyLearnersofficial"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary text-xs py-2 px-3"
              >
                <PlaySquare className="w-3.5 h-3.5" />
                YouTube
              </a>
              <a
                href="https://linktr.ee/mrtopr"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost text-xs py-2 px-3"
              >
                All Links
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-1)' }}>
              Practice
            </h3>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--text-3)' }}>
              <li><Link href="/dashboard" className="hover:underline">Study Desk</Link></li>
              <li><Link href="/cbt" className="hover:underline">CBT Simulator</Link></li>
              <li><Link href="/pyqs" className="hover:underline">PYQ Bank</Link></li>
              <li><Link href="/planner" className="hover:underline">Syllabus Planner</Link></li>
              <li><Link href="/doubts" className="hover:underline">Doubt Solver</Link></li>
              <li>
                <Link href="/premium" className="inline-flex items-center gap-1.5 font-semibold hover:underline" style={{ color: 'var(--amber)' }}>
                  <Crown className="h-3.5 w-3.5 shrink-0" /> Premium — Soon
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-1)' }}>
              Resources
            </h3>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--text-3)' }}>
              <li><Link href="/ncert" className="hover:underline">NCERT Hub</Link></li>
              <li><Link href="/library" className="hover:underline">Books &amp; Notes</Link></li>
              <li><Link href="/blog" className="hover:underline">Study Blog</Link></li>
              <li><Link href="/announcements" className="hover:underline">NTA Notices</Link></li>
              <li><Link href="/youtube" className="hover:underline">YouTube Hub</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-1)' }}>
              Official Sources
            </h3>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--text-3)' }}>
              <li>
                <a href="https://ncert.nic.in/textbook.php" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  NCERT Official <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://nta.ac.in" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  NTA Portal <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://jeemain.nta.ac.in" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  JEE Main Portal <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <Link href="/telegram" className="hover:underline">CrazyLearners Network</Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="mt-10 pt-6 border-t flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs"
          style={{ borderColor: 'var(--border-1)', color: 'var(--text-3)' }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold" style={{ color: 'var(--text-2)' }}>
              © 2026 CrazyLearners by Sachin Kumar
            </span>
            <span className="inline-flex items-center gap-1" style={{ color: 'var(--sage)' }}>
              <ShieldCheck className="w-3.5 h-3.5" />
              Educational &amp; Verified Links
            </span>
          </div>
          <div className="flex items-center gap-5 font-medium">
            <Link href="/profile" className="hover:underline">Profile</Link>
            <Link href="/settings" className="hover:underline">Settings</Link>
            <Link href="/terms" className="hover:underline">Terms</Link>
            <Link href="/privacy" className="hover:underline">Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
