'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Sigma,
  Zap,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  ExternalLink,
  AlertTriangle,
  Sparkles,
  FileText,
  Lightbulb,
} from 'lucide-react';
import { ChapterNoteEntry } from '@/lib/chapter-notes';
import { useStudyStore } from '@/lib/study-store';
import { MathText } from '@/app/components/MathText';
import { ChapterDiagram, FormulaCutoutCard, StickyNote } from '@/app/components/ChapterVisuals';
import { FlashcardDeck } from '@/app/components/FlashcardDeck';
import { deriveFlashcards } from '@/lib/flashcards';
import { Printer, Route, Layers, ChevronDown, ListChecks, Target } from 'lucide-react';

type FocusView = 'all' | 'notes' | 'formulas' | 'revision' | 'flashcards';

export default function ChapterReaderClient({
  note,
  currentHref,
}: {
  note: ChapterNoteEntry;
  currentHref: string;
}) {
  const [focusView, setFocusView] = useState<FocusView>('all');
  const [openQuestions, setOpenQuestions] = useState<Set<number>>(new Set());
  const [mcqPicks, setMcqPicks] = useState<Record<number, number>>({});
  const pickMcq = (qIdx: number, optIdx: number) =>
    setMcqPicks((prev) => (prev[qIdx] !== undefined ? prev : { ...prev, [qIdx]: optIdx }));
  const mcqScore = (note.mcqs ?? []).reduce(
    (score, q, i) => score + (mcqPicks[i] === q.correctIndex ? 1 : 0),
    0,
  );
  const mcqAnswered = Object.keys(mcqPicks).length;
  const toggleQuestion = (idx: number) =>
    setOpenQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  const { bookmarks, toggleBookmark, completedChapters, toggleChapter } = useStudyStore();

  const isSaved = bookmarks.some((b) => b.id === note.id);
  const isCompleted = completedChapters.includes(note.id);

  const showNotes = focusView === 'all' || focusView === 'notes';
  const showFormulas = focusView === 'all' || focusView === 'formulas';
  const showRevision = focusView === 'all' || focusView === 'revision';

  const flashCards = deriveFlashcards(note);

  return (
    <div className="space-y-8">
      {/* Study Controls & Section Switcher */}
      <div className="surface-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Chapter study sections">
          {[
            { id: 'all', label: 'Complete Chapter (All-in-One)', icon: BookOpen },
            { id: 'notes', label: 'Detailed Notes', icon: BookOpen },
            ...(note.formulas.length > 0
              ? [{ id: 'formulas', label: `Important Formulas (${note.formulas.length})`, icon: Sigma }]
              : []),
            { id: 'revision', label: 'Rapid Revision (5-Min)', icon: Zap },
            { id: 'flashcards', label: `Flashcards (${flashCards.length})`, icon: Layers },
          ].map(({ id, label, icon: Icon }) => {
            const active = focusView === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFocusView(id as FocusView)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--brand)' : 'var(--surface-inset)',
                  borderColor: active ? 'var(--brand)' : 'var(--border-1)',
                  color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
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
            {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" style={{ color: 'var(--brand)' }} /> : <Bookmark className="w-3.5 h-3.5" />}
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
        </div>
      </div>

      {/* Visual hero: concept diagram + chapter roadmap */}
      <div className="surface-card p-5 sm:p-6 grid grid-cols-1 gap-6 md:grid-cols-2 items-center no-print">
        <ChapterDiagram subjectSlug={note.subjectSlug} title={note.title} />
        <div className="space-y-4">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
              <Route className="w-4 h-4" style={{ color: 'var(--brand)' }} />
              Chapter at a glance
            </h2>
            <div className="flex flex-wrap gap-1.5 mt-3">
              <span className="badge badge-neutral">{note.sections.length} sections</span>
              {note.formulas.length > 0 && (
                <span className="badge badge-neutral">{note.formulas.length} formula cutouts</span>
              )}
              <span className="badge badge-neutral">{note.solvedExamples?.length ?? 0} worked examples</span>
              {(note.importantQuestions?.length ?? 0) > 0 && (
                <span className="badge badge-neutral">{note.importantQuestions?.length} important questions</span>
              )}
              {(note.mcqs?.length ?? 0) > 0 && (
                <span className="badge badge-neutral">{note.mcqs?.length} exam MCQs</span>
              )}
              <span className="badge badge-neutral">{note.readTime} read</span>
            </div>
          </div>
          <ol className="space-y-1.5">
            {note.sections.map((section, i) => (
              <li key={i}>
                <a href={`#section-${i}`} className="flex items-center gap-2.5 text-sm font-medium hover:underline" style={{ color: 'var(--text-2)' }}>
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                    style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-contrast)' }}
                  >
                    {i + 1}
                  </span>
                  <span className="truncate">{section.heading}</span>
                </a>
              </li>
            ))}
          </ol>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
            Formula cutouts below are printable — tap <strong>Print handout</strong> in the formula sheet to stick them on your wall.
          </p>
        </div>
      </div>

      {/* PILLAR 1: COMPLETE DETAILED READABLE TEXT NOTES */}
      {showNotes && (
        <section id="detailed-notes" className="space-y-6">
          <div className="prose-editorial max-w-none">
            {note.sections.map((section, idx) => (
              <section key={idx} id={`section-${idx}`} className="mb-8">
                <h2>{section.heading}</h2>
                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx}>
                    <MathText text={p} />
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul>
                    {section.bullets.map((b, bIdx) => (
                      <li key={bIdx}>
                        <MathText text={b} />
                      </li>
                    ))}
                  </ul>
                )}
                {section.callout && (
                  <StickyNote className="my-5">
                    <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--amber)' }}>
                      Remember this
                    </p>
                    <p className="text-sm leading-relaxed">
                      <MathText text={section.callout} />
                    </p>
                  </StickyNote>
                )}
                {section.table && (
                  <div className="surface-card overflow-x-auto my-5">
                    <table>
                      {section.table.caption && <caption>{section.table.caption}</caption>}
                      <thead>
                        <tr>
                          {section.table.headers.map((header) => (
                            <th key={header} scope="col">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx}>
                                <MathText text={cell} />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Solved Examples */}
          {note.solvedExamples && note.solvedExamples.length > 0 && (
            <div className="space-y-4 pt-4 border-t" style={{ borderColor: 'var(--border-1)' }}>
              <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
                <Lightbulb className="w-5 h-5" style={{ color: 'var(--amber)' }} />
                Worked Illustrative Examples
              </h2>
              <div className="space-y-4">
                {note.solvedExamples.map((ex, eIdx) => (
                  <article key={eIdx} className="surface-card p-5 space-y-3">
                    <h3 className="text-sm sm:text-base font-bold" style={{ color: 'var(--text-1)' }}>
                      {ex.title}
                    </h3>
                    <p className="text-sm leading-relaxed surface-inset p-3.5 rounded-lg" style={{ color: 'var(--text-1)' }}>
                      <MathText text={ex.problem} />
                    </p>
                    <ol className="space-y-1.5 text-sm pl-4 list-decimal" style={{ color: 'var(--text-2)' }}>
                      {ex.solutionSteps.map((step, sIdx) => (
                        <li key={sIdx} className="leading-relaxed">
                          <MathText text={step} />
                        </li>
                      ))}
                    </ol>
                    <div className="pt-3 border-t flex items-center gap-2.5 flex-wrap" style={{ borderColor: 'var(--border-1)' }}>
                      <span
                        className="inline-block -rotate-1 rounded-md border-2 px-2.5 py-1 text-xs font-bold uppercase tracking-wide"
                        style={{ borderColor: 'var(--sage)', color: 'var(--sage)' }}
                      >
                        Answer
                      </span>
                      <span className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                        <MathText text={ex.finalAnswer} />
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Important exam questions with worked answers */}
          {note.importantQuestions && note.importantQuestions.length > 0 && (
            <div className="space-y-4 pt-4 border-t" style={{ borderColor: 'var(--border-1)' }}>
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
                  <ListChecks className="w-5 h-5" style={{ color: 'var(--brand)' }} />
                  Important Questions — Exam Favourites
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
                  {note.importantQuestions.length} must-practice questions from {note.title}, with worked answers.
                  Attempt first, then reveal.
                </p>
              </div>

              <div id="important-questions" className="space-y-3">
                {note.importantQuestions.map((q, qIdx) => {
                  const open = openQuestions.has(qIdx);
                  return (
                    <article key={qIdx} className="surface-card p-5 space-y-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="badge badge-neutral font-mono-tabular">Q{qIdx + 1}</span>
                        <span className="badge badge-terracotta">{q.marks} mark{q.marks === 1 ? '' : 's'}</span>
                        <span className="badge badge-cobalt">{q.tag}</span>
                      </div>
                      <p className="text-sm sm:text-base font-semibold leading-relaxed" style={{ color: 'var(--text-1)' }}>
                        <MathText text={q.question} />
                      </p>
                      {open ? (
                        <div className="surface-inset rounded-lg p-4 text-sm leading-relaxed space-y-2" style={{ color: 'var(--text-2)' }}>
                          <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--sage)' }}>
                            Worked answer
                          </p>
                          <MathText text={q.answer} />
                        </div>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => toggleQuestion(qIdx)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold hover:underline cursor-pointer"
                        style={{ color: 'var(--brand)' }}
                        aria-expanded={open}
                      >
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
                        {open ? 'Hide answer' : 'Reveal answer'}
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* MCQ practice (JEE/NEET pattern) */}
          {note.mcqs && note.mcqs.length > 0 && (
            <div className="space-y-4 pt-4 border-t" style={{ borderColor: 'var(--border-1)' }}>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
                    <Target className="w-5 h-5" style={{ color: 'var(--brand)' }} />
                    MCQ Practice — Exam Pattern
                  </h2>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
                    {note.mcqs.length} JEE/NEET-pattern questions from {note.title}. Pick an option to check instantly.
                  </p>
                </div>
                {mcqAnswered > 0 && (
                  <span
                    className="badge badge-sage font-mono-tabular"
                    aria-live="polite"
                  >
                    Score {mcqScore}/{note.mcqs.length}
                    {mcqAnswered === note.mcqs.length
                      ? mcqScore === note.mcqs.length
                        ? ' · Perfect'
                        : mcqScore >= Math.ceil(note.mcqs.length / 2)
                          ? ' · Good'
                          : ' · Revise traps below'
                      : ''}
                  </span>
                )}
              </div>

              <div id="mcq-practice" className="space-y-3">
                {note.mcqs.map((q, qIdx) => {
                  const picked = mcqPicks[qIdx];
                  const answered = picked !== undefined;
                  return (
                    <article key={qIdx} className="surface-card p-5 space-y-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="badge badge-neutral font-mono-tabular">Q{qIdx + 1}</span>
                        <span className="badge badge-cobalt">{q.tag}</span>
                        <span className="badge badge-sage">+4 / −1 pattern</span>
                      </div>
                      <p className="text-sm sm:text-base font-semibold leading-relaxed" style={{ color: 'var(--text-1)' }}>
                        <MathText text={q.question} />
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, oIdx) => {
                          const isPicked = picked === oIdx;
                          const isCorrectOpt = oIdx === q.correctIndex;
                          let style = 'border-zinc-200 bg-white hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-800/40';
                          if (answered && isCorrectOpt) style = 'border-emerald-500 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-500/10';
                          else if (answered && isPicked) style = 'border-rose-500 bg-rose-50 dark:border-rose-400 dark:bg-rose-500/10';
                          else if (!answered) style = 'border-zinc-200 bg-white hover:border-zinc-400 cursor-pointer dark:border-zinc-700 dark:bg-zinc-800/40';
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={answered}
                              onClick={() => pickMcq(qIdx, oIdx)}
                              aria-pressed={isPicked}
                              className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm transition ${style} ${answered ? 'cursor-default' : ''}`}
                            >
                              <span
                                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ring-1"
                                style={{
                                  backgroundColor: answered && isCorrectOpt ? 'var(--sage)' : isPicked && answered ? 'var(--danger)' : 'var(--brand)',
                                  color: answered ? '#fff' : 'var(--brand-contrast)',
                                  borderColor: 'transparent',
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
                          <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: picked === q.correctIndex ? 'var(--sage)' : 'var(--danger)' }}>
                            {picked === q.correctIndex ? 'Correct · +4' : `Incorrect · −1 · Answer: ${String.fromCharCode(65 + q.correctIndex)}`}
                          </p>
                          <MathText text={q.explanation} />
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* PILLAR 2: IMPORTANT FORMULAS & EQUATIONS SHEET — printable cutouts */}
      {showFormulas && (
        <section id="formula-sheet" className="pt-6 border-t space-y-4" style={{ borderColor: 'var(--border-1)' }}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
                <Sigma className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                Formula Cutouts &amp; Exam Traps
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
                {note.formulas.length} must-know formulas for {note.title} — with SI units and the trap in each one.
                Print this sheet and stick it above your desk.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-secondary text-xs py-2 px-3.5 no-print"
            >
              <Printer className="w-3.5 h-3.5" />
              Print handout
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            {note.formulas.map((item, fIdx) => (
              <FormulaCutoutCard key={fIdx} item={item} index={fIdx} />
            ))}
          </div>
        </section>
      )}

      {/* PILLAR 3: RAPID REVISION SHEET (5-MIN SUMMARY) */}
      {showRevision && (
        <section id="rapid-revision" className="pt-6 border-t space-y-5" style={{ borderColor: 'var(--border-1)' }}>
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
              <Zap className="w-5 h-5" style={{ color: 'var(--sage)' }} />
              5-Minute Rapid Revision Notes
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
              Quick active-recall checklist before school tests, boards, or JEE/NEET mock sessions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="surface-card p-5 space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--brand)' }}>
                <Sparkles className="w-4 h-4" />
                One-Glance Revision Bullets
              </h3>
              <ul className="space-y-2 text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                {note.rapidRevision.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono-tabular text-xs font-bold mt-0.5" style={{ color: 'var(--brand)' }}>
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span><MathText text={pt} /></span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              {note.ncertHighlights && note.ncertHighlights.length > 0 && (
                <StickyNote tilt="0.7deg" className="space-y-2.5">
                  <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--amber)' }}>
                    <AlertTriangle className="w-4 h-4" />
                    NCERT Key Lines &amp; Exam Traps
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-1)' }}>
                    {note.ncertHighlights.map((hl, idx) => (
                      <li key={idx}>• <MathText text={hl} /></li>
                    ))}
                  </ul>
                </StickyNote>
              )}

              {note.mnemonics && note.mnemonics.length > 0 && (
                <div className="surface-inset p-5 space-y-2">
                  <h3 className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                    Memory Hooks &amp; Shortcuts
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                    {note.mnemonics.map((m, idx) => (
                      <li key={idx}>→ <MathText text={m} /></li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ACTIVE RECALL FLASHCARDS */}
      {focusView === 'flashcards' && (
        <section id="flashcards" className="pt-6 border-t space-y-4" style={{ borderColor: 'var(--border-1)' }}>
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
              <Layers className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              Active-Recall Flashcards
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
              Built from this chapter&apos;s formulas, rapid-revision points and NCERT traps. Think of the answer, flip the card, and mark yourself honestly.
            </p>
          </div>
          <FlashcardDeck cards={flashCards} />
        </section>
      )}

      {/* FAQs (Visible Q&A paired with FAQPage Schema) */}
      {note.faqs && note.faqs.length > 0 && (
        <section className="surface-card p-6 space-y-4">
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-1)' }}>
            Frequently Asked Questions — {note.title}
          </h2>
          <div className="divide-y" style={{ borderColor: 'var(--border-1)' }}>
            {note.faqs.map((faq, idx) => (
              <div key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                <h3 className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                  <MathText text={faq.question} />
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                  <MathText text={faq.answer} />
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECONDARY OPTIONAL REFERENCE PDFs */}
      {note.additionalPdfs && note.additionalPdfs.length > 0 && (
        <section className="surface-inset p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--text-1)' }}>
                <FileText className="w-4 h-4" style={{ color: 'var(--text-3)' }} />
                Additional Official PDF References (Optional)
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
                Need the original government textbook layout alongside these readable web notes? Open the optional PDF viewer below.
              </p>
            </div>
          </div>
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
