'use client';

import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Repeat,
  Sparkles,
  Target,
} from 'lucide-react';
import { MathText } from '@/app/components/MathText';
import type { CalloutVariant, NoteBlock } from '@/lib/chapter-notes';

const CALLOUT_META: Record<
  CalloutVariant,
  { label: string; color: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  important: { label: 'Important Concept', color: 'var(--brand)', Icon: BookOpen },
  remember: { label: 'Remember', color: 'var(--amber)', Icon: Lightbulb },
  'exam-tip': { label: 'Exam Tip', color: 'var(--accent)', Icon: Target },
  'common-mistake': { label: 'Common Mistake', color: 'var(--danger)', Icon: AlertTriangle },
  shortcut: { label: 'Shortcut', color: 'var(--sage)', Icon: Sparkles },
  'real-life': { label: 'Real-Life Application', color: 'var(--sage)', Icon: CheckCircle2 },
};

function NoteTable({
  caption,
  headers,
  rows,
}: {
  caption?: string;
  headers: string[];
  rows: string[][];
}) {
  return (
    <div className="my-4 overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--border-1)' }}>
      <table className="w-full border-collapse text-left text-sm">
        {caption && (
          <caption
            className="px-4 py-2.5 text-left text-xs font-semibold"
            style={{ color: 'var(--text-3)', backgroundColor: 'var(--surface-inset)' }}
          >
            {caption}
          </caption>
        )}
        <thead>
          <tr style={{ backgroundColor: 'var(--surface-inset)' }}>
            {headers.map((header, i) => (
              <th
                key={i}
                scope="col"
                className="px-3.5 py-2.5 text-xs font-bold align-top"
                style={{ color: 'var(--text-1)', borderBottom: '1px solid var(--border-1)' }}
              >
                <MathText text={header} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rIdx) => (
            <tr key={rIdx}>
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className="px-3.5 py-2.5 align-top text-[13.5px] leading-relaxed"
                  style={{
                    color: cIdx === 0 ? 'var(--text-1)' : 'var(--text-2)',
                    fontWeight: cIdx === 0 ? 600 : 400,
                    borderTop: rIdx === 0 ? 'none' : '1px solid var(--border-1)',
                  }}
                >
                  <MathText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FlowBlock({
  title,
  steps,
  caption,
}: {
  title?: string;
  steps: { label: string; detail?: string }[];
  caption?: string;
}) {
  return (
    <figure className="my-5 space-y-2">
      {title && (
        <p className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
          {title}
        </p>
      )}
      <div className="flex flex-col md:flex-row md:items-stretch gap-2">
        {steps.map((step, i) => (
          <div key={i} className="flex items-center gap-2 md:flex-1 md:flex-col">
            <div
              className="min-w-0 flex-1 w-full rounded-xl border px-3.5 py-3"
              style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-inset)' }}
            >
              <p className="text-sm font-semibold leading-snug" style={{ color: 'var(--text-1)' }}>
                <MathText text={step.label} />
              </p>
              {step.detail && (
                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
                  <MathText text={step.detail} />
                </p>
              )}
            </div>
            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="shrink-0 text-base font-bold md:rotate-90"
                style={{ color: 'var(--sage)' }}
              >
                ↓
              </span>
            )}
          </div>
        ))}
      </div>
      {caption && (
        <figcaption className="text-center text-xs" style={{ color: 'var(--text-3)' }}>
          <MathText text={caption} />
        </figcaption>
      )}
    </figure>
  );
}

function SingleBlock({ block }: { block: NoteBlock }) {
  switch (block.type) {
    case 'text':
      return (
        <p className="text-[15px] leading-7" style={{ color: 'var(--text-2)' }}>
          <MathText text={block.text} />
        </p>
      );

    case 'bullets': {
      if (block.ordered) {
        return (
          <ol
            className="list-decimal space-y-1.5 pl-5 text-[15px] leading-7"
            style={{ color: 'var(--text-2)' }}
          >
            {block.items.map((item, i) => (
              <li key={i}>
                <MathText text={item} />
              </li>
            ))}
          </ol>
        );
      }
      return (
        <ul
          className="list-disc space-y-1.5 pl-5 text-[15px] leading-7 marker:text-[var(--sage)]"
          style={{ color: 'var(--text-2)' }}
        >
          {block.items.map((item, i) => (
            <li key={i}>
              <MathText text={item} />
            </li>
          ))}
        </ul>
      );
    }

    case 'definition':
      return (
        <div
          className="my-4 rounded-r-xl border-l-[3px] py-2.5 pl-4 pr-3"
          style={{ borderColor: 'var(--brand)', backgroundColor: 'var(--surface-inset)' }}
        >
          <p className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
            <MathText text={block.term} />
          </p>
          <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
            <MathText text={block.text} />
          </p>
        </div>
      );

    case 'formula':
      return (
        <div
          className="my-4 rounded-xl border px-4 py-3.5 text-center"
          style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-inset)' }}
        >
          {block.name && (
            <p
              className="mb-1.5 text-[11px] font-bold uppercase tracking-wider"
              style={{ color: 'var(--text-3)' }}
            >
              <MathText text={block.name} />
            </p>
          )}
          <div className="note-formula-display text-[17px] leading-relaxed" style={{ color: 'var(--text-1)' }}>
            <MathText text={block.expression} />
          </div>
          {block.note && (
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
              <MathText text={block.note} />
            </p>
          )}
        </div>
      );

    case 'callout': {
      const meta = CALLOUT_META[block.variant] ?? CALLOUT_META.remember;
      const Icon = meta.Icon;
      return (
        <aside
          className="my-4 rounded-r-xl border-l-[3px] py-3 pl-4 pr-3.5"
          style={{ borderColor: meta.color, backgroundColor: 'var(--surface-inset)' }}
        >
          <p
            className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider"
            style={{ color: meta.color }}
          >
            <Icon className="h-3.5 w-3.5" />
            {block.title || meta.label}
          </p>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
            <MathText text={block.text} />
          </p>
        </aside>
      );
    }

    case 'table':
      return <NoteTable caption={block.caption} headers={block.headers} rows={block.rows} />;

    case 'steps':
      return (
        <div className="my-4 space-y-2">
          {block.title && (
            <p className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
              <MathText text={block.title} />
            </p>
          )}
          <ol className="space-y-2">
            {block.items.map((item, i) => (
              <li key={i} className="flex gap-2.5 text-[15px] leading-7" style={{ color: 'var(--text-2)' }}>
                <span
                  className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                  style={{ backgroundColor: 'var(--surface-inset)', color: 'var(--brand)', border: '1px solid var(--border-1)' }}
                >
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <MathText text={item} />
                </span>
              </li>
            ))}
          </ol>
        </div>
      );

    case 'derivation':
      return (
        <div
          className="my-4 rounded-xl border p-4 space-y-3"
          style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-inset)' }}
        >
          <p className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
            Derivation · <MathText text={block.title} />
          </p>
          <ol className="space-y-2">
            {block.steps.map((step, i) => (
              <li key={i} className="flex gap-2.5 text-sm leading-7" style={{ color: 'var(--text-2)' }}>
                <span className="mt-0.5 font-mono-tabular text-xs font-bold" style={{ color: 'var(--brand)' }}>
                  {i + 1}.
                </span>
                <span className="min-w-0 flex-1">
                  <MathText text={step} />
                </span>
              </li>
            ))}
          </ol>
          <div
            className="rounded-lg border px-3.5 py-2.5 text-sm font-semibold"
            style={{ borderColor: 'var(--sage)', backgroundColor: 'var(--surface-card, var(--surface))', color: 'var(--text-1)' }}
          >
            <span className="mr-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--sage)' }}>
              Result
            </span>
            <MathText text={block.result} />
          </div>
        </div>
      );

    case 'equation':
      return (
        <div
          className="my-4 rounded-xl border px-4 py-3.5 space-y-1.5"
          style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-inset)' }}
        >
          <div className="note-formula-display text-center text-[16px] leading-relaxed" style={{ color: 'var(--text-1)' }}>
            <MathText text={block.equation} />
          </div>
          {block.condition && (
            <p className="text-center text-xs font-semibold" style={{ color: 'var(--brand)' }}>
              Condition: <MathText text={block.condition} />
            </p>
          )}
          {block.note && (
            <p className="text-center text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
              <MathText text={block.note} />
            </p>
          )}
        </div>
      );

    case 'mechanism':
      return (
        <div
          className="my-4 rounded-xl border p-4 space-y-2.5"
          style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-inset)' }}
        >
          <p className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
            Mechanism · <MathText text={block.title} />
          </p>
          <ol className="space-y-2">
            {block.steps.map((step, i) => (
              <li key={i} className="flex gap-2.5 text-sm leading-7" style={{ color: 'var(--text-2)' }}>
                <span
                  className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                  style={{ backgroundColor: 'var(--surface-card, var(--surface))', color: 'var(--amber)', border: '1px solid var(--border-1)' }}
                >
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <MathText text={step} />
                </span>
              </li>
            ))}
          </ol>
          {block.note && (
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
              <MathText text={block.note} />
            </p>
          )}
        </div>
      );

    case 'flow':
      return <FlowBlock title={block.title} steps={block.steps} caption={block.caption} />;

    case 'diagram':
      return (
        <figure className="my-5 space-y-2">
          <div
            className="note-diagram rounded-xl border p-4 sm:p-5"
            style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-inset)' }}
            role="img"
            aria-label={block.title}
            dangerouslySetInnerHTML={{ __html: block.svg }}
          />
          <figcaption className="text-center text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
            <span className="font-semibold" style={{ color: 'var(--text-2)' }}>
              {block.title}
            </span>
            {block.caption ? (
              <>
                {' — '}
                <MathText text={block.caption} />
              </>
            ) : null}
          </figcaption>
        </figure>
      );

    default:
      return null;
  }
}

export function NoteBlocks({ blocks }: { blocks: NoteBlock[] }) {
  return (
    <div className="space-y-3.5">
      {blocks.map((block, i) => (
        <SingleBlock key={i} block={block} />
      ))}
    </div>
  );
}

export function FormulaKindBadge({ kind }: { kind: string }) {
  const labels: Record<string, string> = {
    formula: 'Formula',
    rule: 'Rule',
    definition: 'Definition',
    theorem: 'Theorem',
    equation: 'Equation',
  };
  return (
    <span
      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
      style={{ backgroundColor: 'var(--surface-inset)', color: 'var(--text-3)', border: '1px solid var(--border-1)' }}
    >
      <Repeat className="h-3 w-3" />
      {labels[kind] || kind}
    </span>
  );
}
