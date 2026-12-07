"use client";

import { useEffect, useMemo, useState } from "react";
import { CbtWindow } from "@/components/CbtWindow";
import type {
  DatasetMeta,
  Question,
  QuestionsResponse,
  SubjectId,
} from "@/lib/types";

interface PyqClientProps {
  meta: DatasetMeta;
}

type CbtScope = SubjectId | "all";
type CbtTimer = "none" | "per-question" | "full-paper";

function prettyLabel(slug: string): string {
  return slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function PyqClient({ meta }: PyqClientProps) {
  const [scope, setScope] = useState<CbtScope>("all");
  const [chapter, setChapter] = useState("");
  const [topic, setTopic] = useState("");
  const [year, setYear] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [type, setType] = useState("");
  const [count, setCount] = useState<number | "all">(90);
  const [shuffle, setShuffle] = useState(true);
  const [timer, setTimer] = useState<CbtTimer>("per-question");

  const [paper, setPaper] = useState<Question[] | null>(null);
  const [session, setSession] = useState(0);
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState<number | null>(null);
  const [matching, setMatching] = useState<number | null>(null);
  const [loadingPaper, setLoadingPaper] = useState(false);
  const [loadProgress, setLoadProgress] = useState("");
  const [loadError, setLoadError] = useState("");

  const scopedSubjects: SubjectId[] =
    scope === "all" ? ["physics", "chemistry", "mathematics"] : [scope];
  const subjectMeta =
    scope === "all"
      ? null
      : (meta.subjects.find((item) => item.id === scope) ?? null);
  const chapterOptions = subjectMeta?.chapters ?? [];
  const topicOptions = useMemo(() => {
    if (!subjectMeta) return [];
    const chapters = chapter
      ? chapterOptions.filter((item) => item.id === chapter)
      : chapterOptions;
    const topics = new Set<string>();
    chapters.forEach((item) => item.topics.forEach((entry) => topics.add(entry)));
    return [...topics].sort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectMeta, chapter]);

  const buildParams = (subjectId: SubjectId, limit: string) => {
    const params = new URLSearchParams({ subject: subjectId, page: "0", limit });
    if (scope !== "all") {
      if (chapter) params.set("chapter", chapter);
      if (topic) params.set("topic", topic);
    }
    if (year) params.set("year", year);
    if (difficulty) params.set("difficulty", difficulty);
    if (type) params.set("type", type);
    return params;
  };

  // Live matching-count preview (limit=1 probes, one per scoped subject).
  useEffect(() => {
    if (paper) return;
    let cancelled = false;
    setMatching(null);
    void (async () => {
      try {
        const totals = await Promise.all(
          scopedSubjects.map(async (subjectId) => {
            const response = await fetch(
              `/api/questions?${buildParams(subjectId, "1").toString()}`,
            );
            if (!response.ok) throw new Error("probe failed");
            const data = (await response.json()) as QuestionsResponse;
            return data.total;
          }),
        );
        if (!cancelled) {
          setMatching(totals.reduce((sum, value) => sum + value, 0));
        }
      } catch {
        if (!cancelled) setMatching(null);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paper, scope, chapter, topic, year, difficulty, type]);

  const startTest = async () => {
    setLoadingPaper(true);
    setLoadError("");
    setLoadProgress("Building your question paper…");
    try {
      const built: Question[] = [];
      const totalWanted = count === "all" ? null : count;
      const quotaBase = totalWanted
        ? Math.floor(totalWanted / scopedSubjects.length)
        : 0;
      const quotaExtra = totalWanted
        ? totalWanted - quotaBase * scopedSubjects.length
        : 0;

      for (let s = 0; s < scopedSubjects.length; s += 1) {
        const subjectId = scopedSubjects[s];
        setLoadProgress(`Loading ${prettyLabel(subjectId)} questions…`);
        const response = await fetch(
          `/api/questions?${buildParams(subjectId, "all").toString()}`,
        );
        if (!response.ok) {
          throw new Error(`Request failed (${response.status})`);
        }
        const data = (await response.json()) as QuestionsResponse;
        const pool = shuffle ? shuffled(data.questions) : data.questions;
        if (totalWanted === null) {
          built.push(...pool);
        } else {
          const quota = quotaBase + (s < quotaExtra ? 1 : 0);
          built.push(...pool.slice(0, quota));
        }
      }

      const chapterName = chapter
        ? (chapterOptions.find((item) => item.id === chapter)?.name ??
          prettyLabel(chapter))
        : "";
      const scopeLabel =
        scope === "all"
          ? "Full mock (Physics · Chemistry · Maths)"
          : `${prettyLabel(scope)} PYQ mock`;
      setTitle(
        `${scopeLabel}${chapterName ? ` — ${chapterName}` : ""} · ${built.length} questions`,
      );
      setDuration(
        timer === "none"
          ? null
          : timer === "full-paper"
            ? 180 * 60
            : built.length * 60,
      );
      setSession((value) => value + 1);
      setPaper(built);
    } catch (cause) {
      setLoadError(
        cause instanceof Error ? cause.message : "Could not build the test paper",
      );
    } finally {
      setLoadingPaper(false);
      setLoadProgress("");
    }
  };

  if (paper) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <CbtWindow
          key={session}
          questions={paper}
          title={title}
          durationSeconds={duration}
          onExit={() => setPaper(null)}
          onRetake={() => void startTest()}
        />
      </div>
    );
  }

  const subjectCount = (id: SubjectId) =>
    meta.subjects.find((item) => item.id === id)?.count.toLocaleString() ??
    "";

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
        JEE Main previous year questions
      </p>
      <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
        CBT Test
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        All {meta.total.toLocaleString()} JEE Main PYQs in an organised,
        NTA-style computer-based test window — subject sections, question
        palette, mark for review, timer, and scored review with solutions
        after submission.
      </p>

      <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
            Test setup
          </h2>
          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/30">
            NTA-style window
          </span>
        </div>

        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">
            Test / subject
          </p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["all", "Full mock", "Split across 3 subjects"],
                ["physics", "Physics", `${subjectCount("physics")} questions`],
                ["chemistry", "Chemistry", `${subjectCount("chemistry")} questions`],
                ["mathematics", "Mathematics", `${subjectCount("mathematics")} questions`],
              ] as [CbtScope, string, string][]
            ).map(([value, label, hint]) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setScope(value);
                  setChapter("");
                  setTopic("");
                  if (value === "all") setCount(90);
                }}
                className={`rounded-xl border px-4 py-3 text-left transition ${
                  scope === value
                    ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-200 dark:border-indigo-400 dark:bg-indigo-500/10 dark:ring-indigo-500/30"
                    : "border-zinc-200 bg-white hover:border-indigo-300 dark:border-zinc-700 dark:bg-zinc-800/40 dark:hover:border-indigo-500"
                }`}
              >
                <span className="block text-sm font-bold text-zinc-900 dark:text-white">
                  {label}
                </span>
                <span className="block text-xs text-zinc-400">{hint}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <FilterSelect
            label="Chapter"
            value={chapter}
            onChange={(value) => {
              setChapter(value);
              setTopic("");
            }}
          >
            <option value="">
              {scope === "all" ? "All chapters (full mock)" : "All chapters"}
            </option>
            {chapterOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.count})
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Topic" value={topic} onChange={setTopic}>
            <option value="">All topics</option>
            {topicOptions.map((item) => (
              <option key={item} value={item}>
                {prettyLabel(item)}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Year" value={year} onChange={setYear}>
            <option value="">All years</option>
            {meta.years.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Difficulty" value={difficulty} onChange={setDifficulty}>
            <option value="">Any difficulty</option>
            {meta.difficulties.map((item) => (
              <option key={item} value={item}>
                {prettyLabel(item)}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Question type" value={type} onChange={setType}>
            <option value="">Any type</option>
            {meta.types.map((item) => (
              <option key={item} value={item}>
                {item === "mcq"
                  ? "Single correct"
                  : item === "mcqm"
                    ? "Multiple correct"
                    : "Numerical"}
              </option>
            ))}
          </FilterSelect>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">
              Number of questions
            </p>
            <div className="flex flex-wrap gap-2">
              {([10, 25, 50, 90, "all"] as const).map((value) => (
                <button
                  key={String(value)}
                  type="button"
                  onClick={() => setCount(value)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold ring-1 transition ${
                    count === value
                      ? "bg-zinc-900 text-white ring-zinc-900 dark:bg-white dark:text-zinc-900 dark:ring-white"
                      : "bg-white text-zinc-600 ring-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800"
                  }`}
                >
                  {value === "all" ? "All matching" : value}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">
              Timer
            </p>
            <FilterSelect
              label=""
              value={timer}
              onChange={(value) => setTimer(value as CbtTimer)}
            >
              <option value="none">Practice — no timer</option>
              <option value="per-question">Timed — 1 minute per question</option>
              <option value="full-paper">Full paper — 3 hours</option>
            </FilterSelect>
          </div>
          <label className="flex items-start gap-3 self-end pb-1">
            <input
              type="checkbox"
              checked={shuffle}
              onChange={(event) => setShuffle(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-indigo-600"
            />
            <span className="text-sm text-zinc-600 dark:text-zinc-300">
              Shuffle questions
              <span className="block text-xs text-zinc-400">
                Random order for a fresh paper every attempt.
              </span>
            </span>
          </label>
        </div>

        <div className="mt-7 flex flex-col gap-3 border-t border-zinc-100 pt-5 dark:border-zinc-800 sm:flex-row sm:items-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {matching === null ? (
              "Counting matching questions…"
            ) : (
              <>
                <strong className="text-zinc-900 dark:text-white">
                  {matching.toLocaleString()}
                </strong>{" "}
                questions match these filters
                {count !== "all" && matching > 0 && (
                  <>
                    {" "}· paper will have{" "}
                    <strong className="text-zinc-900 dark:text-white">
                      {Math.min(count, matching)}
                    </strong>
                  </>
                )}
              </>
            )}
          </p>
          <button
            type="button"
            disabled={loadingPaper || matching === 0}
            onClick={() => void startTest()}
            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 sm:ml-auto"
          >
            {loadingPaper ? (loadProgress || "Loading…") : "Start CBT test →"}
          </button>
        </div>
        {loadError && (
          <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">{loadError}</p>
        )}

        <ul className="mt-5 grid gap-1.5 text-xs leading-5 text-zinc-400 sm:grid-cols-2">
          <li>• Palette: green = answered, red = visited, violet = marked for review.</li>
          <li>• Marking: MCQ +4 / −1, numericals +4 / 0 (self-checked in review).</li>
          <li>• Full mock splits the paper evenly across Physics, Chemistry and Maths.</li>
          <li>• Solutions open only after submission — attempt first, then revise.</li>
        </ul>
      </section>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-400">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-indigo-500"
      >
        {children}
      </select>
    </label>
  );
}
