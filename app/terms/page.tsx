import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Educational usage terms and external source attribution policy for CrazyLearners.',
};

export default function TermsPage() {
  return (
    <div className="min-h-dvh flex flex-col" style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}>
      <SiteHeader showBulletin={false} />
      <main className="flex-1 page-container py-12 md:py-16">
        <article className="prose-editorial mx-auto">
          <h1 className="font-display text-4xl mb-3" style={{ color: 'var(--text-1)' }}>Terms of Service</h1>
          <p className="text-sm font-mono-tabular mb-8" style={{ color: 'var(--text-3)' }}>
            Effective 2026 · CrazyLearners by Sachin Kumar
          </p>

          <h2>1. Educational Purpose &amp; External Portals</h2>
          <p>
            CrazyLearners aggregates links to official government portals (ncert.nic.in, nta.ac.in, jeemain.nta.ac.in, neet.nta.nic.in), public YouTube educator channels, and legally accessible past-year archives solely for educational reference.
          </p>

          <h2>2. Copyright &amp; Content Attribution</h2>
          <p>
            We do not host or redistribute copyrighted commercial coaching modules. All NCERT textbooks and official exam circulars remain the intellectual property of their respective publishing authorities. Original summary notes and roadmaps carry CrazyLearners attribution.
          </p>

          <h2>3. Official Verification Disclaimer</h2>
          <p>
            While we sync notices from official NTA sources, students must always verify exam dates, admit cards, and eligibility bulletins directly on the official NTA or CBSE portals before taking action.
          </p>

          <p className="pt-4">
            <Link href="/dashboard" className="font-semibold underline" style={{ color: 'var(--brand)' }}>
              Return to Study Desk →
            </Link>
          </p>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
