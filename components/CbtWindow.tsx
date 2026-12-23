"use client";

import { useEffect, useMemo, useState } from "react";
import { RichContent } from "./RichContent";
import type { Question } from "@/lib/types";

export interface CbtWindowProps {
  questions: Question[];
  title: string;
  /** Seconds allowed for the whole test, or null for untimed practice. */
  durationSeconds: number | null;
  onExit: () => void;
  onRetake: () => void;
}

interface AnswerState {
  selected: string[];
  numeric: string;
  marked: boolean;
  visited: boolean;
}

type PaletteStatus =
  | "answered-marked"
  | "answered"
  | "marked"
  | "not-answered"
  | "not-visited";

type ReviewFilter = "all" | "correct" | "wrong" | "skipped" | "numerical";

type CbtSubject = "physics" | "chemistry" | "mathematics";

const SUBJECT_ORDER: CbtSubject[] = ["physics", "chemistry", "mathematics"];

const SUBJECT_LABEL: Record<CbtSubject, string> = {
  physics: "Physics",
  chemistry: "Chemistry",
  mathematics: "Mathematics",
};

function toCbtSubject(subject: string): CbtSubject {
  return (SUBJECT_ORDER as string[]).includes(subject)
    ? (subject as CbtSubject)
    : "physics";
}

function subjectLabel(subject: string): string {
  return SUBJECT_LABEL[subject as CbtSubject] ?? prettyLabel(subject);
}

const DIFFICULTY_STYLES: Record<string, string> = {
  easy: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30",
  medium: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30",
  hard: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30",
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

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

function emptyAnswer(): AnswerState {
  return { selected: [], numeric: "", marked: false, visited: false };
}

function hasResponse(question: Question, answer: AnswerState): boolean {
  return question.type === "integer"
    ? answer.numeric.trim() !== ""
    : answer.selected.length > 0;
}

function statusOf(question: Question, answer: AnswerState): PaletteStatus {
  const responded = hasResponse(question, answer);
  if (responded && answer.marked) return "answered-marked";
  if (responded) return "answered";
  if (answer.marked) return "marked";
  if (answer.visited) return "not-answered";
  return "not-visited";
}

function paletteClass(status: PaletteStatus): string {
  switch (status) {
    case "answered":
      return "bg-green-600 text-white ring-green-700 hover:bg-green-500";
    case "not-answered":
      return "bg-red-500 text-white ring-red-600 hover:bg-red-400";
    case "marked":
      return "bg-violet-600 text-white ring-violet-700 hover:bg-violet-500";
    case "answered-marked":
      return "bg-violet-600 text-white ring-violet-700 hover:bg-violet-500";
    default:
      return "bg-white text-zinc-700 ring-zinc-300 hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-600 dark:hover:bg-zinc-700";
  }
}

/** JEE Main marking: +4 / -1 for MCQ & MCQM, +4 / 0 for numericals. */
function marksFor(question: Question, answer: AnswerState): number {
  if (question.type === "integer" || question.correct.length === 0) return 0;
  if (answer.selected.length === 0) return 0;
  return sameSet(answer.selected, question.correct) ? 4 : -1;
}

export function CbtWindow({
  questions,
  title,
  durationSeconds,
  onExit,
  onRetake,
}: CbtWindowProps) {
  const [answers, setAnswers] = useState<Record<string, AnswerState>>(() => {
    const first = questions[0];
    return first ? { [first.id]: { ...emptyAnswer(), visited: true } } : {};
  });
  const [current, setCurrent] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");
  const [selfChecked, setSelfChecked] = useState<Record<string, boolean>>({});

  const subjectsPresent = useMemo(
    () =>
      SUBJECT_ORDER.filter((subject) =>
        questions.some((question) => question.subject === subject),
      ),
    [questions],
  );
  const [activeTab, setActiveTab] = useState<CbtSubject>(() =>
    toCbtSubject(questions[0]?.subject ?? "physics"),
  );

  const question = questions[current];
  const answer: AnswerState = question
    ? (answers[question.id] ?? emptyAnswer())
    : emptyAnswer();

  const timeLeft =
    durationSeconds === null ? null : durationSeconds - elapsed;
  const timerUrgent = timeLeft !== null && timeLeft <= 300;
  // Auto-submit is derived during render instead of set in an effect:
  // once a timed test runs out of time it counts as submitted.
  const effectiveSubmitted = submitted || (timeLeft !== null && timeLeft <= 0);

  // Clock: drives the countdown (timed) and the elapsed display (practice).
  useEffect(() => {
    if (effectiveSubmitted) return;
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [effectiveSubmitted]);

  // Question-as-visited is recorded when navigating (see jumpTo) and for the
  // first question in the initial answers state — no effect needed.

  const counts = useMemo(() => {
    const result: Record<PaletteStatus, number> = {
      "answered-marked": 0,
      answered: 0,
      marked: 0,
      "not-answered": 0,
      "not-visited": 0,
    };
    for (const item of questions) {
      const state = answers[item.id] ?? emptyAnswer();
      result[statusOf(item, state)] += 1;
    }
    return result;
  }, [answers, questions]);

  const answeredCount = counts.answered + counts["answered-marked"];

  const jumpTo = (index: number) => {
    const target = questions[index];
    if (!target) return;
    setCurrent(index);
    setActiveTab(toCbtSubject(target.subject));
    setPaletteOpen(false);
    // Mark the target as visited (palette turns red).
    setAnswers((previous) => {
      const existing = previous[target.id];
      if (existing?.visited) return previous;
      return {
        ...previous,
        [target.id]: { ...(existing ?? emptyAnswer()), visited: true },
      };
    });
  };

  const updateAnswer = (patch: Partial<AnswerState>) => {
    if (!question) return;
    const id = question.id;
    setAnswers((previous) => ({
      ...previous,
      [id]: { ...(previous[id] ?? emptyAnswer()), visited: true, ...patch },
    }));
  };

  const toggleOption = (optionId: string) => {
    if (!question) return;
    if (question.type === "mcqm") {
      const next = answer.selected.includes(optionId)
        ? answer.selected.filter((item) => item !== optionId)
        : [...answer.selected, optionId];
      updateAnswer({ selected: next });
    } else {
      updateAnswer({ selected: [optionId] });
    }
  };

  const appendNumeric = (value: string) => {
    if (value === "backspace") {
      updateAnswer({ numeric: answer.numeric.slice(0, -1) });
    } else if (value === "clear") {
      updateAnswer({ numeric: "" });
    } else if (answer.numeric.length < 12) {
      updateAnswer({ numeric: answer.numeric + value });
    }
  };

  const goNext = () => {
    if (current >= questions.length - 1) {
      setConfirmOpen(true);
    } else {
      jumpTo(current + 1);
    }
  };

  const markAndNext = () => {
    updateAnswer({ marked: true });
    goNext();
  };

  const clearResponse = () => updateAnswer({ selected: [], numeric: "" });

  const exitTest = () => {
    if (
      window.confirm(
        "Exit this test? Your responses in this window will be lost.",
      )
    ) {
      onExit();
    }
  };

  const scorecard = useMemo(() => {
    let mcqCorrect = 0;
    let mcqWrong = 0;
    let mcqSkipped = 0;
    let mcqMarks = 0;
    let numericalAttempted = 0;
    const perSubject = new Map<
      string,
      { total: number; attempted: number; correct: number; wrong: number; marks: number }
    >();

    for (const item of questions) {
      const state = answers[item.id] ?? emptyAnswer();
      const row =
        perSubject.get(item.subject) ??
        { total: 0, attempted: 0, correct: 0, wrong: 0, marks: 0 };
      row.total += 1;

      if (item.type === "integer" || item.correct.length === 0) {
        if (hasResponse(item, state)) {
          numericalAttempted += 1;
          row.attempted += 1;
        }
      } else {
        const marks = marksFor(item, state);
        mcqMarks += marks;
        row.marks += marks;
        if (state.selected.length === 0) {
          mcqSkipped += 1;
        } else {
          row.attempted += 1;
          if (sameSet(state.selected, item.correct)) {
            mcqCorrect += 1;
            row.correct += 1;
          } else {
            mcqWrong += 1;
            row.wrong += 1;
          }
        }
      }
      perSubject.set(item.subject, row);
    }

    const mcqAttempted = mcqCorrect + mcqWrong;
    const selfCorrectCount = Object.values(selfChecked).filter(Boolean).length;
    const numericalTotal = questions.filter(
      (item) => item.type === "integer" || item.correct.length === 0,
    ).length;

    return {
      mcqCorrect,
      mcqWrong,
      mcqSkipped,
      mcqMarks,
      mcqAttempted,
      mcqTotal: mcqCorrect + mcqWrong + mcqSkipped,
      numericalAttempted,
      numericalTotal,
      selfCorrectCount,
      combinedMarks: mcqMarks + selfCorrectCount * 4,
      accuracy:
        mcqAttempted === 0
          ? 0
          : Math.round((mcqCorrect / mcqAttempted) * 100),
      perSubject,
    };
  }, [answers, questions, selfChecked]);

  if (questions.length === 0 || !question) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-900">
        <p className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
          No questions in this test paper
        </p>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700"
        >
          Back to setup
        </button>
      </div>
    );
  }

  /* ------------------------------ Results ------------------------------ */
  if (effectiveSubmitted) {
    const reviewQuestions = questions
      .map((item, index) => ({ item, index, state: answers[item.id] ?? emptyAnswer() }))
      .filter(({ item, state }) => {
        if (reviewFilter === "all") return true;
        const isNumerical = item.type === "integer" || item.correct.length === 0;
        if (reviewFilter === "numerical") return isNumerical;
        if (isNumerical) return false;
        if (reviewFilter === "skipped") return state.selected.length === 0;
        if (reviewFilter === "correct")
          return (
            state.selected.length > 0 && sameSet(state.selected, item.correct)
          );
        if (reviewFilter === "wrong")
          return (
            state.selected.length > 0 && !sameSet(state.selected, item.correct)
          );
        return true;
      });

    return (
      <div className="mx-auto w-full max-w-5xl pb-20">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-900 dark:text-zinc-400">
              Test submitted
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              {title}
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Time taken: {formatClock(elapsed)} · {questions.length} questions
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onRetake}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Retake test
            </button>
            <button
              type="button"
              onClick={onExit}
              className="rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-700"
            >
              New test
            </button>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <ScoreStat
            label="Score (MCQ)"
            value={`${scorecard.mcqMarks} / ${scorecard.mcqTotal * 4}`}
            accent="text-zinc-900 dark:text-zinc-400"
          />
          <ScoreStat label="Correct" value={String(scorecard.mcqCorrect)} accent="text-emerald-600 dark:text-emerald-400" />
          <ScoreStat label="Wrong (−1)" value={String(scorecard.mcqWrong)} accent="text-rose-600 dark:text-rose-400" />
          <ScoreStat label="Skipped" value={String(scorecard.mcqSkipped)} accent="text-zinc-600 dark:text-zinc-300" />
          <ScoreStat label="Accuracy" value={`${scorecard.accuracy}%`} accent="text-zinc-900 dark:text-white" />
          <ScoreStat
            label="Numericals tried"
            value={`${scorecard.numericalAttempted} / ${scorecard.numericalTotal}`}
            accent="text-zinc-900 dark:text-white"
          />
        </div>

        {scorecard.numericalTotal > 0 && (
          <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            Numerical questions have no stored answer key in the dataset. In the
            review below, compare your answer with the solution and mark it
            yourself — each correct numerical adds +4. Self-checked correct:{" "}
            <strong>{scorecard.selfCorrectCount}</strong> · Combined score:{" "}
            <strong>{scorecard.combinedMarks}</strong>
          </p>
        )}

        {subjectsPresent.length > 1 && (
          <div className="mb-8 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-100 text-left text-xs uppercase tracking-wide text-zinc-400 dark:border-zinc-800">
                  <th className="px-4 py-3 font-semibold">Section</th>
                  <th className="px-4 py-3 font-semibold">Questions</th>
                  <th className="px-4 py-3 font-semibold">Attempted</th>
                  <th className="px-4 py-3 font-semibold">Correct</th>
                  <th className="px-4 py-3 font-semibold">Wrong</th>
                  <th className="px-4 py-3 font-semibold">Marks</th>
                </tr>
              </thead>
              <tbody>
                {subjectsPresent.map((subject) => {
                  const row = scorecard.perSubject.get(subject);
                  if (!row) return null;
                  return (
                    <tr key={subject} className="border-b border-zinc-50 last:border-0 dark:border-zinc-800/60">
                      <td className="px-4 py-3 font-semibold text-zinc-800 dark:text-zinc-100">
                        {SUBJECT_LABEL[subject]}
                      </td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">{row.total}</td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">{row.attempted}</td>
                      <td className="px-4 py-3 text-emerald-600">{row.correct}</td>
                      <td className="px-4 py-3 text-rose-600">{row.wrong}</td>
                      <td className="px-4 py-3 font-semibold text-zinc-800 dark:text-zinc-100">{row.marks}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="mb-5 flex flex-wrap gap-2">
          {(
            [
              ["all", "All questions"],
              ["correct", "Correct"],
              ["wrong", "Wrong"],
              ["skipped", "Skipped"],
              ["numerical", "Numericals"],
            ] as [ReviewFilter, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setReviewFilter(value)}
              className={`rounded-full px-4 py-2 text-sm font-medium ring-1 transition ${
                reviewFilter === value
                  ? "bg-zinc-900 text-white ring-zinc-900 dark:bg-white dark:text-zinc-900 dark:ring-white"
                  : "bg-white text-zinc-600 ring-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800"
              }`}
            >
              {label}
            </button>
          ))}
          <span className="ml-auto self-center text-sm text-zinc-400">
            {reviewQuestions.length} shown
          </span>
        </div>

        <div className="space-y-5">
          {reviewQuestions.map(({ item, index, state }) => {
            const isNumerical = item.type === "integer" || item.correct.length === 0;
            const isCorrect =
              !isNumerical && sameSet(state.selected, item.correct);
            const isWrong =
              !isNumerical &&
              state.selected.length > 0 &&
              !sameSet(state.selected, item.correct);
            const self = selfChecked[item.id];
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-6"
              >
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                    Q{index + 1} · {subjectLabel(item.subject)}
                  </span>
                  {isNumerical ? (
                    <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30">
                      Numerical — self check
                    </span>
                  ) : isCorrect ? (
                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30">
                      Correct · +4
                    </span>
                  ) : isWrong ? (
                    <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30">
                      Wrong · −1
                    </span>
                  ) : (
                    <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-500 ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700">
                      Skipped · 0
                    </span>
                  )}
                  <span className="text-xs text-zinc-400">
                    {prettyLabel(item.chapter)}
                    {item.year > 0 ? ` · ${item.year}` : ""}
                  </span>
                </div>

                <RichContent html={item.question} className="text-base sm:text-lg" />

                {isNumerical ? (
                  <div className="mt-4 space-y-3">
                    <p className="text-sm text-zinc-600 dark:text-zinc-300">
                      Your answer:{" "}
                      <strong className="text-zinc-900 dark:text-white">
                        {state.numeric.trim() || "— (not attempted)"}
                      </strong>
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm text-zinc-500">Was it correct?</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelfChecked((previous) => ({ ...previous, [item.id]: true }))
                        }
                        className={`rounded-lg px-3 py-1.5 text-sm font-semibold ring-1 transition ${
                          self === true
                            ? "bg-emerald-600 text-white ring-emerald-600"
                            : "bg-white text-emerald-700 ring-emerald-300 hover:bg-emerald-50 dark:bg-zinc-900"
                        }`}
                      >
                        ✓ Correct (+4)
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelfChecked((previous) => ({ ...previous, [item.id]: false }))
                        }
                        className={`rounded-lg px-3 py-1.5 text-sm font-semibold ring-1 transition ${
                          self === false
                            ? "bg-rose-600 text-white ring-rose-600"
                            : "bg-white text-rose-700 ring-rose-300 hover:bg-rose-50 dark:bg-zinc-900"
                        }`}
                      >
                        ✗ Wrong (0)
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 space-y-2">
                    {item.options.map((option) => {
                      const isAnswer = item.correct.includes(option.id);
                      const isPicked = state.selected.includes(option.id);
                      let style =
                        "border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800/40";
                      if (isAnswer)
                        style =
                          "border-emerald-400 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10";
                      else if (isPicked)
                        style =
                          "border-rose-400 bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10";
                      return (
                        <div
                          key={option.id}
                          className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${style}`}
                        >
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white text-xs font-bold text-zinc-600 ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-600">
                            {option.id}
                          </span>
                          <div className="min-w-0 flex-1 [&_.rich-content]:leading-6">
                            <RichContent html={option.content} />
                          </div>
                          {isAnswer && (
                            <span className="text-sm font-semibold text-emerald-600">✓</span>
                          )}
                          {isPicked && !isAnswer && (
                            <span className="text-sm font-semibold text-rose-600">✗</span>
                          )}
                        </div>
                      );
                    })}
                    <p className="pt-1 text-sm text-zinc-500">
                      Correct answer:{" "}
                      <strong className="text-zinc-800 dark:text-zinc-100">
                        {item.correct.join(", ") || "—"}
                      </strong>
                    </p>
                  </div>
                )}

                {item.explanation && (
                  <div className="mt-4 rounded-xl border border-zinc-100 bg-zinc-100/60 p-4 dark:border-zinc-700/20 dark:bg-zinc-700/5">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-900 dark:text-zinc-400">
                      Solution
                    </p>
                    <RichContent html={item.explanation} />
                  </div>
                )}
              </article>
            );
          })}
          {reviewQuestions.length === 0 && (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900">
              No questions in this category.
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ------------------------------ Test window ------------------------------ */
  const isMulti = question.type === "mcqm";
  const isNumeric = question.type === "integer";
  const isLast = current === questions.length - 1;

  return (
    <div className="mx-auto w-full max-w-7xl pb-10">
      {/* Top bar */}
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:px-5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-zinc-900 dark:text-white">
            {title}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            JEE Main PYQ · CBT window · {questions.length} questions
          </p>
        </div>
        <span
          className={`rounded-xl px-4 py-2 font-mono text-sm font-bold ring-1 ${
            timeLeft === null
              ? "bg-zinc-50 text-zinc-600 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700"
              : timerUrgent
                ? "animate-pulse bg-rose-50 text-rose-600 ring-rose-300 dark:bg-rose-500/10 dark:ring-rose-500/40"
                : "bg-zinc-100 text-zinc-800 ring-zinc-200 dark:bg-zinc-700/10 dark:text-zinc-300 dark:ring-zinc-700/30"
          }`}
          title={timeLeft === null ? "Elapsed time" : "Time left"}
        >
          {timeLeft === null
            ? `⏱ ${formatClock(elapsed)}`
            : `⏱ ${formatClock(timeLeft)}`}
        </span>
        <button
          type="button"
          onClick={() => setPaletteOpen((value) => !value)}
          className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 lg:hidden"
        >
          Palette
        </button>
        <button
          type="button"
          onClick={exitTest}
          className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-500/30 dark:bg-zinc-900 dark:hover:bg-rose-500/10"
        >
          Exit test
        </button>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_330px]">
        {/* Question panel */}
        <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center gap-2 border-b border-zinc-100 px-5 py-4 dark:border-zinc-800 sm:px-6">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
              Question {current + 1}
            </h2>
            <span className="text-sm text-zinc-400">
              of {questions.length}
            </span>
            <span className="ml-auto flex flex-wrap items-center gap-1.5">
              <Chip>{subjectLabel(question.subject)}</Chip>
              <Chip>{prettyLabel(question.chapter)}</Chip>
              {question.year > 0 && <Chip>{question.year}</Chip>}
              {question.difficulty && (
                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize ring-1 ${DIFFICULTY_STYLES[question.difficulty] ?? "bg-zinc-100 text-zinc-600 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700"}`}
                >
                  {question.difficulty}
                </span>
              )}
              <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-800 ring-1 ring-zinc-200 dark:bg-zinc-700/10 dark:text-zinc-300 dark:ring-zinc-700/30">
                {isNumeric
                  ? "Numerical · +4 / 0"
                  : isMulti
                    ? "Multiple correct · +4 / −1"
                    : "Single correct · +4 / −1"}
              </span>
            </span>
          </div>

          <div className="px-5 py-5 sm:px-6">
            {question.paperTitle && (
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-400">
                {question.paperTitle}
                {question.topic ? ` · ${prettyLabel(question.topic)}` : ""}
              </p>
            )}
            <RichContent html={question.question} className="text-base sm:text-lg" />

            {isNumeric ? (
              <div className="mt-6 max-w-md">
                <label
                  htmlFor="cbt-numeric"
                  className="block text-sm font-medium text-zinc-700 dark:text-zinc-200"
                >
                  Your answer (integer)
                </label>
                <input
                  id="cbt-numeric"
                  value={answer.numeric}
                  onChange={(event) =>
                    updateAnswer({
                      numeric: event.target.value.replace(/[^0-9-]/g, ""),
                    })
                  }
                  placeholder="Type a number…"
                  inputMode="numeric"
                  className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 font-mono text-lg outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-100 dark:border-zinc-600 dark:bg-zinc-800 dark:text-white dark:focus:border-zinc-700"
                />
                <div className="mt-3 grid max-w-[240px] grid-cols-3 gap-2">
                  {["7", "8", "9", "4", "5", "6", "1", "2", "3", "-", "0", "backspace"].map(
                    (key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => appendNumeric(key)}
                        className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-base font-semibold text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                      >
                        {key === "backspace" ? "⌫" : key}
                      </button>
                    ),
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => appendNumeric("clear")}
                  className="mt-2 text-sm font-medium text-zinc-900 hover:text-zinc-700 dark:text-zinc-400"
                >
                  Clear input
                </button>
                <p className="mt-3 text-xs leading-5 text-zinc-400">
                  Numerical answers are self-checked against the official
                  solution after submission — this dataset stores no numeric
                  answer key.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-2.5">
                {question.options.map((option) => {
                  const isSelected = answer.selected.includes(option.id);
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => toggleOption(option.id)}
                      aria-pressed={isSelected}
                      className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${
                        isSelected
                          ? "border-zinc-700 bg-zinc-100 ring-1 ring-zinc-200 dark:border-zinc-400 dark:bg-zinc-700/10 dark:ring-zinc-700/30"
                          : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800/40 dark:hover:border-zinc-900"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center text-xs font-bold ring-1 ${
                          isMulti ? "rounded-md" : "rounded-full"
                        } ${
                          isSelected
                            ? "bg-zinc-900 text-white ring-zinc-900"
                            : "bg-white text-zinc-500 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-400 dark:ring-zinc-600"
                        }`}
                      >
                        {isMulti && isSelected ? "✓" : option.id}
                      </span>
                      <div className="min-w-0 flex-1 [&_.rich-content]:leading-6">
                        <RichContent html={option.content} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
            {answer.marked && (
              <p className="mt-4 inline-flex rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 ring-1 ring-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/30">
                Marked for review
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-zinc-100 px-5 py-4 dark:border-zinc-800 sm:px-6">
            <button
              type="button"
              disabled={current === 0}
              onClick={() => jumpTo(current - 1)}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              ← Previous
            </button>
            <button
              type="button"
              onClick={clearResponse}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Clear response
            </button>
            <button
              type="button"
              onClick={markAndNext}
              className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
            >
              Mark for review &amp; next
            </button>
            <button
              type="button"
              onClick={goNext}
              className="ml-auto rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-700"
            >
              {isLast ? "Save & submit →" : "Save & next →"}
            </button>
          </div>
        </section>

        {/* Palette panel */}
        <aside
          className={`${paletteOpen ? "block" : "hidden"} rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:sticky lg:top-20 lg:block`}
        >
          <div className="flex items-center gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-800">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-sm font-bold text-white dark:bg-zinc-100 dark:text-zinc-900">
              CL
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                Crazy Learners Candidate
              </p>
              <p className="truncate text-xs text-zinc-400">{title}</p>
            </div>
          </div>

          <div className="border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-800">
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-zinc-600 dark:text-zinc-300">
              <LegendDot className="bg-green-600" label="Answered" count={counts.answered} />
              <LegendDot className="bg-red-500" label="Not answered" count={counts["not-answered"]} />
              <LegendDot className="bg-violet-600" label="Marked for review" count={counts.marked} />
              <span className="flex items-center gap-2">
                <span className="relative flex h-4 w-4 items-center justify-center rounded bg-violet-600">
                  <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-green-400 ring-1 ring-white" />
                </span>
                Answered &amp; marked
                <strong>{counts["answered-marked"]}</strong>
              </span>
              <LegendDot
                className="border border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-800"
                label="Not visited"
                count={counts["not-visited"]}
              />
            </div>
          </div>

          {subjectsPresent.length > 1 && (
            <div className="flex flex-wrap gap-1.5 border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
              {subjectsPresent.map((subject) => (
                <button
                  key={subject}
                  type="button"
                  onClick={() => setActiveTab(subject)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 transition ${
                    activeTab === subject
                      ? "bg-zinc-900 text-white ring-zinc-900 dark:bg-white dark:text-zinc-900 dark:ring-white"
                      : "bg-white text-zinc-600 ring-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800"
                  }`}
                >
                  {SUBJECT_LABEL[subject]}
                </button>
              ))}
            </div>
          )}

          <div className="max-h-[46vh] overflow-y-auto px-4 py-3.5 lg:max-h-[52vh]">
            {subjectsPresent
              .filter(
                (subject) => subjectsPresent.length === 1 || subject === activeTab,
              )
              .map((subject) => (
                <div key={subject} className="mb-4 last:mb-1">
                  {subjectsPresent.length > 1 && (
                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-zinc-400">
                      {SUBJECT_LABEL[subject]}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {questions.map((item, index) =>
                      item.subject === subject ? (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => jumpTo(index)}
                          aria-current={index === current}
                          className={`relative flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold ring-1 transition ${paletteClass(
                            statusOf(item, answers[item.id] ?? emptyAnswer()),
                          )} ${index === current ? "scale-110 shadow-md ring-2 ring-zinc-900 dark:ring-white" : ""}`}
                        >
                          {index + 1}
                          {statusOf(item, answers[item.id] ?? emptyAnswer()) ===
                            "answered-marked" && (
                            <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-green-500 text-[8px] font-bold text-white ring-1 ring-white">
                              ✓
                            </span>
                          )}
                        </button>
                      ) : null,
                    )}
                  </div>
                </div>
              ))}
          </div>

          <div className="border-t border-zinc-100 px-4 py-3.5 dark:border-zinc-800">
            <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">
              Answered <strong className="text-zinc-800 dark:text-zinc-100">{answeredCount}</strong>
              {" / "}
              {questions.length} · Marked{" "}
              <strong className="text-zinc-800 dark:text-zinc-100">
                {counts.marked + counts["answered-marked"]}
              </strong>
            </p>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="w-full rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-500"
            >
              Submit test
            </button>
          </div>
        </aside>
      </div>

      {/* Submit confirmation */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setConfirmOpen(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
          />
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-zinc-900">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
              Submit this test?
            </h3>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              You still have {timeLeft === null ? "practice time" : formatClock(timeLeft)} left.
              Once submitted, answers cannot be changed.
            </p>
            <dl className="mt-4 space-y-2 text-sm">
              <Row label="Answered" value={answeredCount} />
              <Row label="Marked for review" value={counts.marked + counts["answered-marked"]} />
              <Row label="Visited, not answered" value={counts["not-answered"]} />
              <Row label="Not visited" value={counts["not-visited"]} />
            </dl>
            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="flex-1 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Keep attempting
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  setSubmitted(true);
                }}
                className="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-500"
              >
                Yes, submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700">
      {children}
    </span>
  );
}

function LegendDot({
  className,
  label,
  count,
}: {
  className: string;
  label: string;
  count: number;
}) {
  return (
    <span className="flex items-center gap-2">
      <span className={`h-4 w-4 rounded ${className}`} />
      {label}
      <strong>{count}</strong>
    </span>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-zinc-500 dark:text-zinc-400">{label}</dt>
      <dd className="font-bold text-zinc-800 dark:text-zinc-100">{value}</dd>
    </div>
  );
}

function ScoreStat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <p className={`text-2xl font-bold ${accent}`}>{value}</p>
      <p className="mt-1 text-xs font-medium uppercase tracking-wide text-zinc-400">
        {label}
      </p>
    </div>
  );
}
