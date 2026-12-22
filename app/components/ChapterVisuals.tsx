'use client';

import { AlertTriangle } from 'lucide-react';
import { MathText } from './MathText';
import type { ChapterFormulaItem } from '@/lib/chapter-notes';

/* ------------------------------------------------------------------ */
/*  Pictorial concept diagrams (inline SVG, keyword-matched per chapter) */
/* ------------------------------------------------------------------ */

function SvgShell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 340 190"
      role="img"
      aria-label={label}
      className="h-auto w-full"
      style={{ color: 'var(--text-2)' }}
    >
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

function Lbl({ x, y, children, anchor = 'middle' }: { x: number; y: number; children: string; anchor?: 'middle' | 'start' | 'end' }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize="11" fill="var(--text-3)" stroke="none" fontWeight="600">
      {children}
    </text>
  );
}

const ACCENT = 'var(--amber)';
const FAINT = 'var(--text-4)';

function DiagramArt({ kind }: { kind: string }) {
  switch (kind) {
    case 'capacitor':
      return (
        <>
          <rect x="118" y="40" width="10" height="110" rx="2" fill="currentColor" stroke="none" />
          <rect x="212" y="40" width="10" height="110" rx="2" fill="currentColor" stroke="none" />
          <path d="M123 150 L123 168 L170 168 L217 168 L217 150" />
          <path d="M170 168 L170 178" stroke={ACCENT} />
          <circle cx="170" cy="78" r="10" stroke={ACCENT} />
          <path d="M170 84 L170 95" stroke={ACCENT} />
          <path d="M140 70 l14 12 M140 82 l14-12 M186 104 l14 12 M186 116 l14-12" stroke={ACCENT} strokeWidth="1.6" />
          <Lbl x={94} y={100}>+ plates</Lbl>
          <Lbl x={248} y={100}>− plates</Lbl>
        </>
      );
    case 'electric':
      return (
        <>
          <circle cx="90" cy="95" r="20" fill="var(--amber-soft)" stroke={ACCENT} strokeWidth="2.5" />
          <circle cx="252" cy="95" r="20" fill="var(--accent-soft)" strokeWidth="2.5" />
          <text x="90" y="101" textAnchor="middle" fontSize="16" fill={ACCENT} stroke="none" fontWeight="700">+</text>
          <text x="252" y="101" textAnchor="middle" fontSize="16" fill="var(--accent)" stroke="none" fontWeight="700">−</text>
          <path d="M112 78 C150 55, 195 55, 230 78" />
          <path d="M116 95 L226 95" markerEnd="url(#arr)" stroke={ACCENT} />
          <path d="M112 112 C150 135, 195 135, 230 112" />
          <path d="M90 66 C70 40, 55 35, 40 40 M90 124 C70 150, 55 155, 40 150" stroke={FAINT} strokeWidth="1.6" />
          <defs>
            <marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0 0 L7 3 L0 6 Z" fill={ACCENT} stroke="none" />
            </marker>
          </defs>
          <Lbl x={171} y={82}>E field lines</Lbl>
          <Lbl x={90} y={140}>+q</Lbl>
          <Lbl x={252} y={140}>−q</Lbl>
        </>
      );
    case 'circuit':
      return (
        <>
          <rect x="60" y="35" width="220" height="120" rx="10" />
          <line x1="150" y1="35" x2="150" y2="58" />
          <line x1="138" y1="58" x2="162" y2="58" strokeWidth="3.5" />
          <line x1="144" y1="66" x2="156" y2="66" strokeWidth="3.5" />
          <path d="M280 75 l-14 14 l18 14 l-14 14 l10 10" transform="translate(-18 0)" />
          <circle cx="120" cy="155" r="13" />
          <path d="M114 149 l12 12 M126 149 l-12 12" stroke={ACCENT} />
          <Lbl x={150} y={48}>battery</Lbl>
          <Lbl x={248} y={88}>resistor</Lbl>
          <Lbl x={120} y={182}>closed loop → current flows</Lbl>
        </>
      );
    case 'wave':
      return (
        <>
          <line x1="35" y1="150" x2="310" y2="150" stroke={FAINT} strokeWidth="1.6" />
          <path d="M35 105 C75 35, 115 35, 150 105 S 235 175, 270 105 T 310 95" stroke={ACCENT} strokeWidth="2.5" />
          <line x1="150" y1="40" x2="150" y2="105" strokeDasharray="3 4" stroke={FAINT} />
          <circle cx="150" cy="42" r="4" fill={ACCENT} stroke="none" />
          <Lbl x={150} y={30}>amplitude A</Lbl>
          <Lbl x={279} y={168}>one wavelength λ</Lbl>
          <path d="M185 105 L270 105" strokeDasharray="2 4" stroke={FAINT} />
          <Lbl x={60} y={168}>time →</Lbl>
        </>
      );
    case 'magnet':
      return (
        <>
          <path d="M110 50 v70 a60 60 0 0 0 120 0 V50" strokeWidth="7" />
          <rect x="98" y="34" width="24" height="26" rx="3" fill={ACCENT} stroke="none" />
          <rect x="218" y="34" width="24" height="26" rx="3" fill="currentColor" stroke="none" />
          <path d="M140 55 C150 90, 190 90, 200 55" stroke={FAINT} strokeWidth="1.6" />
          <path d="M130 78 C148 118, 192 118, 210 78" stroke={FAINT} strokeWidth="1.6" />
          <path d="M118 102 C145 140, 195 140, 222 102" stroke={FAINT} strokeWidth="1.6" />
          <Lbl x={110} y={26}>N</Lbl>
          <Lbl x={230} y={26}>S</Lbl>
          <Lbl x={170} y={172}>field lines N → S</Lbl>
        </>
      );
    case 'optics':
      return (
        <>
          <path d="M170 25 v140" stroke={FAINT} strokeWidth="1.6" strokeDasharray="4 4" />
          <path d="M170 40 C150 70, 150 120, 170 150 C190 120, 190 70, 170 40 Z" fill="var(--accent-soft)" strokeWidth="2.5" />
          <circle cx="78" cy="95" r="6" fill={ACCENT} stroke="none" />
          <path d="M84 95 L158 62 M84 95 L158 128" stroke={ACCENT} />
          <path d="M182 62 L262 95 M182 128 L262 95" stroke={ACCENT} />
          <circle cx="262" cy="95" r="6" fill={ACCENT} stroke="none" />
          <Lbl x={170} y={20}>convex lens</Lbl>
          <Lbl x={78} y={118}>object</Lbl>
          <Lbl x={262} y={118}>image</Lbl>
        </>
      );
    case 'atom':
      return (
        <>
          <circle cx="170" cy="95" r="17" fill="var(--amber-soft)" stroke={ACCENT} strokeWidth="2.5" />
          <ellipse cx="170" cy="95" rx="95" ry="42" transform="rotate(-18 170 95)" />
          <ellipse cx="170" cy="95" rx="95" ry="42" transform="rotate(24 170 95)" stroke={FAINT} />
          <ellipse cx="170" cy="95" rx="95" ry="42" transform="rotate(82 170 95)" opacity="0.7" />
          <circle cx="245" cy="66" r="6" fill={ACCENT} stroke="none" />
          <circle cx="110" cy="138" r="6" fill="currentColor" stroke="none" />
          <circle cx="196" cy="142" r="6" fill={ACCENT} stroke="none" />
          <Lbl x={170} y={140}>nucleus</Lbl>
        </>
      );
    case 'molecule':
      return (
        <>
          <circle cx="170" cy="95" r="26" fill="var(--accent-soft)" strokeWidth="2.5" />
          <circle cx="96" cy="58" r="17" stroke={FAINT} />
          <circle cx="244" cy="58" r="17" stroke={FAINT} />
          <circle cx="96" cy="134" r="17" stroke={FAINT} />
          <circle cx="244" cy="134" r="17" stroke={FAINT} />
          <path d="M152 80 L112 65 M188 80 L228 65 M152 110 L112 127 M188 110 L228 127" />
          <Lbl x={170} y={100}>atom</Lbl>
          <Lbl x={96} y={62}>bonded atom</Lbl>
          <Lbl x={170} y={172}>covalent bonds share electrons</Lbl>
        </>
      );
    case 'flask':
      return (
        <>
          <path d="M150 35 h40 M158 35 v52 L112 150 a10 10 0 0 0 9 15 h98 a10 10 0 0 0 9-15 L182 87 V35" />
          <path d="M128 128 h84" stroke={ACCENT} strokeWidth="2.5" />
          <circle cx="155" cy="145" r="4" fill={ACCENT} stroke="none" />
          <circle cx="180" cy="152" r="3" fill={ACCENT} stroke="none" />
          <circle cx="195" cy="142" r="2.5" fill={ACCENT} stroke="none" />
          <path d="M220 70 c14-10 30-10 42 0 M224 92 c12-8 26-8 36 0" stroke={FAINT} strokeWidth="1.6" />
          <Lbl x={170} y={182}>solution + precipitate</Lbl>
        </>
      );
    case 'thermo':
      return (
        <>
          <path d="M150 150 V70 a20 20 0 0 1 40 0 V150" />
          <circle cx="170" cy="152" r="16" fill="var(--amber-soft)" stroke={ACCENT} strokeWidth="2.5" />
          <line x1="170" y1="152" x2="170" y2="84" stroke={ACCENT} strokeWidth="4" />
          <path d="M215 60 c18 14 18 30 0 44 M240 48 c24 18 24 40 0 58" stroke={ACCENT} strokeWidth="1.6" />
          <Lbl x={170} y={66}>T</Lbl>
          <Lbl x={248} y={84}>heat out</Lbl>
        </>
      );
    case 'graph':
      return (
        <>
          <line x1="55" y1="155" x2="300" y2="155" />
          <line x1="70" y1="170" x2="70" y2="25" />
          <path d="M70 130 C140 128, 190 70, 280 40" stroke={ACCENT} strokeWidth="2.5" />
          <circle cx="180" cy="96" r="5" fill={ACCENT} stroke="none" />
          <path d="M180 96 L180 155 M180 96 L70 96" strokeDasharray="3 4" stroke={FAINT} />
          <Lbl x={292} y={170}>x</Lbl>
          <Lbl x={52} y={32}>y</Lbl>
          <Lbl x={190} y={88}>(x, f(x))</Lbl>
        </>
      );
    case 'triangle':
      return (
        <>
          <path d="M80 145 L240 145 L240 55 Z" strokeWidth="2.5" />
          <path d="M240 145 L240 55" stroke={ACCENT} />
          <path d="M222 145 v-16 h16" stroke={FAINT} strokeWidth="1.6" />
          <Lbl x={150} y={162}>base</Lbl>
          <Lbl x={252} y={104}>height</Lbl>
          <Lbl x={130} y={102}>hypotenuse</Lbl>
          <Lbl x={112} y={132}>θ</Lbl>
        </>
      );
    case 'cell':
      return (
        <>
          <ellipse cx="170" cy="95" rx="115" ry="68" strokeWidth="2.5" />
          <circle cx="150" cy="92" r="26" fill="var(--accent-soft)" strokeWidth="2" />
          <circle cx="150" cy="92" r="10" fill={ACCENT} stroke="none" opacity="0.75" />
          <ellipse cx="222" cy="70" rx="20" ry="11" transform="rotate(-25 222 70)" stroke={ACCENT} />
          <path d="M222 70 q10 -8 20 0 q-10 8 -20 0" stroke={ACCENT} strokeWidth="1.4" />
          <circle cx="95" cy="120" r="7" stroke={FAINT} />
          <circle cx="245" cy="115" r="5" stroke={FAINT} />
          <Lbl x={150} y={60}>nucleus</Lbl>
          <Lbl x={238} y={52}>mitochondria</Lbl>
        </>
      );
    case 'leaf':
      return (
        <>
          <path d="M90 140 C90 70, 150 40, 240 45 C235 115, 180 155, 95 145 Z" fill="var(--sage-soft)" strokeWidth="2.5" />
          <path d="M100 138 C150 105, 195 80, 232 52" stroke={ACCENT} strokeWidth="1.8" />
          <path d="M170 38 l6 16 M196 30 l3 16 M140 44 l8 14" stroke={ACCENT} strokeWidth="2" />
          <path d="M70 165 C120 150, 190 165, 240 150" stroke={FAINT} strokeWidth="1.6" />
          <Lbl x={170} y={182}>photosynthesis: light + CO₂ → food + O₂</Lbl>
        </>
      );
    case 'heart':
      return (
        <>
          <polyline points="35,100 110,100 132,60 155,135 176,95 195,100 305,100" strokeWidth="2.5" stroke={ACCENT} fill="none" />
          <path d="M170 45 c-14-18-46-8-46 14 c0 16 18 24 46 40 c28-16 46-24 46-40 c0-22-32-32-46-14 Z" transform="translate(0 22) scale(.82) translate(38 8)" opacity="0.55" strokeWidth="1.6" />
          <Lbl x={170} y={168}>ECG / circulation</Lbl>
        </>
      );
    case 'dice':
      return (
        <>
          <rect x="120" y="45" width="100" height="100" rx="16" strokeWidth="2.5" />
          <circle cx="148" cy="73" r="8" fill={ACCENT} stroke="none" />
          <circle cx="192" cy="73" r="8" fill="currentColor" stroke="none" />
          <circle cx="170" cy="95" r="8" fill="currentColor" stroke="none" />
          <circle cx="148" cy="117" r="8" fill="currentColor" stroke="none" />
          <circle cx="192" cy="117" r="8" fill={ACCENT} stroke="none" />
          <Lbl x={170} y={170}>outcomes are equally likely here</Lbl>
        </>
      );
    case 'dna':
      return (
        <>
          <path d="M140 25 C115 70, 225 120, 200 165" strokeWidth="2.5" />
          <path d="M200 25 C225 70, 115 120, 140 165" strokeWidth="2.5" />
          <path d="M132 52 h76 M126 82 h88 M128 112 h84 M136 140 h68" stroke={FAINT} strokeWidth="1.6" />
          <Lbl x={170} y={185}>double helix · base pairs A=T, G≡C</Lbl>
        </>
      );
    case 'book':
      return (
        <>
          <path d="M170 45 C140 28, 105 30, 82 42 V150 C105 138, 140 136, 170 152 C200 136, 235 138, 258 150 V42 C235 30, 200 28, 170 45 Z" strokeWidth="2.5" />
          <path d="M170 45 V152" />
          <path d="M100 66 C120 58, 140 58, 156 66 M100 86 C120 78, 140 78, 156 86 M100 106 C120 98, 140 98, 156 106 M184 66 C200 58, 220 58, 240 66 M184 86 C200 78, 220 78, 240 86 M184 106 C200 98, 220 98, 240 106" stroke={FAINT} strokeWidth="1.6" />
          <Lbl x={170} y={178}>characters · themes · extract practice</Lbl>
        </>
      );
    case 'globe':
      return (
        <>
          <circle cx="170" cy="95" r="62" strokeWidth="2.5" />
          <ellipse cx="170" cy="95" rx="30" ry="62" stroke={FAINT} strokeWidth="1.6" />
          <ellipse cx="170" cy="95" rx="62" ry="22" stroke={FAINT} strokeWidth="1.6" />
          <path d="M116 62 C140 44, 200 44, 224 62 M116 128 C140 146, 200 146, 224 128" stroke={FAINT} strokeWidth="1.6" />
          <circle cx="205" cy="72" r="5" fill={ACCENT} stroke="none" />
          <circle cx="140" cy="118" r="5" fill={ACCENT} stroke="none" />
          <Lbl x={170} y={180}>themes, timelines & maps</Lbl>
        </>
      );
    default:
      return (
        <>
          <circle cx="170" cy="95" r="34" fill="var(--accent-soft)" strokeWidth="2.5" />
          <ellipse cx="170" cy="95" rx="110" ry="46" transform="rotate(-16 170 95)" />
          <circle cx="258" cy="68" r="6" fill={ACCENT} stroke="none" />
          <Lbl x={170} y={100}>core idea</Lbl>
          <Lbl x={170} y={168}>start from the diagram, then the formulas</Lbl>
        </>
      );
  }
}

function pickDiagramKind(subjectSlug: string, title: string): string {
  const t = title.toLowerCase();
  const has = (...words: string[]) => words.some((w) => t.includes(w));
  if (has('capacitor')) return 'capacitor';
  if (has('alternating', 'wave', 'oscillation', 'shm', 'sound')) return 'wave';
  if (has('electric charge', 'electric field', 'potential', 'electrostatic')) return 'electric';
  if (has('current electricity', 'circuit', 'cells in series', 'kirchhoff')) return 'circuit';
  if (has('magnet', 'electromagnetic induction', 'emi', 'moving charges')) return 'magnet';
  if (has('optics', 'ray light', 'reflection', 'refraction', 'lens', 'mirror')) return 'optics';
  if (has('thermodynamics', 'kinetic theory', 'heat', 'thermal')) return 'thermo';
  if (has('structure of atom', 'nucleus', 'atomic')) return 'atom';
  if (has('chemical bonding', 'molecule', 'periodic')) return 'molecule';
  if (has('organic', 'hydrocarbon', 'carbon')) return 'molecule';
  if (has('solution', 'equilibrium', 'salt', 'p-block', 'd-block', 'coordination')) return 'flask';
  if (subjectSlug === 'english' || subjectSlug === 'politicalscience' || subjectSlug === 'businessstudies' || subjectSlug === 'hindi' || subjectSlug === 'sanskrit') return 'book';
  if (subjectSlug === 'accountancy') return 'graph';
  if (subjectSlug === 'geography' || subjectSlug === 'history' || subjectSlug === 'sociology') return 'globe';
  if (subjectSlug === 'economics') return 'graph';
  if (has('nationalism', 'global world', 'industrialisation', 'resources and development', 'agriculture', 'industries', 'lifelines', 'federalism', 'democracy', 'globalisation', 'sectors of')) return 'globe';
  if (has('cell cycle', 'cell division', 'mitosis', 'meiosis')) return 'cell';
  if (has('photosynthesis', 'plant', 'respiration in plants')) return 'leaf';
  if (has('human', 'body fluids', 'health', 'disease', 'circulation', 'breathing')) return 'heart';
  if (has('genetic', 'inheritance', 'dna', 'biotechnology', 'heredity')) return 'dna';
  if (has('probability', 'statistics')) return 'dice';
  if (has('calculus', 'derivative', 'integral', 'application of derivatives')) return 'graph';
  if (has('vector', 'straight line', 'coordinate', 'conic')) return 'graph';
  if (has('trig', 'geometry', 'triangle', 'height and distance')) return 'triangle';
  if (has('cell')) return 'cell';
  if (subjectSlug === 'physics') return 'atom';
  if (subjectSlug === 'chemistry') return 'flask';
  if (subjectSlug === 'mathematics') return 'graph';
  if (subjectSlug === 'biology') return 'leaf';
  return 'default';
}

export function ChapterDiagram({
  subjectSlug,
  title,
  caption,
}: {
  subjectSlug: string;
  title: string;
  caption?: string;
}) {
  const kind = pickDiagramKind(subjectSlug, title);
  return (
    <figure className="space-y-2 min-w-0">
      <div
        className="rounded-2xl border p-4 sm:p-5 overflow-hidden"
        style={{
          backgroundColor: 'var(--surface-inset)',
          borderColor: 'var(--border-1)',
          backgroundImage:
            'radial-gradient(var(--border-1) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      >
        <SvgShell label={`Concept diagram for ${title}`}>
          <DiagramArt kind={kind} />
        </SvgShell>
      </div>
      <figcaption className="text-center text-xs font-medium" style={{ color: 'var(--text-3)' }}>
        {caption || `Visual map — ${title}`}
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/*  Formula cutout cards ("handout" look: tape strip + slight tilt)     */
/* ------------------------------------------------------------------ */

const TILTS = ['-0.8deg', '0.6deg', '-0.4deg', '0.9deg', '-0.6deg'];

export function FormulaCutoutCard({
  item,
  index,
}: {
  item: ChapterFormulaItem;
  index: number;
}) {
  return (
    <article
      className="formula-cutout relative rounded-xl border bg-white p-5 pt-7 text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100"
      style={{
        borderColor: 'var(--border-2)',
        transform: `rotate(${TILTS[index % TILTS.length]})`,
      }}
    >
      {/* tape strip */}
      <span
        aria-hidden="true"
        className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-3 rounded-sm bg-amber-200/70 shadow-sm dark:bg-amber-500/25"
      />
      <span
        aria-hidden="true"
        className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
        style={{ backgroundColor: 'var(--text-1)' }}
      >
        {index + 1}
      </span>

      <h3 className="text-sm font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
        {item.name}
      </h3>

      <div
        className="mt-3 overflow-x-auto rounded-lg px-3 py-3.5 text-center text-lg sm:text-xl"
        style={{ backgroundColor: 'var(--surface-inset)', color: 'var(--text-1)' }}
      >
        <MathText text={item.formula} />
      </div>

      {item.variablesAndUnits && (
        <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--text-2)' }}>
          <MathText text={item.variablesAndUnits} />
        </p>
      )}

      {item.trapOrCondition && (
        <p
          className="mt-3 flex items-start gap-1.5 rounded-lg px-3 py-2 text-xs leading-relaxed"
          style={{ backgroundColor: 'var(--amber-soft)', color: 'var(--text-2)' }}
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--amber)' }} />
          <span>
            <strong style={{ color: 'var(--amber)' }}>Trap: </strong>
            <MathText text={item.trapOrCondition} />
          </span>
        </p>
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  Sticky-note callout (key ideas, section callouts, NCERT lines)      */
/* ------------------------------------------------------------------ */

export function StickyNote({
  children,
  tilt = '-0.6deg',
  className = '',
}: {
  children: React.ReactNode;
  tilt?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative rounded-lg p-5 pt-6 shadow-sm ${className}`}
      style={{
        backgroundColor: 'var(--amber-soft)',
        border: '1px solid var(--border-1)',
        transform: `rotate(${tilt})`,
        color: 'var(--text-1)',
      }}
    >
      <span
        aria-hidden="true"
        className="absolute -top-3 left-8 h-6 w-24 -rotate-2 rounded-sm bg-amber-200/70 shadow-sm dark:bg-amber-500/25"
      />
      {children}
    </div>
  );
}
