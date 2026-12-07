import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';

export const metadata: Metadata = {
  title: 'Privacy Policy (DPDP Compliant)',
  description: 'How CrazyLearners handles local browser study storage and DPDP Act privacy commitments.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-dvh flex flex-col" style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}>
      <SiteHeader showBulletin={false} />
      <main className="flex-1 page-container py-12 md:py-16">
        <article className="prose-editorial mx-auto">
          <h1 className="font-display text-4xl mb-3" style={{ color: 'var(--text-1)' }}>Privacy Policy</h1>
          <p className="text-sm font-mono-tabular mb-8" style={{ color: 'var(--text-3)' }}>
            DPDP Act Aligned · CrazyLearners by Sachin Kumar
          </p>

          <h2>1. Local-First Student Data</h2>
          <p>
            CrazyLearners operates with zero mandatory registration. Your study bookmarks, daily queue, syllabus completion checkboxes, CBT mock scores, and doubt log are stored locally in your browser&apos;s storage (`localStorage`) on your own device.
          </p>

          <h2>2. Export &amp; Deletion Control</h2>
          <p>
            You can export a complete JSON copy of your study data or permanently erase it at any time from the <Link href="/settings" style={{ color: 'var(--brand)' }}>Settings</Link> page.
          </p>

          <h2>3. External Links</h2>
          <p>
            When you open external resources (such as ncert.nic.in PDFs, YouTube channels, Telegram groups, or Amazon book links), those services operate under their own respective privacy policies.
          </p>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
