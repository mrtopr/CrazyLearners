import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BrainCircuit,
  Check,
  Crown,
  Download,
  FileText,
  Minus,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Video,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { BackPill } from '../components/BackButton';
import { PremiumWaitlist } from './PremiumWaitlist';

export const metadata: Metadata = {
  title: 'Premium — Launching Soon',
  description:
    'CrazyLearners Premium is launching soon: unlimited AI deep analysis, adaptive mocks, topper handouts, offline packs and rank analytics. Join the founding waitlist — the free plan stays free forever.',
};

interface PremiumFeature {
  icon: LucideIcon;
  title: string;
  desc: string;
}

const FEATURES: PremiumFeature[] = [
  {
    icon: Sparkles,
    title: 'Unlimited AI Deep Analysis',
    desc: 'An AI report after every single mock — subject and chapter gaps, time-sink map, mistake patterns and a personalised revision plan for your next study session.',
  },
  {
    icon: Target,
    title: 'Adaptive Mock Engine',
    desc: 'Tests auto-built from your weakest chapters and mixing in past-year questions at the right difficulty, with a percentile predictor against previous cutoffs.',
  },
  {
    icon: FileText,
    title: 'Topper Handouts & Formula Sheets',
    desc: 'Print-ready handouts for every chapter — diagram-first revision sheets, condensed formulas and NCERT trap lists you can revise anywhere on paper.',
  },
  {
    icon: BrainCircuit,
    title: 'Priority Doubt Solver',
    desc: 'Instant step-by-step AI explanations for any Physics, Chemistry, Maths or Biology doubt, with a priority queue so answers never wait in peak hours.',
  },
  {
    icon: TrendingUp,
    title: 'Rank Analytics Dashboard',
    desc: 'Long-term trends across all your attempts — accuracy curves, pace improvement, streaks and a weekly progress report you can share with parents.',
  },
  {
    icon: Download,
    title: 'Offline Study Packs',
    desc: 'One-tap downloadable packs of notes, PYQ PDFs and flashcards per chapter — revise on the bus, at a relative’s place, or anywhere without network.',
  },
  {
    icon: Video,
    title: 'Live Revision Marathons',
    desc: 'Weekly live ranker sessions and chapter marathons announced on Telegram and YouTube — solve top-weightage problems live with the community.',
  },
  {
    icon: Zap,
    title: 'Focus Mode, Zero Noise',
    desc: 'A distraction-free reader, synced focus timer and cross-device progress — premium members study in a clean window with nothing competing for attention.',
  },
];

const COMPARISON: { label: string; free: string; premium: string }[] = [
  { label: 'Chapter notes, NCERT books & PYQ bank', free: 'Included', premium: 'Included' },
  { label: 'Full CBT papers with local test history', free: 'Included', premium: 'Included' },
  { label: 'Instant score & pace report', free: 'Included', premium: 'Included' },
  { label: 'AI deep-analysis narrative & revision plan', free: 'Limited', premium: 'Unlimited' },
  { label: 'Adaptive mocks from your weak chapters', free: '—', premium: 'Included' },
  { label: 'Percentile predictor vs past cutoffs', free: '—', premium: 'Included' },
  { label: 'Printable handouts for every chapter', free: 'Formula sheets', premium: 'Full packs' },
  { label: 'Offline downloads (notes, PYQs, flashcards)', free: '—', premium: 'Included' },
  { label: 'Long-term rank analytics & weekly reports', free: '—', premium: 'Included' },
  { label: 'Priority doubt answers, live marathons', free: '—', premium: 'Included' },
];

const FAQS: { q: string; a: string }[] = [
  {
    q: 'When does Premium launch?',
    a: 'Batch 01 opens soon. Waitlist members are invited first, in the order they joined, and the public launch date will be announced on our Telegram channel and on this page.',
  },
  {
    q: 'Will the free plan go away?',
    a: 'No. Notes, NCERT books, the PYQ bank, full CBT papers and instant analysis stay free forever. Premium adds depth on top — unlimited AI analysis, adaptive tests, offline packs and analytics.',
  },
  {
    q: 'What will Premium cost?',
    a: 'Pricing is announced at launch. The founding waitlist locks the lowest launch price for life — joining the waitlist today costs ₹0 and asks for no payment details.',
  },
  {
    q: 'How will I know when my invite opens?',
    a: 'Watch the main Telegram channel (@xCrazyLearners — backup: @RoyalBenchers) and revisit this page — your waitlist confirmation is saved on this device, and Batch 01 invites open there first.',
  },
];

const GOLD = '#D97706';

function PremiumHeroCard() {
  return (
    <div className="relative mx-auto w-full max-w-sm pt-3 pb-5">
      <div
        aria-hidden
        className="absolute inset-x-3 top-5 bottom-2 rounded-3xl border"
        style={{
          background: 'linear-gradient(135deg, #292524, #451A03)',
          borderColor: 'rgba(245, 158, 11, 0.35)',
          transform: 'translateY(14px) rotate(4deg)',
          opacity: 0.6,
        }}
      />
      <div
        className="premium-float premium-sheen relative rounded-3xl border p-6 text-left"
        style={{
          background: 'linear-gradient(135deg, #1C1917 0%, #292524 45%, #451A03 100%)',
          borderColor: 'rgba(245, 158, 11, 0.55)',
          boxShadow: '0 32px 64px -20px rgba(0, 0, 0, 0.6)',
        }}
      >
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full"
              style={{ background: 'linear-gradient(135deg, #F59E0B, #B45309)', color: '#FFF7E0' }}
            >
              <Crown className="h-4 w-4" />
            </span>
            <span className="font-mono-tabular text-[10px] font-bold tracking-[0.22em] text-amber-100/80 uppercase">
              CrazyLearners
            </span>
          </span>
          <span className="font-mono-tabular text-[10px] font-bold tracking-[0.22em] text-amber-300 uppercase">
            Premium
          </span>
        </div>
        <div
          aria-hidden
          className="mt-7 h-8 w-11 rounded-md border border-amber-900/60"
          style={{ background: 'linear-gradient(135deg, #FDE68A, #D97706)' }}
        />
        <p className="font-mono-tabular mt-5 text-sm tracking-[0.3em] text-amber-50/90">
          ●●●● ●●●● ●●●● 2027
        </p>
        <div className="mt-6 flex items-end justify-between">
          <div>
            <p className="text-[9px] tracking-[0.2em] text-amber-200/60 uppercase">Member</p>
            <p className="text-sm font-semibold text-amber-50">Future Topper</p>
          </div>
          <div className="text-right">
            <p className="text-[9px] tracking-[0.2em] text-amber-200/60 uppercase">Batch</p>
            <p className="text-sm font-semibold text-amber-50">Founding 01</p>
          </div>
        </div>
      </div>
      <div
        className="premium-rise absolute -left-3 top-14 flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold shadow-lg sm:-left-8"
        style={{
          backgroundColor: 'var(--surface-card)',
          borderColor: 'rgba(245, 158, 11, 0.5)',
          color: GOLD,
          animationDelay: '350ms',
        }}
      >
        <Sparkles className="h-3.5 w-3.5" /> AI Deep Analysis
      </div>
      <div
        className="premium-rise absolute -right-2 bottom-8 flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold shadow-lg sm:-right-6"
        style={{
          backgroundColor: 'var(--surface-card)',
          borderColor: 'rgba(245, 158, 11, 0.5)',
          color: GOLD,
          animationDelay: '550ms',
        }}
      >
        <Target className="h-3.5 w-3.5" /> Adaptive Mocks
      </div>
    </div>
  );
}

export default function PremiumPage() {
  return (
    <div className="flex min-h-dvh flex-col" style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}>
      <SiteHeader showBulletin={false} />
      <main className="page-container w-full min-w-0 flex-1 space-y-10 py-8 sm:py-10">
        {/* ── Hero ── */}
        <section
          className="premium-sheen premium-rise relative overflow-hidden rounded-[28px] px-6 py-12 sm:px-10 sm:py-16"
          style={{
            backgroundImage:
              'radial-gradient(620px 320px at 88% -12%, rgba(245, 158, 11, 0.38), transparent 62%), radial-gradient(520px 280px at -12% 112%, rgba(217, 119, 6, 0.28), transparent 62%), linear-gradient(135deg, #1A1512 0%, #0C0A09 100%)',
            color: '#FFFBEB',
            boxShadow: '0 32px 64px -28px rgba(0, 0, 0, 0.55)',
          }}
        >
          <span aria-hidden className="premium-twinkle absolute left-[12%] top-[18%] h-1.5 w-1.5 rounded-full bg-amber-300" />
          <span aria-hidden className="premium-twinkle absolute left-[46%] top-[10%] h-1 w-1 rounded-full bg-amber-200" style={{ animationDelay: '0.9s' }} />
          <span aria-hidden className="premium-twinkle absolute right-[30%] top-[26%] h-1.5 w-1.5 rounded-full bg-amber-400" style={{ animationDelay: '1.7s' }} />
          <span aria-hidden className="premium-twinkle absolute left-[30%] bottom-[22%] h-1 w-1 rounded-full bg-amber-200" style={{ animationDelay: '2.3s' }} />

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-2">
            <div className="space-y-5 text-center lg:text-left">
              <span
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] uppercase"
                style={{ borderColor: 'rgba(245, 158, 11, 0.5)', backgroundColor: 'rgba(245, 158, 11, 0.12)', color: '#FCD34D' }}
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
                <Crown className="h-3.5 w-3.5" /> Premium · Launching Soon
              </span>
              <h1 className="font-display text-4xl leading-[1.08] text-balance sm:text-5xl">
                Your rank deserves <span className="premium-gold-text font-semibold italic">premium</span> preparation.
              </h1>
              <p className="mx-auto max-w-lg text-base leading-relaxed text-amber-50/75 lg:mx-0">
                The deepest layer of CrazyLearners — unlimited AI analysis after every mock,
                adaptive tests built from your weak chapters, topper handouts and offline packs.
                Batch 01 opens soon, and the founding waitlist is open now.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
                <a
                  href="#waitlist"
                  className="premium-sheen inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-[#FFF7E0] transition-transform hover:-translate-y-0.5"
                  style={{
                    background: 'linear-gradient(92deg, #92400E, #D97706 55%, #F59E0B)',
                    boxShadow: '0 14px 32px -10px rgba(217, 119, 6, 0.65)',
                  }}
                >
                  <Crown className="h-4 w-4" /> Join the founding waitlist
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#features"
                  className="inline-flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-bold text-amber-100 transition hover:bg-white/5"
                  style={{ borderColor: 'rgba(253, 230, 138, 0.35)' }}
                >
                  See premium features
                </a>
              </div>
              <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-amber-100/60 lg:justify-start">
                <span className="inline-flex items-center gap-1"><Check className="h-3.5 w-3.5 text-amber-400" /> Free plan stays free forever</span>
                <span className="inline-flex items-center gap-1"><Check className="h-3.5 w-3.5 text-amber-400" /> Founding price locked for life</span>
                <span className="inline-flex items-center gap-1"><Check className="h-3.5 w-3.5 text-amber-400" /> ₹0 today — no card needed</span>
              </p>
            </div>
            <PremiumHeroCard />
          </div>

          <div className="relative z-10 mt-12 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 text-center sm:grid-cols-4">
            {[
              ['577', 'chapter notes'],
              ['133', 'official CBT papers'],
              ['2,308', 'important questions'],
              ['8', 'premium features'],
            ].map(([num, label]) => (
              <div key={label}>
                <p className="font-mono-tabular premium-gold-text text-2xl font-bold sm:text-3xl">{num}</p>
                <p className="mt-0.5 text-[11px] tracking-wide text-amber-100/60 uppercase">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Free stays free ── */}
        <section className="surface-card premium-rise flex items-start gap-4 p-6" style={{ animationDelay: '120ms' }}>
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
            style={{ backgroundColor: 'var(--sage-soft)', color: 'var(--sage)' }}
          >
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-bold" style={{ color: 'var(--text-1)' }}>Everything free stays free — forever</h2>
            <p className="mt-1 max-w-3xl text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
              Premium never takes anything away. Every chapter note, NCERT book, PYQ bank set, CBT
              paper and instant report you use today remains free. Premium simply adds the
              most powerful layer on top for students who want every edge.
            </p>
          </div>
        </section>

        {/* ── Features ── */}
        <section id="features" className="scroll-mt-24 space-y-5">
          <div className="text-center">
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase" style={{ color: GOLD }}>Premium features</p>
            <h2 className="font-display mt-2 text-3xl sm:text-4xl" style={{ color: 'var(--text-1)' }}>
              Everything a topper’s prep demands
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
              Each feature below ships with Batch 01. Waitlist members get first access the
              moment their batch opens.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <article
                key={f.title}
                className="surface-card-interactive premium-rise group space-y-3 p-5"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="flex items-start justify-between">
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
                    style={{
                      background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(217, 119, 6, 0.1))',
                      color: GOLD,
                      border: '1px solid rgba(245, 158, 11, 0.35)',
                    }}
                  >
                    <f.icon className="h-5 w-5" />
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wide uppercase"
                    style={{ backgroundColor: 'rgba(245, 158, 11, 0.14)', color: '#B45309', border: '1px solid rgba(245, 158, 11, 0.35)' }}
                  >
                    At launch
                  </span>
                </div>
                <h3 className="font-bold" style={{ color: 'var(--text-1)' }}>{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>{f.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ── Comparison ── */}
        <section className="surface-card premium-rise overflow-hidden">
          <div className="border-b px-5 py-4 sm:px-6" style={{ borderColor: 'var(--border-1)' }}>
            <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>Free vs Premium</h2>
            <p className="text-xs" style={{ color: 'var(--text-3)' }}>The complete free plan today — and what Premium unlocks at launch.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr style={{ backgroundColor: 'var(--surface-inset)' }}>
                  <th className="px-5 py-3 font-semibold sm:px-6" style={{ color: 'var(--text-2)' }}>Feature</th>
                  <th className="px-5 py-3 font-semibold" style={{ color: 'var(--text-2)' }}>Free</th>
                  <th
                    className="px-5 py-3 font-bold text-[#FFF7E0]"
                    style={{ background: 'linear-gradient(92deg, #92400E, #D97706 60%, #F59E0B)' }}
                  >
                    <span className="inline-flex items-center gap-1.5"><Crown className="h-4 w-4" /> Premium</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row, i) => (
                  <tr key={row.label} style={{ backgroundColor: i % 2 === 0 ? 'transparent' : 'var(--surface-inset)' }}>
                    <td className="px-5 py-3 font-medium sm:px-6" style={{ color: 'var(--text-1)' }}>{row.label}</td>
                    <td className="px-5 py-3" style={{ color: 'var(--text-3)' }}>
                      <span className="inline-flex items-center gap-1.5">
                        {row.free === 'Included' ? (
                          <Check className="h-4 w-4" style={{ color: 'var(--sage)' }} />
                        ) : row.free === '—' ? (
                          <Minus className="h-4 w-4" style={{ color: 'var(--text-4)' }} />
                        ) : null}
                        {row.free}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-semibold" style={{ color: 'var(--text-1)' }}>
                      <span className="inline-flex items-center gap-1.5">
                        <Check className="h-4 w-4" style={{ color: GOLD }} />
                        {row.premium}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ── Pricing teaser ── */}
        <section
          className="premium-sheen premium-rise relative overflow-hidden rounded-[24px] px-6 py-10 text-center"
          style={{
            backgroundImage:
              'radial-gradient(500px 240px at 50% -40%, rgba(245, 158, 11, 0.4), transparent 65%), linear-gradient(135deg, #1A1512, #0C0A09)',
            color: '#FFFBEB',
          }}
        >
          <div className="relative z-10 mx-auto max-w-xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold tracking-[0.18em] uppercase" style={{ borderColor: 'rgba(245, 158, 11, 0.5)', color: '#FCD34D' }}>
              <Crown className="h-3.5 w-3.5" /> Founding-member pricing
            </span>
            <p className="font-display text-3xl">
              <span className="premium-gold-text font-semibold italic">₹0 today</span> — price revealed at launch
            </p>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-amber-50/70">
              Joining the waitlist costs nothing and locks the lowest Batch-01 price for life.
              When Premium opens, founding members keep their price forever — no renewals at
              the public rate.
            </p>
          </div>
        </section>

        {/* ── Waitlist ── */}
        <section id="waitlist" className="scroll-mt-24 space-y-5">
          <div className="text-center">
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase" style={{ color: GOLD }}>Founding waitlist</p>
            <h2 className="font-display mt-2 text-3xl sm:text-4xl" style={{ color: 'var(--text-1)' }}>
              Be first in Batch 01
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
              Reserve your invite in under a minute. No payment details, no spam — just first
              access when Premium opens.
            </p>
          </div>
          <div className="mx-auto max-w-2xl">
            <PremiumWaitlist />
          </div>
        </section>

        {/* ── FAQ ── */}
        <section className="mx-auto max-w-3xl space-y-3">
          <h2 className="text-center font-display text-2xl sm:text-3xl" style={{ color: 'var(--text-1)' }}>Questions</h2>
          {FAQS.map((f) => (
            <details key={f.q} className="surface-card group px-5 py-4">
              <summary className="cursor-pointer list-none text-sm font-bold marker:hidden" style={{ color: 'var(--text-1)' }}>
                {f.q}
              </summary>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>{f.a}</p>
            </details>
          ))}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-4">
            <BackPill fallback="/dashboard" />
            <Link href="/dashboard" className="btn btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs">
              Continue with the free plan <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
