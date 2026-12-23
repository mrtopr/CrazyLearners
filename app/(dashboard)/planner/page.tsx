'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Circle, HeartPulse, Clock, ShieldAlert, BookOpen, Atom, FlaskConical, Calculator, Dna, Globe } from 'lucide-react';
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


const SUBJECTS_BY_STREAM: Record<string, string[]> = {
  JEE: ['Physics', 'Chemistry', 'Maths'],
  NEET: ['Physics', 'Chemistry', 'Biology'],
  Both: ['Physics', 'Chemistry', 'Maths', 'Biology'],
  Foundation: ['Science', 'Maths', 'Social Science', 'English'],
};

const SUBJECT_ICONS: Record<string, typeof Atom> = {
  Physics: Atom,
  Chemistry: FlaskConical,
  Maths: Calculator,
  Biology: Dna,
  Science: Atom,
  'Social Science': Globe,
  English: BookOpen,
};

export default function PlannerPage() {
  const [classScope, setClassScope] = useState<'mine' | 'all'>('mine');
  const { completedChapters, toggleChapter, profile, updateProfile, tasks } = useStudyStore();

  const myClass = Number(profile.classGrade) || 12;
  const isSeniorStream = profile.stream === 'JEE' || profile.stream === 'NEET' || profile.stream === 'Both';
  const subjects = SUBJECTS_BY_STREAM[profile.stream] ?? SUBJECTS_BY_STREAM.Both;

  const inMyClass = (c: SyllabusChapter) =>
    c.classGrade === myClass || (isSeniorStream && myClass >= 12 && c.classGrade === 11);

  const personal = SYLLABUS_CHAPTERS.filter((c) => subjects.includes(c.subject) && inMyClass(c));
  const totalPct = personal.length
    ? Math.round((personal.filter((c) => completedChapters.includes(c.id)).length / personal.length) * 100)
    : 0;

  const plannedMinutes = tasks.filter((t) => !t.done).reduce((acc, t) => acc + t.durationMin, 0);
  const plannedHours = +(plannedMinutes / 60).toFixed(1);
  const highBurnoutRisk = profile.dailyHoursGoal > 9 || plannedHours > profile.dailyHoursGoal;

  const notesHrefFor = (ch: SyllabusChapter) =>
    ch.href ||
    SYLLABUS_NOTES_HREF[ch.id] ||
    '/notes/class-' + ch.classGrade + '/' + (ch.subject === 'Maths' ? 'mathematics' : ch.subject.toLowerCase().replace(/\s+/g, ''));

  return (
    <div className="page-container pt-5 pb-8 md:py-10 space-y-5 md:space-y-6">
      <div className="flex items-end justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--text-1)' }}>
          Planner
        </h1>
        <div className="surface-card px-4 py-2.5 flex items-center gap-3 shrink-0">
          <span className="text-xs font-semibold" style={{ color: 'var(--text-3)' }}>Syllabus</span>
          <span className="font-mono-tabular text-lg font-bold leading-none" style={{ color: 'var(--brand)' }}>{totalPct}%</span>
        </div>
      </div>

      <div className="surface-card px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-2 justify-between">
        <span className="inline-flex items-center gap-2 text-sm font-semibold" style={{ color: highBurnoutRisk ? 'var(--amber)' : 'var(--sage)' }}>
          {highBurnoutRisk ? <ShieldAlert className="w-4 h-4 shrink-0" /> : <HeartPulse className="w-4 h-4 shrink-0" />}
          {highBurnoutRisk ? 'Over goal — ease up' : plannedHours > 0 ? plannedHours + 'h today' : 'On pace'}
        </span>
        <label className="flex items-center gap-2 shrink-0 text-xs font-semibold" style={{ color: 'var(--text-3)' }}>
          Daily goal
          <input
            type="number"
            min={2}
            max={14}
            value={profile.dailyHoursGoal}
            onChange={(e) => updateProfile({ dailyHoursGoal: Math.max(2, Math.min(14, Number(e.target.value) || 6)) })}
            className="input-base w-16 font-mono-tabular text-center py-1.5"
            aria-label="Daily study goal in hours"
          />
          hrs
        </label>
      </div>

      <div className="flex gap-1.5" role="group" aria-label="Class filter">
        {(
          [
            ['mine', 'My class'],
            ['all', 'All classes'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setClassScope(value)}
            aria-pressed={classScope === value}
            className="px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer"
            style={{
              backgroundColor: classScope === value ? 'var(--brand)' : 'var(--surface-card)',
              borderColor: classScope === value ? 'var(--brand)' : 'var(--border-2)',
              color: classScope === value ? 'var(--brand-contrast)' : 'var(--text-2)',
            }}
          >
            {label}
          </button>
        ))}
        <span className="self-center text-xs font-medium" style={{ color: 'var(--text-3)' }}>
          {profile.stream} · Class {profile.classGrade}
        </span>
      </div>

      <div className="space-y-5">
        {subjects.map((subject) => {
          const chapters = SYLLABUS_CHAPTERS.filter(
            (c) => c.subject === subject && (classScope === 'all' || inMyClass(c)),
          ).sort((a, b) => a.classGrade - b.classGrade || a.title.localeCompare(b.title));
          if (chapters.length === 0) return null;
          const doneCount = chapters.filter((c) => completedChapters.includes(c.id)).length;
          const pct = Math.round((doneCount / chapters.length) * 100);
          const Icon = SUBJECT_ICONS[subject] ?? BookOpen;
          return (
            <section key={subject} className="surface-card overflow-hidden" aria-label={subject + ' chapters'}>
              <div className="flex items-center gap-3 px-4 pt-4 sm:px-5">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: 'var(--pastel-blue)', color: 'var(--pastel-blue-ink)' }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-base font-bold" style={{ color: 'var(--text-1)' }}>{subject}</h2>
                  <p className="text-[11px] font-semibold" style={{ color: 'var(--text-3)' }}>
                    {doneCount}/{chapters.length} done
                  </p>
                </div>
                <span className="font-mono-tabular text-sm font-bold shrink-0" style={{ color: pct === 100 ? 'var(--sage)' : 'var(--brand)' }}>
                  {pct}%
                </span>
              </div>
              <div className="mx-4 mt-3 h-1.5 rounded-full overflow-hidden sm:mx-5" style={{ backgroundColor: 'var(--surface-inset)' }}>
                <div className="h-full rounded-full transition-[width] duration-500" style={{ width: pct + '%', backgroundColor: pct === 100 ? 'var(--sage)' : 'var(--brand)' }} />
              </div>
              <div className="divide-y px-2 py-2" style={{ borderColor: 'var(--border-1)' }}>
                {chapters.map((ch) => {
                  const done = completedChapters.includes(ch.id);
                  return (
                    <div key={ch.id} className="flex items-center gap-2 px-2">
                      <button
                        type="button"
                        onClick={() => toggleChapter(ch.id)}
                        aria-pressed={done}
                        aria-label={'Mark ' + ch.title + (done ? ' as not done' : ' as done')}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-3 text-left"
                      >
                        {done ? (
                          <CheckCircle2 className="h-6 w-6 shrink-0" style={{ color: 'var(--sage)' }} />
                        ) : (
                          <Circle className="h-6 w-6 shrink-0" style={{ color: 'var(--text-4)' }} />
                        )}
                        <span className="min-w-0 flex-1">
                          <span className={'block truncate text-sm font-semibold ' + (done ? 'line-through opacity-70' : '')} style={{ color: 'var(--text-1)' }}>
                            {ch.title}
                          </span>
                          <span className="block text-[11px]" style={{ color: 'var(--text-3)' }}>
                            Class {ch.classGrade} · {ch.weightage} weightage
                          </span>
                        </span>
                      </button>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono-tabular text-[11px]" style={{ color: 'var(--text-3)' }}>
                        <Clock className="h-3.5 w-3.5" />
                        {ch.estHours}h
                      </span>
                      <Link href={notesHrefFor(ch)} className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold hover:underline" style={{ color: 'var(--brand)' }}>
                        <BookOpen className="h-3.5 w-3.5" />
                        Notes
                      </Link>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
