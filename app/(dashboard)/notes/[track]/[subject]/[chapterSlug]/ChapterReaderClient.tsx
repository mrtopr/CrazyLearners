'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  Circle,
  ExternalLink,
  FileText,
  Layers,
  Lightbulb,
  ListChecks,
  Printer,
  Sigma,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import type { ChapterNoteEntry } from '@/lib/chapter-notes';
import { useStudyStore } from '@/lib/study-store';
import { MathText } from '@/app/components/MathText';
import { FormulaCutoutCard } from '@/app/components/ChapterVisuals';
import { NoteBlocks, FormulaKindBadge } from '@/app/components/NoteBlocks';
import { FlashcardDeck } from '@/app/components/FlashcardDeck';
import { deriveFlashcards } from '@/lib/flashcards';

interface JumpLink {
  href: string;
  label: string;
}

function JumpNav({ links }: { links: JumpLink[] }) {
  if (links.length === 0) return null;
  return (
    <>
      {/* Desktop / tablet: inline section jump chips */}
      <nav
        aria-label="Jump to chapter section"
        className="hidden md:flex flex-wrap items-center gap-1.5 no-print"
      >
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="inline-flex items-center rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--brand)]"
            style={{
              borderColor: 'var(--border-1)',
              backgroundColor: 'var(--surface-inset)',
              color: 'var(--text-2)',
            }}
          >
            {link.label}
          </a>
        ))}
      </nav>

      {/* Mobile: compact jump menu */}
      <details className="md:hidden relative no-print">
        <summary
          className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold"
          style={{
            borderColor: 'var(--border-1)',
            backgroundColor: 'var(--surface-inset)',
            color: 'var(--text-1)',
          }}
        >
          Jump to section
          <ChevronDown className="h-3.5 w-3.5" />
        </summary>
        <div
          className="absolute left-0 right-0 z-30 mt-2 max-h-80 overflow-y-auto rounded-xl border p-2 shadow-lg"
          style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-card)' }}
        >
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-[var(--surface-inset)]"
              style={{ color: 'var(--text-2)' }}
            >
              {link.label}
            </a>
          ))}
        </div>
      </details>
    </>
  );
}

export default function ChapterReaderClient({
  note,
  currentHref,
}: {
  note: ChapterNoteEntry;
  currentHref: string;
}) {
  const v2 = Array.isArray(note.conceptNotes) && note.conceptNotes.length > 0;
  const conceptSections = note.conceptNotes ?? [];
  const legacySections = note.sections ?? [];
  const formulaSheet = note.formulaSheet ?? [];
  const legacyFormulas = note.formulas ?? [];
  const examples = note.solvedExamples ?? [];
  const importantQuestions = note.importantQuestions ?? [];
  const mcqs = note.mcqs ?? [];
  const rapidRevision = note.rapidRevision ?? [];
  const ncertHighlights = note.ncertHighlights ?? [];
  const mnemonics = note.mnemonics ?? [];
  const faqs = note.faqs ?? [];
  const subjectComponents = note.subjectComponents ?? [];

  const [mcqPicks, setMcqPicks] = useState<Record<number, number>>({});
  const pickMcq = (qIdx: number, optIdx: number) =>
    setMcqPicks((prev) => (prev[qIdx] !== undefined ? prev : { ...prev, [qIdx]: optIdx }));

  // Printing a closed <details> prints only its summary. Open every answer
  // while printing and restore the student's state afterwards.
  useEffect(() => {
    let restore: (() => void) | null = null;
    const openForPrint = () => {
      if (restore) return;
      const nodes = Array.from(
        document.querySelectorAll<HTMLDetailsElement>('.notes-print-area details'),
      );
      const previous = nodes.map((node) => node.open);
      nodes.forEach((node) => {
        node.open = true;
      });
      restore = () => {
        nodes.forEach((node, index) => {
          node.open = previous[index];
        });
        restore = null;
      };
    };
    const closeAfterPrint = () => restore?.();
    window.addEventListener('beforeprint', openForPrint);
    window.addEventListener('afterprint', closeAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', openForPrint);
      window.removeEventListener('afterprint', closeAfterPrint);
      restore?.();
    };
  }, []);

  const mcqAnswered = Object.keys(mcqPicks).length;
  const mcqScore = mcqs.reduce(
    (score, q, i) => score + (mcqPicks[i] === q.correctIndex ? 1 : 0),
    0,
  );

  const { bookmarks, toggleBookmark, completedChapters, toggleChapter } = useStudyStore();
  const isSaved = bookmarks.some((b) => b.id === note.id);
  const isCompleted = completedChapters.includes(note.id);

  const flashCards = useMemo(() => deriveFlashcards(note), [note]);

  const hasFormulaSection = v2 ? formulaSheet.length > 0 : legacyFormulas.length > 0;

  const jumpLinks: JumpLink[] = [
    ...(note.overview ? [{ href: '#overview', label: 'Overview' }] : []),
    ...(conceptSections.length > 0
      ? [{ href: '#detailed-notes', label: 'Concept Notes' }]
      : []),
    ...(subjectComponents.length > 0
      ? [{ href: '#subject-components', label: 'Subject Tools' }]
      : []),
    ...(hasFormulaSection ? [{ href: '#formula-sheet', label: 'Formulas & Rules' }] : []),
    ...(examples.length > 0 ? [{ href: '#solved-examples', label: 'Solved Examples' }] : []),
    ...(importantQuestions.length > 0
      ? [{ href: '#important-questions', label: 'Important Questions' }]
      : []),
    ...(mcqs.length > 0 ? [{ href: '#mcq-practice', label: 'MCQ Practice' }] : []),
    ...(rapidRevision.length > 0 || ncertHighlights.length > 0 || mnemonics.length > 0
      ? [{ href: '#rapid-revision', label: 'Rapid Revision' }]
      : []),
    ...(flashCards.length > 0 ? [{ href: '#flashcards', label: 'Flashcards' }] : []),
    ...(faqs.length > 0 ? [{ href: '#faqs', label: 'FAQs' }] : []),
    ...(note.checklist && note.checklist.length > 0
      ? [{ href: '#chapter-checklist', label: 'Checklist' }]
      : []),
  ];

  return (
    <div className="space-y-7">
      {/* Study controls: jump nav + bookmark / completion / print */}
      <div className="surface-card p-3.5 sm:p-4 flex flex-col gap-3 no-print">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0 space-y-2">
            {note.overview ? (
              <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                {note.sections ? 'Chapter sections' : 'Inside this chapter'}
              </p>
            ) : null}
            <JumpNav links={jumpLinks} />
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                toggleBookmark({
                  id: note.id,
                  title: `Cl ${note.classGrade} ${note.subject}: ${note.title}`,
                  type: 'NCERT',
                  href: currentHref,
                  subject: note.subject,
                })
              }
              className="btn btn-secondary text-xs py-2 px-3"
            >
              {isSaved ? (
                <BookmarkCheck className="w-3.5 h-3.5" style={{ color: 'var(--brand)' }} />
              ) : (
                <Bookmark className="w-3.5 h-3.5" />
              )}
              {isSaved ? 'Saved' : 'Bookmark'}
            </button>
            <button
              type="button"
              onClick={() => toggleChapter(note.id)}
              className="btn btn-secondary text-xs py-2 px-3"
              style={{
                borderColor: isCompleted ? 'var(--sage)' : undefined,
                backgroundColor: isCompleted ? 'var(--sage-soft)' : undefined,
                color: isCompleted ? 'var(--sage)' : undefined,
              }}
            >
              {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
              {isCompleted ? 'Completed' : 'Mark Done'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-primary text-xs py-2 px-3"
              title="Print the full chapter or save it as a PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
          </div>
        </div>
      </div>

      {v2 && note.overview ? (
        <section
          id="overview"
          className="surface-card p-5 sm:p-6 space-y-4"
          aria-labelledby="chapter-overview-heading"
        >
          <div className="space-y-2">
            <h2
              id="chapter-overview-heading"
              className="text-lg sm:text-xl font-bold"
              style={{ color: 'var(--text-1)' }}
            >
              Chapter Overview
            </h2>
            <p className="text-[15px] leading-7" style={{ color: 'var(--text-2)' }}>
              <MathText text={note.overview.introduction} />
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--brand)' }}>
                What you will learn
              </h3>
              <ul className="space-y-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                {note.overview.learningObjectives.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--sage)' }} />
                    <span><MathText text={item} /></span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              {note.quickSummary && note.quickSummary.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--amber)' }}>
                    Quick summary
                  </h3>
                  <ul className="space-y-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                    {note.quickSummary.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: 'var(--amber)' }} />
                        <span><MathText text={item} /></span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {note.overview.examRelevance && note.overview.examRelevance.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                    Exam relevance · {note.examTags.join(' · ')}
                  </h3>
                  <ul className="space-y-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                    {note.overview.examRelevance.map((item, i) => (
                      <li key={i}><MathText text={item} /></li>
                    ))}
                  </ul>
                </div>
              )}
              {note.overview.prerequisites && note.overview.prerequisites.length > 0 && (
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
                  <span className="font-bold" style={{ color: 'var(--text-2)' }}>Before you start: </span>
                  {note.overview.prerequisites.join(' · ')}
                </p>
              )}
            </div>
          </div>

          {conceptSections.length > 0 && (
            <div className="pt-4 border-t" style={{ borderColor: 'var(--border-1)' }}>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                Detailed concept notes
              </h3>
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-1.5">
                {conceptSections.map((section, i) => (
                  <li key={i}>
                    <a
                      href={`#section-${i}`}
                      className="flex items-start gap-2 text-sm font-medium hover:underline"
                      style={{ color: 'var(--text-2)' }}
                    >
                      <span
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                        style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-contrast)' }}
                      >
                        {i + 1}
                      </span>
                      <span><MathText text={section.heading} /></span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      ) : (
        <div className="surface-card p-5 sm:p-6 space-y-3 no-print">
          <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>
            Chapter at a glance
          </h2>
          <div className="flex flex-wrap gap-1.5">
            <span className="badge badge-neutral">{legacySections.length} sections</span>
            {legacyFormulas.length > 0 && (
              <span className="badge badge-neutral">{legacyFormulas.length} formula cutouts</span>
            )}
            <span className="badge badge-neutral">{examples.length} worked examples</span>
            {importantQuestions.length > 0 && (
              <span className="badge badge-neutral">{importantQuestions.length} important questions</span>
            )}
            {mcqs.length > 0 && <span className="badge badge-neutral">{mcqs.length} exam MCQs</span>}
            <span className="badge badge-neutral">{note.readTime} read</span>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-1.5">
            {legacySections.map((section, i) => (
              <li key={i}>
                <a
                  href={`#section-${i}`}
                  className="flex items-start gap-2 text-sm font-medium hover:underline"
                  style={{ color: 'var(--text-2)' }}
                >
                  <span
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                    style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-contrast)' }}
                  >
                    {i + 1}
                  </span>
                  <span><MathText text={section.heading} /></span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* ---------------- Detailed Concept Notes ---------------- */}
      <div className="notes-print-area space-y-8">
        {v2 ? (
          <section id="detailed-notes" className="space-y-7">
            {conceptSections.map((section, idx) => (
              <section key={idx} id={`section-${idx}`} className="scroll-mt-24">
                <h2
                  className="mb-3 border-l-4 pb-2 pl-3 text-xl sm:text-[1.375rem] font-bold leading-snug tracking-tight"
                  style={{ borderColor: 'var(--brand)', borderBottom: '1px solid var(--border-1)', color: 'var(--text-1)' }}
                >
                  <span className="mr-2 font-mono-tabular text-sm font-bold" style={{ color: 'var(--brand)' }}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <MathText text={section.heading} />
                </h2>
                <NoteBlocks blocks={section.blocks} />
              </section>
            ))}
          </section>
        ) : (
          <section id="detailed-notes" className="prose-editorial max-w-none">
            {legacySections.map((section, idx) => (
              <section key={idx} id={`section-${idx}`} className="mb-8 scroll-mt-24">
                <h2><MathText text={section.heading} /></h2>
                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx}><MathText text={p} /></p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul>
                    {section.bullets.map((b, bIdx) => (
                      <li key={bIdx}><MathText text={b} /></li>
                    ))}
                  </ul>
                )}
                {section.callout && (
                  <div
                    className="my-4 rounded-r-xl border-l-[3px] py-3 pl-4 pr-3.5 not-prose"
                    style={{ borderColor: 'var(--amber)', backgroundColor: 'var(--surface-inset)' }}
                  >
                    <p className="mb-1 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--amber)' }}>
                      Remember this
                    </p>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                      <MathText text={section.callout} />
                    </p>
                  </div>
                )}
                {section.table && (
                  <div className="surface-card overflow-x-auto my-5 not-prose">
                    <table>
                      {section.table.caption && <caption>{section.table.caption}</caption>}
                      <thead>
                        <tr>
                          {section.table.headers.map((header, hIdx) => (
                            <th key={hIdx} scope="col"><MathText text={header} /></th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx}><MathText text={cell} /></td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </section>
        )}

        {/* Subject-specific components (v2) */}
        {v2 && subjectComponents.length > 0 && (
          <section id="subject-components" className="space-y-6 pt-2">
            <div>
              <h2 className="text-xl font-bold" style={{ color: 'var(--text-1)' }}>
                Subject-Specific Study Tools
              </h2>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-3)' }}>
                Derivations, mechanisms, diagrams, timelines and formats for {note.title}.
              </p>
            </div>
            {subjectComponents.map((component, idx) => (
              <section
                key={idx}
                id={`component-${idx}`}
                className="surface-card p-5 sm:p-6 space-y-3 scroll-mt-24 break-avoid"
              >
                <p
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--brand)' }}
                >
                  {component.kind}
                </p>
                <h3 className="text-lg font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                  <MathText text={component.title} />
                </h3>
                <NoteBlocks blocks={component.blocks} />
              </section>
            ))}
          </section>
        )}

        {/* ---------------- Solved Examples ---------------- */}
        {examples.length > 0 && (
          <section id="solved-examples" className="space-y-4 pt-5 border-t scroll-mt-24" style={{ borderColor: 'var(--border-1)' }}>
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
                <Lightbulb className="w-5 h-5" style={{ color: 'var(--amber)' }} />
                Solved Examples
              </h2>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-3)' }}>
                Try each problem first, then compare your reasoning with the worked solution.
              </p>
            </div>
            <div className="space-y-4">
              {examples.map((ex, eIdx) => (
                <article key={eIdx} className="surface-card p-5 space-y-3 break-avoid">
                  <h3 className="text-sm sm:text-base font-bold" style={{ color: 'var(--text-1)' }}>
                    <MathText text={ex.title} />
                  </h3>
                  <div className="surface-inset rounded-lg p-3.5 text-sm leading-relaxed" style={{ color: 'var(--text-1)' }}>
                    <p className="mb-1 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                      Problem
                    </p>
                    <p><MathText text={ex.problem} /></p>
                  </div>
                  <ol className="space-y-1.5 text-sm pl-5 list-decimal" style={{ color: 'var(--text-2)' }}>
                    {ex.solutionSteps.map((step, sIdx) => (
                      <li key={sIdx} className="leading-relaxed pl-1">
                        <MathText text={step} />
                      </li>
                    ))}
                  </ol>
                  <div className="pt-3 border-t flex items-start gap-2.5 flex-wrap" style={{ borderColor: 'var(--border-1)' }}>
                    <span
                      className="inline-block rounded-md border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide"
                      style={{ borderColor: 'var(--sage)', color: 'var(--sage)' }}
                    >
                      Answer
                    </span>
                    <span className="text-sm font-bold leading-relaxed min-w-0 flex-1" style={{ color: 'var(--text-1)' }}>
                      <MathText text={ex.finalAnswer} />
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ---------------- Important Questions ---------------- */}
        {importantQuestions.length > 0 && (
          <section id="important-questions" className="space-y-4 pt-5 border-t scroll-mt-24" style={{ borderColor: 'var(--border-1)' }}>
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
                <ListChecks className="w-5 h-5" style={{ color: 'var(--brand)' }} />
                Important Questions
              </h2>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-3)' }}>
                {importantQuestions.length} exam-style questions with worked answers. Write your answer first, then reveal.
              </p>
            </div>
            <div className="space-y-3">
              {importantQuestions.map((q, qIdx) => (
                <article key={qIdx} className="surface-card p-5 space-y-3 break-avoid">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="badge badge-neutral font-mono-tabular">Q{qIdx + 1}</span>
                    <span className="badge badge-terracotta">{q.marks} mark{q.marks === 1 ? '' : 's'}</span>
                    <span className="badge badge-cobalt">{q.tag}</span>
                  </div>
                  <p className="text-sm sm:text-base font-semibold leading-relaxed" style={{ color: 'var(--text-1)' }}>
                    <MathText text={q.question} />
                  </p>
                  <details className="group">
                    <summary
                      className="inline-flex cursor-pointer list-none items-center gap-1.5 text-xs font-bold hover:underline"
                      style={{ color: 'var(--brand)' }}
                    >
                      <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                      Reveal worked answer
                    </summary>
                    <div className="mt-3 surface-inset rounded-lg p-4 text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                      <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--sage)' }}>
                        Worked answer
                      </p>
                      <MathText text={q.answer} />
                    </div>
                  </details>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ---------------- MCQ Practice ---------------- */}
        {mcqs.length > 0 && (
          <section id="mcq-practice" className="space-y-4 pt-5 border-t scroll-mt-24 no-print" style={{ borderColor: 'var(--border-1)' }}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
                  <Target className="w-5 h-5" style={{ color: 'var(--brand)' }} />
                  Practice MCQs
                </h2>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-3)' }}>
                  {mcqs.length} exam-pattern questions. Pick an option to check it instantly — your first choice is recorded.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {mcqAnswered > 0 && (
                  <span className="badge badge-sage font-mono-tabular" aria-live="polite">
                    Score {mcqScore}/{mcqs.length}
                    {mcqAnswered === mcqs.length
                      ? mcqScore === mcqs.length
                        ? ' · Perfect'
                        : mcqScore >= Math.ceil(mcqs.length / 2)
                          ? ' · Good'
                          : ' · Revise and retry'
                      : ''}
                  </span>
                )}
                {mcqAnswered > 0 && (
                  <button
                    type="button"
                    onClick={() => setMcqPicks({})}
                    className="btn btn-secondary text-xs py-1.5 px-2.5"
                  >
                    Retry
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {mcqs.map((q, qIdx) => {
                const picked = mcqPicks[qIdx];
                const answered = picked !== undefined;
                const isRight = picked === q.correctIndex;
                return (
                  <article key={qIdx} className="surface-card p-5 space-y-3 break-avoid">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="badge badge-neutral font-mono-tabular">Q{qIdx + 1}</span>
                      <span className="badge badge-cobalt">{q.tag}</span>
                    </div>
                    <p className="text-sm sm:text-base font-semibold leading-relaxed" style={{ color: 'var(--text-1)' }}>
                      <MathText text={q.question} />
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = picked === oIdx;
                        const isCorrectOpt = oIdx === q.correctIndex;
                        let borderColor = 'var(--border-1)';
                        let background = 'var(--surface-card)';
                        if (answered && isCorrectOpt) {
                          borderColor = 'var(--sage)';
                          background = 'var(--sage-soft)';
                        } else if (answered && isPicked) {
                          borderColor = 'var(--danger)';
                          background = 'var(--danger-soft)';
                        } else if (answered) {
                          background = 'var(--surface-inset)';
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={answered}
                            onClick={() => pickMcq(qIdx, oIdx)}
                            aria-pressed={isPicked}
                            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm transition-colors ${
                              answered ? 'cursor-default' : 'cursor-pointer hover:border-[var(--brand)]'
                            }`}
                            style={{ borderColor, backgroundColor: background }}
                          >
                            <span
                              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                              style={{
                                backgroundColor: answered && isCorrectOpt ? 'var(--sage)' : answered && isPicked ? 'var(--danger)' : 'var(--brand)',
                                color: '#fff',
                              }}
                            >
                              {answered && isCorrectOpt ? '✓' : answered && isPicked ? '✗' : String.fromCharCode(65 + oIdx)}
                            </span>
                            <span className="min-w-0 flex-1 leading-relaxed" style={{ color: 'var(--text-1)' }}>
                              <MathText text={opt} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <div className="surface-inset rounded-lg p-4 text-sm leading-relaxed space-y-1.5" style={{ color: 'var(--text-2)' }}>
                        <p
                          className="text-[11px] font-bold uppercase tracking-wider"
                          style={{ color: isRight ? 'var(--sage)' : 'var(--danger)' }}
                        >
                          {isRight
                            ? 'Correct'
                            : `Not quite — correct option: ${String.fromCharCode(65 + q.correctIndex)}`}
                        </p>
                        <MathText text={q.explanation} />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* ---------------- Formula Sheet ---------------- */}
      {hasFormulaSection && (
        <section id="formula-sheet" className="pt-5 border-t space-y-4 scroll-mt-24" style={{ borderColor: 'var(--border-1)' }}>
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
              <Sigma className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              {v2 ? 'Formula Sheet, Rules & Key Definitions' : 'Formula Cutouts & Exam Traps'}
            </h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-3)' }}>
              {v2
                ? `${formulaSheet.length} must-know ${formulaSheet.length === 1 ? 'item' : 'items'} for ${note.title}, with symbols, conditions and exam notes.`
                : `${legacyFormulas.length} must-know formulas for ${note.title}, with units and the trap in each one.`}
            </p>
          </div>

          {v2 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(['formula', 'equation', 'theorem', 'rule', 'definition'] as const).flatMap((kind) =>
                formulaSheet
                  .filter((item) => item.kind === kind)
                  .map((item, i) => (
                    <article
                      key={`${kind}-${i}`}
                      className="surface-card p-4 sm:p-5 space-y-2.5 break-avoid"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                          <MathText text={item.name} />
                        </h3>
                        <FormulaKindBadge kind={item.kind} />
                      </div>
                      <div
                        className="surface-inset rounded-lg px-4 py-3 text-[15px] leading-relaxed overflow-x-auto"
                        style={{ color: 'var(--text-1)' }}
                      >
                        <MathText text={item.expression} />
                      </div>
                      {item.variables && (
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-2)' }}>
                          <span className="font-bold" style={{ color: 'var(--text-1)' }}>Symbols: </span>
                          <MathText text={item.variables} />
                        </p>
                      )}
                      {item.conditions && (
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-2)' }}>
                          <span className="font-bold" style={{ color: 'var(--text-1)' }}>Condition: </span>
                          <MathText text={item.conditions} />
                        </p>
                      )}
                      {item.examNote && (
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
                          <span className="font-bold" style={{ color: 'var(--amber)' }}>Exam note: </span>
                          <MathText text={item.examNote} />
                        </p>
                      )}
                    </article>
                  )),
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              {legacyFormulas.map((item, fIdx) => (
                <FormulaCutoutCard key={fIdx} item={item} index={fIdx} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* ---------------- Rapid Revision ---------------- */}
      {(rapidRevision.length > 0 || ncertHighlights.length > 0 || mnemonics.length > 0) && (
        <section id="rapid-revision" className="pt-5 border-t space-y-4 scroll-mt-24" style={{ borderColor: 'var(--border-1)' }}>
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
              <Zap className="w-5 h-5" style={{ color: 'var(--sage)' }} />
              Rapid Revision
            </h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-3)' }}>
              A short recall sheet — use it after you have studied the notes and attempted the questions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {rapidRevision.length > 0 && (
              <div className="surface-card p-5 space-y-3 break-avoid">
                <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--brand)' }}>
                  <Sparkles className="w-4 h-4" />
                  Must-remember points
                </h3>
                <ul className="space-y-2 text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                  {rapidRevision.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono-tabular text-xs font-bold mt-0.5" style={{ color: 'var(--brand)' }}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span><MathText text={pt} /></span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-4">
              {ncertHighlights.length > 0 && (
                <div className="surface-inset p-5 space-y-2.5 break-avoid">
                  <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--amber)' }}>
                    <AlertTriangle className="w-4 h-4" />
                    Exam traps & NCERT focus
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                    {ncertHighlights.map((hl, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: 'var(--amber)' }} />
                        <span><MathText text={hl} /></span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {mnemonics.length > 0 && (
                <div className="surface-inset p-5 space-y-2.5 break-avoid">
                  <h3 className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                    Memory hooks & shortcuts
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                    {mnemonics.map((m, idx) => (
                      <li key={idx}>→ <MathText text={m} /></li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- Flashcards ---------------- */}
      {flashCards.length > 0 && (
        <section id="flashcards" className="pt-5 border-t space-y-4 scroll-mt-24 no-print" style={{ borderColor: 'var(--border-1)' }}>
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
              <Layers className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              Active-Recall Flashcards
            </h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-3)' }}>
              {flashCards.length} cards built from this chapter. Flip, grade and repeat the ones you miss.
            </p>
          </div>
          <FlashcardDeck cards={flashCards} />
        </section>
      )}

      {/* ---------------- Checklist ---------------- */}
      {note.checklist && note.checklist.length > 0 && (
        <section id="chapter-checklist" className="pt-5 border-t space-y-3 scroll-mt-24" style={{ borderColor: 'var(--border-1)' }}>
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-1)' }}>
            Chapter Checklist
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-3)' }}>
            Tick each statement only when you can explain it without looking at the notes.
          </p>
          <ul className="surface-card p-5 space-y-2.5">
            {note.checklist.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border"
                  style={{ borderColor: 'var(--border-2, var(--border-1))' }}
                />
                <span><MathText text={item} /></span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ---------------- FAQs ---------------- */}
      {faqs.length > 0 && (
        <section id="faqs" className="surface-card p-5 sm:p-6 space-y-3 scroll-mt-24">
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-1)' }}>
            Frequently Asked Questions
          </h2>
          <div className="divide-y" style={{ borderColor: 'var(--border-1)' }}>
            {faqs.map((faq, idx) => (
              <details key={idx} className="group py-3 first:pt-0 last:pb-0">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-sm font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                  <span><MathText text={faq.question} /></span>
                  <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 transition-transform group-open:rotate-180" style={{ color: 'var(--text-3)' }} />
                </summary>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                  <MathText text={faq.answer} />
                </p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* ---------------- Official PDFs ---------------- */}
      {note.additionalPdfs && note.additionalPdfs.length > 0 && (
        <section className="surface-inset p-5 space-y-3 no-print">
          <h2 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--text-1)' }}>
            <FileText className="w-4 h-4" style={{ color: 'var(--text-3)' }} />
            Official NCERT PDF References (Optional)
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {note.additionalPdfs.map((pdf) => (
              <div key={pdf.label} className="flex flex-wrap items-center gap-2">
                <Link href={pdf.readerHref} className="btn btn-secondary text-xs py-1.5 px-3">
                  <FileText className="w-3.5 h-3.5" style={{ color: 'var(--brand)' }} />
                  {pdf.label}
                </Link>
                {pdf.externalUrl && (
                  <a
                    href={pdf.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold inline-flex items-center gap-1 hover:underline"
                    style={{ color: 'var(--text-3)' }}
                  >
                    Direct Source <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
