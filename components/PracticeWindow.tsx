"use client";

import { useEffect, useState } from "react";
import { RichContent } from "./RichContent";
import type { Question } from "@/lib/types";
import { useStudyStore } from "@/lib/study-store";

export interface PracticeWindowProps {
  questions: Question[];
  title: string;
  /** Total seconds for the practice session, or null for untimed practice. */
  durationSeconds: number | null;
  onExit: () => void;
  onRetake: () => void;
}

interface PracticeAnswer {
  selected: string[];
  numeric: string;
  checked: boolean;
  /** null = numerical self-check pending (no numeric key in the dataset). */
  correct: boolean | null;
}

const EMPTY_ANSWER: PracticeAnswer = {
  selected: [],
  numeric: "",
  checked: false,
  correct: null,
};

function prettyLabel(slug: string): string {
  return slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((value, index) => value === sortedB[index]);
}

function typeLabel(type: string): string {
  if (type === "mcqm") return "Multiple correct";
  if (type === "integer") return "Numerical";
  return "Single correct";
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function PracticeWindow({
  questions,
  title,
  durationSeconds,
  onExit,
  onRetake,
}: PracticeWindowProps) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, PracticeAnswer>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [reviewingAfterTimeout, setReviewingAfterTimeout] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(durationSeconds);
  const { recordAttempts, recordMistakes } = useStudyStore();

  useEffect(() => {
    if (durationSeconds === null) return;
    const id = window.setInterval(() => {
      setRemaining((previous) =>
        previous === null ? previous : Math.max(0, previous - 1),
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [durationSeconds]);

  const timeUp = durationSeconds !== null && remaining !== null && remaining <= 0;
  const summaryVisible = showSummary || (timeUp && !reviewingAfterTimeout);

  const question = questions[current];
  const answer = answers[question?.id ?? ""] ?? EMPTY_ANSWER;
  const isMulti = question?.type === "mcqm";
  const isNumeric = question?.type === "integer";
  const isLast = current === questions.length - 1;

  const answeredCount = questions.filter((item) => answers[item.id]?.checked).length;
  const correctCount = questions.filter((item) => answers[item.id]?.correct === true).length;
  const wrongCount = questions.filter((item) => answers[item.id]?.correct === false).length;
  const selfCheckPending = questions.filter(
    (item) => answers[item.id]?.checked && answers[item.id]?.correct === null,
  ).length;

  const setAnswer = (patch: Partial<PracticeAnswer>) => {
    if (!question) return;
    setAnswers((previous) => ({
      ...previous,
      [question.id]: { ...(previous[question.id] ?? EMPTY_ANSWER), ...patch },
    }));
  };

  /* Phase 3: every checked answer feeds weak-chapter analysis + mistake notebook. */
  const recordResult = (correct: boolean | null, yourAnswer: string) => {
    if (!question) return;
    const subject = prettyLabel(String(question.subject));
    const chapter = question.chapterGroup || prettyLabel(question.chapter);
    recordAttempts([{ questionId: question.id, subject, chapter, correct }]);
    if (correct === false) {
      recordMistakes([{
        questionId: question.id,
        question: question.question.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 280),
        subject,
        chapter,
        source: "Practice",
        result: "wrong",
        yourAnswer,
        correctAnswer: question.correct.join(", "),
      }]);
    }
  };

  const checkQuestion = () => {
    if (!question) return;
    if (isNumeric) {
      const trimmed = answer.numeric.trim();
      if (!trimmed) return;
      const hasKey = question.correct.length > 0;
      const correct = hasKey
        ? question.correct.some((value) => value.trim() === trimmed)
        : null;
      setAnswer({ numeric: trimmed, checked: true, correct });
      if (correct !== null) recordResult(correct, trimmed);
      return;
    }

    if (answer.selected.length === 0) return;
    const ok = sameSet(answer.selected, question.correct);
    setAnswer({
      checked: true,
      correct: ok,
    });
    recordResult(ok, answer.selected.join(", "));
  };

  const pickOption = (optionId: string) => {
    if (!question || answer.checked) return;
    if (isMulti) {
      const next = answer.selected.includes(optionId)
        ? answer.selected.filter((id) => id !== optionId)
        : [...answer.selected, optionId];
      setAnswer({ selected: next });
    } else {
      setAnswer({ selected: [optionId] });
    }
  };

  const resetCurrent = () => {
    if (!question) return;
    setAnswers((previous) => ({
      ...previous,
      [question.id]: { ...EMPTY_ANSWER },
    }));
  };

  /* ------------------------------- Summary ------------------------------- */
  if (summaryVisible) {
    const attempted = correctCount + wrongCount;
    const accuracy = attempted > 0 ? Math.round((correctCount / attempted) * 100) : 0;
    return (
      <div className="mx-auto w-full max-w-3xl pb-10">
        <section className="surface-card p-6 sm:p-8 space-y-6 text-center">
          <div className="space-y-1.5">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.18em]"
              style={{ color: "var(--text-3)" }}
            >
              Practice complete
            </p>
            <h1
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
              style={{ color: "var(--text-1)" }}
            >
              {title}
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatBox label="Correct" value={correctCount} tone="correct" />
            <StatBox label="Incorrect" value={wrongCount} tone="wrong" />
            <StatBox label="Accuracy" value={`${accuracy}%`} />
            <StatBox label="Questions" value={questions.length} />
          </div>

          {selfCheckPending > 0 && (
            <p className="text-xs" style={{ color: "var(--text-3)" }}>
              {selfCheckPending} numerical {selfCheckPending === 1 ? "answer is" : "answers are"} waiting
              for your self-check.
            </p>
          )}

          {timeUp && (
            <p className="text-xs font-semibold" style={{ color: "var(--danger)" }}>
              Time is up — practice submitted automatically.
            </p>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setCurrent(0);
                setShowSummary(false);
                setReviewingAfterTimeout(timeUp);
              }}
              className="btn btn-secondary text-sm w-full sm:w-auto px-5 py-2.5"
            >
              Review answers
            </button>
            <button
              type="button"
              onClick={onRetake}
              className="btn btn-primary text-sm w-full sm:w-auto px-5 py-2.5"
            >
              Practice again
            </button>
            <button
              type="button"
              onClick={onExit}
              className="btn btn-ghost text-sm w-full sm:w-auto px-5 py-2.5"
            >
              Change filters
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="mx-auto w-full max-w-3xl pb-10">
        <section className="surface-card p-8 text-center space-y-4">
          <p className="text-sm" style={{ color: "var(--text-3)" }}>
            No questions to practise.
          </p>
          <button type="button" onClick={onExit} className="btn btn-primary text-sm px-5 py-2.5">
            Back to setup
          </button>
        </section>
      </div>
    );
  }

  const correctIds = question.correct;
  const showSelfCheck = isNumeric && answer.checked && answer.correct === null;
  const hasSolution = Boolean(question.explanation || question.solution);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4 pb-10">
      {/* Top bar */}
      <div
        className="surface-card flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold" style={{ color: "var(--text-1)" }}>
            {title}
          </p>
          <p className="text-[11px]" style={{ color: "var(--text-3)" }}>
            Practice mode · instant check &amp; solutions · {questions.length} questions
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          {durationSeconds !== null && remaining !== null && (
            <span
              className="rounded-lg px-2.5 py-1.5 font-mono-tabular"
              style={
                remaining <= 60
                  ? { backgroundColor: "var(--danger-soft)", color: "var(--danger)" }
                  : { backgroundColor: "var(--surface-inset)", color: "var(--text-1)" }
              }
              aria-label="Time remaining"
            >
              ⏱ {formatClock(remaining)}
            </span>
          )}
          <span
            className="rounded-lg px-2.5 py-1.5"
            style={{ backgroundColor: "var(--sage-soft, var(--surface-inset))", color: "var(--sage, var(--text-2))" }}
          >
            ✓ {correctCount} correct
          </span>
          <span
            className="rounded-lg px-2.5 py-1.5"
            style={{ backgroundColor: "var(--danger-soft)", color: "var(--danger)" }}
          >
            ✗ {wrongCount} wrong
          </span>
          <span
            className="rounded-lg px-2.5 py-1.5"
            style={{ backgroundColor: "var(--surface-inset)", color: "var(--text-3)" }}
          >
            {answeredCount}/{questions.length} done
          </span>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="rounded-xl border px-3 py-2 text-xs font-semibold transition"
          style={{
            borderColor: "var(--border-1)",
            backgroundColor: "var(--surface-card)",
            color: "var(--text-2)",
          }}
        >
          Exit practice
        </button>
      </div>

      {/* Question card */}
      <section className="surface-card overflow-hidden">
        <div
          className="flex flex-wrap items-center gap-2 border-b px-5 py-4 sm:px-6"
          style={{ borderColor: "var(--border-1)" }}
        >
          <h2 className="text-base font-bold" style={{ color: "var(--text-1)" }}>
            Question {current + 1}
          </h2>
          <span className="text-sm" style={{ color: "var(--text-3)" }}>
            of {questions.length}
          </span>
          <span className="ml-auto flex flex-wrap items-center gap-1.5">
            <Chip>{prettyLabel(question.subject)}</Chip>
            <Chip>{prettyLabel(question.chapter)}</Chip>
            {question.year > 0 && <Chip>{question.year}</Chip>}
            {question.difficulty && <Chip>{prettyLabel(question.difficulty)}</Chip>}
            <Chip>{typeLabel(question.type)}</Chip>
          </span>
        </div>

        <div className="px-5 py-5 sm:px-6">
          {question.paperTitle && (
            <p
              className="mb-2 text-xs font-medium uppercase tracking-wide"
              style={{ color: "var(--text-4)" }}
            >
              {question.paperTitle}
            </p>
          )}
          <RichContent html={question.question} className="text-base sm:text-lg" />

          {isNumeric ? (
            <div className="mt-6 max-w-sm space-y-2">
              <label
                htmlFor="practice-numeric"
                className="block text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--text-3)" }}
              >
                Your answer (integer / decimal)
              </label>
              <input
                id="practice-numeric"
                type="text"
                inputMode="decimal"
                value={answer.numeric}
                disabled={answer.checked}
                onChange={(event) =>
                  setAnswer({ numeric: event.target.value.replace(/[^0-9.-]/g, "") })
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") checkQuestion();
                }}
                placeholder="Type your answer…"
                className="input-base font-mono-tabular text-base"
              />
              {!answer.checked && (
                <button
                  type="button"
                  onClick={() => checkQuestion()}
                  disabled={!answer.numeric.trim()}
                  className="btn btn-primary text-sm px-5 py-2.5"
                >
                  Check answer
                </button>
              )}
            </div>
          ) : (
            <div className="mt-6 space-y-2.5">
              {question.options.map((option) => {
                const isSelected = answer.selected.includes(option.id);
                const isCorrectOption = answer.checked && correctIds.includes(option.id);
                const isWrongPick = answer.checked && isSelected && !correctIds.includes(option.id);
                let style: React.CSSProperties;
                if (isCorrectOption) {
                  style = {
                    borderColor: "#34d399",
                    backgroundColor: "rgba(16,185,129,0.10)",
                    color: "var(--text-1)",
                  };
                } else if (isWrongPick) {
                  style = {
                    borderColor: "#fb7185",
                    backgroundColor: "rgba(225,29,72,0.10)",
                    color: "var(--text-1)",
                  };
                } else if (isSelected) {
                  style = {
                    borderColor: "var(--brand)",
                    backgroundColor: "var(--brand-soft)",
                    color: "var(--text-1)",
                  };
                } else {
                  style = {
                    borderColor: "var(--border-1)",
                    backgroundColor: "var(--surface-inset)",
                    color: "var(--text-1)",
                  };
                }
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={answer.checked}
                    onClick={() => pickOption(option.id)}
                    aria-pressed={isSelected}
                    className="flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition disabled:cursor-default"
                    style={style}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center text-xs font-bold ${
                        isMulti ? "rounded-md" : "rounded-full"
                      }`}
                      style={{
                        backgroundColor:
                          isCorrectOption
                            ? "#16a34a"
                            : isWrongPick
                              ? "#e11d48"
                              : isSelected
                                ? "var(--brand)"
                                : "var(--surface-card)",
                        color:
                          isCorrectOption || isWrongPick || isSelected
                            ? "#fff"
                            : "var(--text-2)",
                        border: "1px solid var(--border-2)",
                      }}
                    >
                      {isCorrectOption ? "✓" : isWrongPick ? "✗" : isMulti && isSelected ? "✓" : option.id}
                    </span>
                    <div className="min-w-0 flex-1 [&_.rich-content]:leading-6">
                      <RichContent html={option.content} />
                    </div>
                  </button>
                );
              })}

              {!answer.checked && (
                <button
                  type="button"
                  onClick={() => checkQuestion()}
                  disabled={answer.selected.length === 0}
                  className="btn btn-primary text-sm px-5 py-2.5 mt-1"
                >
                  Check answer
                </button>
              )}
            </div>
          )}

          {/* Instant feedback */}
          {answer.checked && (
            <div className="mt-5 space-y-3">
              {answer.correct === true && (
                <p
                  role="status"
                  className="rounded-xl border px-4 py-3 text-sm font-semibold"
                  style={{
                    borderColor: "#34d399",
                    backgroundColor: "rgba(16,185,129,0.10)",
                    color: "#059669",
                  }}
                >
                  ✓ Correct! Well done.
                </p>
              )}
              {answer.correct === false && (
                <p
                  role="status"
                  className="rounded-xl border px-4 py-3 text-sm font-semibold"
                  style={{
                    borderColor: "#fb7185",
                    backgroundColor: "rgba(225,29,72,0.10)",
                    color: "#e11d48",
                  }}
                >
                  ✗ Not quite.
                  {!isNumeric && (
                    <span className="block mt-0.5 font-medium">
                      Correct answer: {correctIds.join(", ") || "—"}
                    </span>
                  )}
                </p>
              )}
              {showSelfCheck && (
                <div
                  role="status"
                  className="rounded-xl border px-4 py-3 text-sm space-y-2"
                  style={{
                    borderColor: "var(--border-2)",
                    backgroundColor: "var(--surface-inset)",
                    color: "var(--text-2)",
                  }}
                >
                  <p className="font-semibold" style={{ color: "var(--text-1)" }}>
                    Compare your answer with the solution — did you get it right?
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => { setAnswer({ correct: true }); recordResult(true, answer.numeric); }}
                      className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                      style={{ backgroundColor: "#16a34a" }}
                    >
                      ✓ Yes, I was correct
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAnswer({ correct: false }); recordResult(false, answer.numeric); }}
                      className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                      style={{ backgroundColor: "#e11d48" }}
                    >
                      ✗ No, I was wrong
                    </button>
                  </div>
                </div>
              )}

              {hasSolution && (
                <div
                  className="rounded-xl border p-4"
                  style={{
                    borderColor: "var(--border-1)",
                    backgroundColor: "var(--surface-inset)",
                  }}
                >
                  <p
                    className="mb-2 text-xs font-bold uppercase tracking-wide"
                    style={{ color: "var(--text-2)" }}
                  >
                    Solution
                  </p>
                  <RichContent html={question.explanation || question.solution || ""} />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer navigation */}
        <div
          className="flex flex-wrap items-center gap-2 border-t px-5 py-4 sm:px-6"
          style={{ borderColor: "var(--border-1)" }}
        >
          <button
            type="button"
            disabled={current === 0}
            onClick={() => setCurrent((value) => Math.max(0, value - 1))}
            className="btn btn-secondary text-xs py-2.5 px-4 disabled:opacity-40"
          >
            ← Previous
          </button>
          {answer.checked && !isLast && (
            <button
              type="button"
              onClick={resetCurrent}
              className="btn btn-ghost text-xs py-2.5 px-3"
            >
              Try again
            </button>
          )}
          <span className="ml-auto" />
          {isLast ? (
            <button
              type="button"
              onClick={() => setShowSummary(true)}
              className="btn btn-primary text-sm py-2.5 px-5"
            >
              Finish &amp; see score →
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCurrent((value) => Math.min(questions.length - 1, value + 1))}
              className="btn btn-primary text-sm py-2.5 px-5"
            >
              Next question →
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="rounded-lg px-2.5 py-1 text-[11px] font-semibold"
      style={{
        backgroundColor: "var(--surface-inset)",
        color: "var(--text-2)",
        border: "1px solid var(--border-1)",
      }}
    >
      {children}
    </span>
  );
}

function StatBox({
  label,
  value,
  tone,
}: {
  label: string;
  value: string | number;
  tone?: "correct" | "wrong";
}) {
  const color =
    tone === "correct" ? "#059669" : tone === "wrong" ? "#e11d48" : "var(--text-1)";
  return (
    <div
      className="rounded-xl border px-4 py-3"
      style={{ borderColor: "var(--border-1)", backgroundColor: "var(--surface-inset)" }}
    >
      <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
        {label}
      </p>
      <p className="font-mono-tabular text-2xl font-bold mt-0.5" style={{ color }}>
        {value}
      </p>
    </div>
  );
}
