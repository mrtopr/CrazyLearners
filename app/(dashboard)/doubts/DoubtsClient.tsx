'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Send,
  BrainCircuit,
  ShieldCheck,
  ArrowRight,
  BookOpenCheck,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { useStudyStore } from '@/lib/study-store';
import { DoubtAnswerSkeleton } from '@/app/components/Loaders';

const KNOWLEDGE_BASE: { keywords: string[]; subject: string; chapter: string; answer: string; pyqTitle: string }[] = [
  {
    keywords: ['center of mass', 'hemisphere', 'com'],
    subject: 'Physics',
    chapter: 'System of Particles & Rotational Motion',
    answer:
      'For a uniform solid hemisphere of radius R, the center of mass lies along the axis of symmetry at distance 3R/8 from the flat base center. For a hollow hemispherical shell, it lies at R/2 from the base.',
    pyqTitle: 'JEE Main: Moment of Inertia & COM PYQ Drills',
  },
  {
    keywords: ['photoelectric', 'work function', 'threshold', 'einstein'],
    subject: 'Physics',
    chapter: 'Dual Nature of Radiation & Matter',
    answer:
      'Einstein’s photoelectric equation states hν = Φ₀ + K_max, where Φ₀ = hc/λ₀ is the work function. Using hc ≈ 1240 eV·nm, threshold wavelength λ₀ = 1240 / Φ₀(eV) nm. Increasing intensity increases photocurrent, not stopping potential.',
    pyqTitle: 'JEE Main 2023: Photoelectric Threshold Wavelength',
  },
  {
    keywords: ['ph', 'hcl', '10^-8', 'equilibrium', 'molarity'],
    subject: 'Chemistry',
    chapter: 'Ionic Equilibrium',
    answer:
      'For dilute strong acids around 10^-7 or 10^-8 M, water auto-ionization ([H+] = 10^-7 M) cannot be ignored. Solving [H+]^2 - C[H+] - 10^-14 = 0 gives [H+] ≈ 1.05 × 10^-7 M, so pH ≈ 6.98 (always < 7 for an acid).',
    pyqTitle: 'JEE Main 2023: Dilute Acid pH Problem',
  },
  {
    keywords: ['lac operon', 'permease', 'lacy', 'genetics'],
    subject: 'Biology',
    chapter: 'Molecular Basis of Inheritance',
    answer:
      'In the E. coli Lac operon: lacZ encodes β-galactosidase (hydrolyzes lactose into glucose + galactose), lacY encodes permease (increases cell permeability to β-galactosides), and lacA encodes transacetylase. Allolactose acts as the inducer.',
    pyqTitle: 'NEET 2023: Lac Operon Gene Products',
  },
  {
    keywords: ['king', 'integral', 'definite', 'sin', 'cos'],
    subject: 'Maths',
    chapter: 'Definite Integration',
    answer:
      'King’s Property states ∫_a^b f(x) dx = ∫_a^b f(a + b - x) dx. Adding the original and transformed integrals frequently cancels trigonometric or radical denominators, collapsing the integrand to 1.',
    pyqTitle: 'JEE Main 2023: King’s Property Integration',
  },
  {
    keywords: ['sn1', 'sn2', 'carbocation', 'walden', 'inversion'],
    subject: 'Chemistry',
    chapter: 'Haloalkanes & Haloarenes',
    answer:
      'SN1 proceeds in 2 steps via a planar carbocation intermediate (rate ∝ [R-X], order 3° > 2° > 1°, favored by polar protic solvents, yields racemization). SN2 proceeds in 1 concerted step with backside attack (rate ∝ [R-X][Nu-], order CH3 > 1° > 2° >> 3°, favored by polar aprotic solvents like DMSO, yields 100% Walden inversion).',
    pyqTitle: 'Organic Substitution Mechanisms in CBT Mode',
  },
  {
    keywords: ['bohr', 'rydberg', 'orbit radius', 'hydrogen spectrum'],
    subject: 'Physics',
    chapter: 'Atoms & Nuclei',
    answer:
      'In Bohr’s atomic model, radius r_n = 0.529 × (n^2 / Z) Å, orbital speed v_n = 2.18 × 10^6 × (Z / n) m/s, and total energy E_n = -13.6 × (Z^2 / n^2) eV. Total energy equals -Kinetic Energy and half of Potential Energy (E = -K = U/2).',
    pyqTitle: 'JEE Main 2024: Bohr Orbit Ratio PYQ',
  },
  {
    keywords: ['nephron', 'henle', 'counter current', 'pct', 'gfr'],
    subject: 'Biology',
    chapter: 'Excretory Products & Elimination',
    answer:
      'PCT reabsorbs ~70–80% electrolytes and all essential nutrients. Henle’s descending limb is permeable to water (concentrates filtrate), while the ascending limb actively/passively transports NaCl (impermeable to water). Vasa recta & Henle’s loop counter-current maintains the 300 -> 1200 mOsmol/L medullary osmolarity gradient.',
    pyqTitle: 'NEET: Human Physiology & Nephron PYQ Drills',
  },
  {
    keywords: ['hybridization', 'vsepr', 'nicl4', 'nicn4', 'cft'],
    subject: 'Chemistry',
    chapter: 'Coordination Compounds',
    answer:
      'Use ligand strength from the spectrochemical series: strong-field CN- pairs 3d electrons of Ni2+ (3d8) to give dsp2 square planar [Ni(CN)4]^2- (diamagnetic), while weak-field Cl- leaves 2 unpaired electrons giving sp3 tetrahedral [NiCl4]^2- (paramagnetic).',
    pyqTitle: 'JEE Main 2024: CFT Geometry & Magnetism',
  },
];

const QUICK_PROMPTS = [
  'Center of mass of solid vs hollow hemisphere',
  'Why is pH of 10^-8 M HCl equal to 6.98?',
  'Photoelectric work function and stopping potential',
  'Lac operon z, y, a gene functions in NEET',
  'How does King’s property simplify definite integrals?',
  'Difference between SN1 and SN2 mechanism & stereochemistry',
  'Bohr orbit radius, speed and energy formulas',
  'Counter-current mechanism in Henle loop & vasa recta',
];

export default function DoubtsClient() {
  const [question, setQuestion] = useState('');
  const [subject, setSubject] = useState('Physics');
  const [chapter, setChapter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { doubts, addDoubt } = useStudyStore();

  const submitDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || submitting) return;

    setSubmitting(true);
    const trimmedQ = question.trim();
    const qLower = trimmedQ.toLowerCase();
    const matched = KNOWLEDGE_BASE.find((entry) =>
      entry.keywords.some((kw) => qLower.includes(kw))
    );

    let finalAnswer = '';
    let mentorLabel = 'CrazyLearners Structured Draft';
    let verified = false;

    try {
      const res = await fetch('/api/doubts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmedQ, subject, chapter }),
      });
      const data = await res.json();
      if (res.ok && data?.answer) {
        finalAnswer = data.answer;
        mentorLabel = `NVIDIA NIM · ${data.model || 'Nemotron'}`;
        verified = true;
      }
    } catch {
      // Fallback gracefully below
    }

    if (!finalAnswer) {
      if (matched) {
        finalAnswer = matched.answer;
        mentorLabel = 'Sachin Kumar · CrazyLearners Verified';
        verified = true;
      } else {
        finalAnswer = `Structured breakdown for ${subject}${chapter ? ` (${chapter})` : ''}: Start by listing all conserved quantities or NCERT governing definitions, verify boundary conditions/units, and eliminate dimensionally inconsistent options. (Add NVIDIA_API_KEY in .env.local for live AI explanations.)`;
      }
    }

    addDoubt({
      question: trimmedQ,
      subject: matched?.subject || subject,
      chapter: matched?.chapter || chapter.trim() || 'Core Concept',
      answer: finalAnswer,
      relatedPyqTitle: matched?.pyqTitle || `Practice ${subject} PYQs in CBT Mode`,
      relatedPyqHref: '/cbt',
      verified,
      mentorName: mentorLabel,
    });

    setQuestion('');
    setChapter('');
    setSubmitting(false);
  };

  return (
    <div className="page-container pt-5 pb-8 md:py-10 space-y-5 md:space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-5 md:pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--text-1)' }}>
            Concept-Linked Doubt Solver
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-3)' }}>
            Powered by NVIDIA NIM (`Nemotron`) with offline NCERT/PYQ concept fallback. Every answer links to relevant PYQ practice.
          </p>
        </div>

        <Link href="/pyqs" className="btn btn-secondary text-xs shrink-0">
          <BookOpenCheck className="w-4 h-4" />
          Browse PYQ Bank
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Composer */}
        <section className="lg:col-span-5 surface-card p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}
            >
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>Submit a Doubt</h2>
              <p className="text-xs" style={{ color: 'var(--text-3)' }}>Saved automatically to your personal log</p>
            </div>
          </div>

          <form onSubmit={submitDoubt} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--text-2)' }}>
                  Subject
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="input-base text-xs"
                >
                  <option value="Physics">Physics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Maths">Maths</option>
                  <option value="Biology">Biology</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--text-2)' }}>
                  Chapter (optional)
                </label>
                <input
                  type="text"
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  placeholder="e.g. Electrostatics"
                  className="input-base text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--text-2)' }}>
                Your Question
              </label>
              <textarea
                rows={4}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Type your conceptual doubt or numerical step where you got stuck…"
                className="input-base resize-none"
                required
              />
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary w-full text-xs py-2.5">
              {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              {submitting ? 'Generating Breakdown…' : 'Get Concept Breakdown'}
            </button>
          </form>

          <div className="pt-4 border-t space-y-2.5" style={{ borderColor: 'var(--border-1)' }}>
            <p className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--text-2)' }}>
              <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--brand)' }} />
              Try a Verified Topic
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setQuestion(prompt)}
                  className="text-left text-[11px] font-medium px-2.5 py-1.5 rounded-md border hover:border-[var(--brand)] transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface-inset)',
                    borderColor: 'var(--border-1)',
                    color: 'var(--text-2)',
                  }}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Personal Doubt Log */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>
              Your Concept Doubt Log ({doubts.length})
            </h2>
            <span className="text-xs" style={{ color: 'var(--text-3)' }}>
              Linked to PYQ &amp; NCERT concepts
            </span>
          </div>

          <div className="space-y-4">
            {submitting && <DoubtAnswerSkeleton />}
            {doubts.map((item) => (
              <article key={item.id} className="surface-card p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge badge-cobalt">{item.subject}</span>
                    <span className="badge badge-neutral">{item.chapter}</span>
                  </div>
                  <span className={`badge ${item.verified ? 'badge-sage' : 'badge-amber'}`}>
                    <ShieldCheck className="w-3 h-3" />
                    {item.mentorName}
                  </span>
                </div>

                <h3 className="text-base font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                  {item.question}
                </h3>

                <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-2)' }}>
                  {item.answer}
                </p>

                <div
                  className="pt-3 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  style={{ borderColor: 'var(--border-1)' }}
                >
                  <span className="font-mono-tabular" style={{ color: 'var(--text-3)' }}>
                    Logged {item.createdAt}
                  </span>
                  <Link
                    href={item.relatedPyqHref}
                    className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                    style={{ color: 'var(--brand)' }}
                  >
                    {item.relatedPyqTitle}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
