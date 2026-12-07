'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Circle, HeartPulse, CalendarCheck, Clock, ShieldAlert, BookOpen } from 'lucide-react';
import { SYLLABUS_CHAPTERS, SyllabusChapter } from '@/lib/catalog';
import { useStudyStore } from '@/lib/study-store';

const SYLLABUS_NOTES_HREF: Record<string, string> = {
  'phy-kinematics': '/notes/class-11/physics/motion-in-a-straight-line',
  'phy-laws': '/notes/class-11/physics/laws-of-motion',
  'phy-wep': '/notes/class-11/physics/work-energy-and-power',
  'phy-rotational': '/notes/class-11/physics/system-of-particles-and-rotational-motion',
  'phy-gravitation': '/notes/class-11/physics/gravitation',
  'phy-thermo': '/notes/class-11/physics/thermodynamics',
  'phy-shm-waves': '/notes/class-11/physics/oscillations',
  'phy-electro': '/notes/class-12/physics/electrostatic-potential-and-capacitance',
  'phy-current': '/notes/class-12/physics/current-electricity',
  'phy-magnetism': '/notes/class-12/physics/moving-charges-and-magnetism',
  'phy-emi-ac': '/notes/class-12/physics/electromagnetic-induction',
  'phy-optics': '/notes/class-12/physics/ray-optics-and-optical-instruments',
  'phy-modern': '/notes/class-12/physics/dual-nature-of-radiation-and-matter',
  'chem-mole': '/notes/class-11/chemistry/some-basic-concepts-of-chemistry',
  'chem-atomic': '/notes/class-11/chemistry/structure-of-atom',
  'chem-bonding': '/notes/class-11/chemistry/chemical-bonding-and-molecular-structure',
  'chem-thermo': '/notes/class-11/chemistry/thermodynamics-chemistry',
  'chem-equil': '/notes/class-11/chemistry/equilibrium',
  'chem-goc': '/notes/class-11/chemistry/organic-chemistry-basic-principles-and-techniques',
  'chem-hydrocarbons': '/notes/class-11/chemistry/hydrocarbons',
  'chem-solutions': '/notes/class-12/chemistry/solutions',
  'chem-electrochem': '/notes/class-12/chemistry/electrochemistry',
  'chem-kinetics': '/notes/class-12/chemistry/chemical-kinetics',
  'chem-dfblock': '/notes/class-12/chemistry/the-d-and-f-block-elements',
  'chem-coord': '/notes/class-12/chemistry/coordination-compounds',
  'chem-carbonyl': '/notes/class-12/chemistry/aldehydes-ketones-and-carboxylic-acids',
  'chem-amines-bio': '/notes/class-12/chemistry/amines',
  'math-quad': '/notes/class-11/mathematics/complex-numbers-and-quadratic-equations',
  'math-trig': '/notes/class-11/mathematics/trigonometric-functions',
  'math-pnc-bin': '/notes/class-11/mathematics/permutations-and-combinations',
  'math-conic': '/notes/class-11/mathematics/conic-sections',
  'math-limits': '/notes/class-11/mathematics/limits-and-derivatives',
  'math-aod': '/notes/class-12/mathematics/application-of-derivatives',
  'math-matrices': '/notes/class-12/mathematics/matrices',
  'math-calculus': '/notes/class-12/mathematics/integrals',
  'math-vectors': '/notes/class-12/mathematics/vector-algebra',
  'math-prob': '/notes/class-12/mathematics/probability-class-12',
  'bio-class': '/notes/class-11/biology/biological-classification',
  'bio-cell': '/notes/class-11/biology/cell-the-unit-of-life',
  'bio-plant': '/notes/class-11/biology/photosynthesis-in-higher-plants',
  'bio-human': '/notes/class-11/biology/body-fluids-and-circulation',
  'bio-repro': '/notes/class-12/biology/human-reproduction',
  'bio-genetics': '/notes/class-12/biology/molecular-basis-of-inheritance',
  'bio-health': '/notes/class-12/biology/human-health-and-disease',
  'bio-biotech': '/notes/class-12/biology/biotechnology-principles-and-processes',
  'bio-ecology': '/notes/class-12/biology/organisms-and-populations',
};

const SUBJECT_TABS = ['All', 'Physics', 'Chemistry', 'Maths', 'Biology'] as const;

export default function PlannerPage() {
  const [subject, setSubject] = useState<string>('All');
  const { completedChapters, toggleChapter, profile, updateProfile, tasks } = useStudyStore();

  const filtered = SYLLABUS_CHAPTERS.filter((c) => subject === 'All' || c.subject === subject);
  const completedInView = filtered.filter((c) => completedChapters.includes(c.id)).length;
  const totalPct = Math.round((completedChapters.length / SYLLABUS_CHAPTERS.length) * 100);

  const plannedMinutes = tasks.filter((t) => !t.done).reduce((acc, t) => acc + t.durationMin, 0);
  const plannedHours = +(plannedMinutes / 60).toFixed(1);
  const highBurnoutRisk = profile.dailyHoursGoal > 9 || plannedHours > profile.dailyHoursGoal;

  const weightageTone = (w: SyllabusChapter['weightage']) => {
    if (w === 'High') return 'badge-terracotta';
    if (w === 'Medium') return 'badge-cobalt';
    return 'badge-neutral';
  };

  return (
    <div className="page-container py-8 md:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: 'var(--text-1)' }}>
            Burnout-Aware Syllabus Planner
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-3)' }}>
            Track high-weightage Physics, Chemistry, Maths, and Biology chapters alongside sustainable daily study hours.
          </p>
        </div>

        <div className="surface-card px-5 py-3 flex items-center gap-4">
          <div>
            <span className="text-xs font-semibold block" style={{ color: 'var(--text-3)' }}>Overall Syllabus</span>
            <span className="font-mono-tabular text-xl font-bold" style={{ color: 'var(--brand)' }}>{totalPct}%</span>
          </div>
          <div className="w-28 h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-inset)' }}>
            <div className="h-full rounded-full" style={{ width: `${totalPct}%`, backgroundColor: 'var(--brand)' }} />
          </div>
        </div>
      </div>

      {/* Burnout Guardrail & Daily Focus Pacing */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 surface-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: highBurnoutRisk ? 'var(--amber-soft)' : 'var(--sage-soft)',
                color: highBurnoutRisk ? 'var(--amber)' : 'var(--sage)',
              }}
            >
              {highBurnoutRisk ? <ShieldAlert className="w-5 h-5" /> : <HeartPulse className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                {highBurnoutRisk ? 'Pacing Warning — Protect Recovery Time' : 'Sustainable Study Cadence'}
              </h2>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-3)' }}>
                {profile.dailyHoursGoal > 9
                  ? 'Targets above 9h/day often lead to steep drop-off after 2 weeks. Aim for 6–8 deep-focus hours plus 7.5h sleep.'
                  : `You have ${plannedHours}h queued today against a ${profile.dailyHoursGoal}h sustainable cap.`}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <label className="text-[11px] font-bold block mb-1" style={{ color: 'var(--text-3)' }}>
              Daily Goal (hrs)
            </label>
            <input
              type="number"
              min={2}
              max={14}
              value={profile.dailyHoursGoal}
              onChange={(e) => updateProfile({ dailyHoursGoal: Math.max(2, Math.min(14, Number(e.target.value) || 6)) })}
              className="input-base w-24 font-mono-tabular text-center"
            />
          </div>
        </div>

        <div className="lg:col-span-5 surface-inset p-5 flex items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold block" style={{ color: 'var(--text-3)' }}>Completed in Filter</span>
            <p className="font-mono-tabular text-2xl font-bold mt-0.5" style={{ color: 'var(--text-1)' }}>
              {completedInView} / {filtered.length} Chapters
            </p>
          </div>
          <CalendarCheck className="w-7 h-7 shrink-0" style={{ color: 'var(--brand)' }} />
        </div>
      </div>

      {/* Subject Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {SUBJECT_TABS.map((tab) => {
          const active = subject === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setSubject(tab)}
              className="px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--brand)' : 'var(--surface-card)',
                borderColor: active ? 'var(--brand)' : 'var(--border-2)',
                color: active ? '#FFFFFF' : 'var(--text-2)',
              }}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Chapter Checklist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((ch) => {
          const done = completedChapters.includes(ch.id);
          const notesHref =
            SYLLABUS_NOTES_HREF[ch.id] ||
            `/notes/class-${ch.classGrade}/${ch.subject === 'Maths' ? 'mathematics' : ch.subject.toLowerCase()}`;
          return (
            <div
              key={ch.id}
              className="surface-card p-4 flex items-center justify-between gap-3 transition-colors"
              style={{
                backgroundColor: done ? 'var(--sage-soft)' : 'var(--surface-card)',
                borderColor: done ? 'var(--sage)' : 'var(--border-1)',
              }}
            >
              <button
                type="button"
                onClick={() => toggleChapter(ch.id)}
                className="flex items-start gap-3 min-w-0 flex-1 text-left cursor-pointer"
              >
                {done ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--sage)' }} />
                ) : (
                  <Circle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--text-4)' }} />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className="badge badge-neutral">{ch.subject} · Cl {ch.classGrade}</span>
                    <span className={`badge ${weightageTone(ch.weightage)}`}>{ch.weightage} Weightage</span>
                  </div>
                  <p
                    className={`text-sm font-bold leading-snug ${done ? 'line-through' : ''}`}
                    style={{ color: 'var(--text-1)' }}
                  >
                    {ch.title}
                  </p>
                </div>
              </button>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <span className="inline-flex items-center gap-1 text-xs font-mono-tabular" style={{ color: 'var(--text-3)' }}>
                  <Clock className="w-3.5 h-3.5" />
                  {ch.estHours}h
                </span>
                <Link
                  href={notesHref}
                  className="inline-flex items-center gap-1 text-[11px] font-bold hover:underline"
                  style={{ color: 'var(--brand)' }}
                >
                  <BookOpen className="w-3 h-3" />
                  Notes →
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
