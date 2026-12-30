"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { SkeletonBlock, Spinner } from "../../components/Loaders";

// The practice runner (KaTeX-rich) only loads when a paper actually starts.
const PracticeWindow = dynamic(
  () => import("@/components/PracticeWindow").then((m) => m.PracticeWindow),
  {
    loading: () => (
      <div className="surface-card p-6 space-y-4" aria-busy="true" aria-label="Loading practice">
        <Spinner size="sm" label="Loading practice…" />
        <SkeletonBlock className="h-5 w-3/4 rounded-md" />
        <SkeletonBlock className="h-4 w-full rounded-md" />
        <SkeletonBlock className="h-12 w-full rounded-xl" />
        <SkeletonBlock className="h-12 w-full rounded-xl" />
      </div>
    ),
  },
);
import { useStudyStore, type StreamType } from "@/lib/study-store";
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
type PracticeTimer = "none" | "per-question" | "full-paper";

/** Subjects available for practice, based on the student's chosen stream. */
const STREAM_SUBJECTS: Record<string, SubjectId[]> = {
  JEE: ["physics", "chemistry", "mathematics"],
  NEET: ["physics", "chemistry", "biology"],
  Both: ["physics", "chemistry", "mathematics", "biology"],
  Foundation: ["physics", "chemistry", "mathematics", "biology"],
};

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
  const { profile } = useStudyStore();
  // Remounting per stream clears exam-specific filters and any running
  // practice set, so switching JEE ↔ NEET never keeps old questions/filters.
  return <PyqSetup key={profile.stream} meta={meta} stream={profile.stream} />;
}

function PyqSetup({ meta, stream }: { meta: DatasetMeta; stream: StreamType }) {
  const availableSubjects = STREAM_SUBJECTS[stream] ?? STREAM_SUBJECTS.JEE;
  const examKey = stream === "JEE" ? "jee" : stream === "NEET" ? "neet" : "all";

  const [examMeta, setExamMeta] = useState<{
    key: typeof examKey;
    meta: DatasetMeta;
  } | null>(null);
  const metaReady = examMeta?.key === examKey;
  const activeMeta: DatasetMeta = metaReady && examMeta ? examMeta.meta : meta;

  const [scope, setScope] = useState<CbtScope>("all");
  const [chapter, setChapter] = useState("");
  const [topic, setTopic] = useState("");
  const [year, setYear] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [type, setType] = useState("");
  const [count, setCount] = useState<number | "all">(90);
  const [timer, setTimer] = useState<PracticeTimer>("none");
  const [shuffle, setShuffle] = useState(true);

  const [paper, setPaper] = useState<Question[] | null>(null);
  const [session, setSession] = useState(0);
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState<number | null>(null);
  const [matching, setMatching] = useState<number | null>(null);
  const [loadingPaper, setLoadingPaper] = useState(false);
  const [loadProgress, setLoadProgress] = useState("");
  const [loadError, setLoadError] = useState("");

  // Load the exam-specific metadata (chapters/topics/counts) for the current
  // stream so JEE never sees NEET chapters and vice versa.
  useEffect(() => {
    let cancelled = false;
    const url = examKey === "all" ? "/pyq-data/meta.json" : `/pyq-data/meta-${examKey}.json`;
    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error("meta fetch failed");
        return response.json() as Promise<DatasetMeta>;
      })
      .then((data) => {
        if (!cancelled) setExamMeta({ key: examKey, meta: data });
      })
      .catch(() => {
        if (!cancelled) setExamMeta(null);
      });
    return () => {
      cancelled = true;
    };
  }, [examKey]);

  // If the student switches stream while a subject is selected, fall back to All.
  const activeScope: CbtScope =
    scope !== "all" && availableSubjects.includes(scope)
      ? scope
      : "all";
  const scopedSubjects: SubjectId[] =
    activeScope === "all" ? availableSubjects : [activeScope];
  const subjectMeta =
    activeScope === "all" || !metaReady
      ? null
      : (activeMeta.subjects.find((item) => item.id === activeScope) ?? null);
  const chapterOptions = subjectMeta?.chapters ?? [];
  const topicOptions = useMemo(() => {
    if (!subjectMeta || !metaReady) return [];
    const chapters = chapter
      ? chapterOptions.filter((item) => item.id === chapter)
      : chapterOptions;
    const topics = new Set<string>();
    chapters.forEach((item) => item.topics.forEach((entry) => topics.add(entry)));
    return [...topics].sort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectMeta, chapter, metaReady]);

  // Deep links (e.g. weak-chapter Practise buttons): ?subject=physics&chapter=kinematics
  useEffect(() => {
    const t = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const s = params.get("subject");
      if (s && availableSubjects.includes(s as SubjectId)) setScope(s as CbtScope);
      const c = params.get("chapter");
      if (c) setChapter(c);
    }, 0);
    return () => window.clearTimeout(t);
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Drop a deep-linked chapter that doesn't exist for the chosen subject.
  useEffect(() => {
    if (!metaReady || !subjectMeta || !chapter) return;
    if (chapterOptions.some((item) => item.id === chapter)) return;
    const t = window.setTimeout(() => setChapter(""), 0);
    return () => window.clearTimeout(t);
  }, [metaReady, subjectMeta, chapter, chapterOptions]);

  const buildParams = (subjectId: SubjectId, limit: string) => {
    const params = new URLSearchParams({ subject: subjectId, page: "0", limit });
    if (examKey !== "all") params.set("exam", examKey);
    if (activeScope !== "all") {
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
  }, [paper, activeScope, stream, chapter, topic, year, difficulty, type]);

  const startTest = async () => {
    setLoadingPaper(true);
    setLoadError("");
    setLoadProgress("Building your question paper…");
    try {
      const totalWanted = count === "all" ? null : count;
      const pools: Question[][] = [];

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
        pools.push(shuffle ? shuffled(data.questions) : data.questions);
      }

      const available = pools.reduce((sum, pool) => sum + pool.length, 0);
      const wanted = totalWanted === null ? available : Math.min(totalWanted, available);
      const quotas = pools.map(() => 0);
      let assigned = 0;
      while (assigned < wanted) {
        let progressed = false;
        for (let i = 0; i < pools.length && assigned < wanted; i += 1) {
          if (quotas[i] < pools[i].length) {
            quotas[i] += 1;
            assigned += 1;
            progressed = true;
          }
        }
        if (!progressed) break;
      }

      const picked = pools.flatMap((pool, i) => pool.slice(0, quotas[i]));
      const built = shuffle ? shuffled(picked) : picked;

      const chapterName = chapter
        ? (chapterOptions.find((item) => item.id === chapter)?.name ??
          prettyLabel(chapter))
        : "";
      const scopeLabel =
        activeScope === "all"
          ? `Full practice (${availableSubjects
              .map((id) => activeMeta.subjects.find((item) => item.id === id)?.name ?? prettyLabel(id))
              .join(" · ")})`
          : `${prettyLabel(activeScope)} PYQ practice`;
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
      <div className="page-container max-w-7xl py-4 md:py-6">
        <PracticeWindow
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

  const subjectName = (id: SubjectId) =>
    activeMeta.subjects.find((item) => item.id === id)?.name ?? prettyLabel(id);
  const subjectCount = (id: SubjectId) =>
    metaReady
      ? (activeMeta.subjects.find((item) => item.id === id)?.count.toLocaleString() ?? "0")
      : "";

  const subjectCards: [CbtScope, string, string][] = [
    [
      "all",
      "All subjects",
      metaReady
        ? `Split across ${availableSubjects.length} subjects`
        : "Loading questions…",
    ],
    ...availableSubjects.map(
      (id): [CbtScope, string, string] => [
        id,
        subjectName(id),
        metaReady ? `${subjectCount(id)} questions` : "Loading questions…",
      ],
    ),
  ];

  const examEyebrow =
    stream === "NEET"
      ? "NEET UG previous year questions"
      : stream === "Both"
        ? "JEE Main & NEET previous year questions"
        : stream === "Foundation"
          ? "Foundation previous year questions"
          : "JEE Main previous year questions";

  return (
    <div className="page-container max-w-5xl pt-5 pb-8 md:py-8 space-y-5 md:space-y-6">
      <div className="space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--text-3)' }}>
          {examEyebrow}
        </p>
        <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight md:text-3xl" style={{ color: 'var(--text-1)' }}>
          PYQ Practice
        </h1>
      </div>

      <section className="surface-card p-4 sm:p-6">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text-1)' }}>
            Practice setup
          </h2>
          <span className="badge badge-terracotta">Practice mode</span>
        </div>

        <div className="mt-5">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
            Subject <span className="font-medium normal-case tracking-normal">· for {stream} prep</span>
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {subjectCards.map(([value, label, hint]) => {
              const active = activeScope === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setScope(value);
                    setChapter("");
                    setTopic("");
                  }}
                  className="rounded-2xl border px-3.5 py-3 text-left transition active:scale-[0.98] cursor-pointer"
                  style={
                    active
                      ? { backgroundColor: 'var(--brand-soft)', borderColor: 'var(--brand)' }
                      : { backgroundColor: 'var(--surface-card)', borderColor: 'var(--border-1)' }
                  }
                >
                  <span className="block text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                    {label}
                  </span>
                  <span className="block text-[11px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                    {hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <FilterSelect
            label="Chapter"
            value={chapter}
            disabled={!metaReady || activeScope === "all"}
            onChange={(value) => {
              setChapter(value);
              setTopic("");
            }}
          >
            <option value="">
              {!metaReady
                ? "Loading chapters…"
                : activeScope === "all"
                  ? "Select a subject to filter chapters"
                  : "All chapters"}
            </option>
            {chapterOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.count})
              </option>
            ))}
          </FilterSelect>
          {topicOptions.length > 0 && (
            <FilterSelect label="Topic" value={topic} onChange={setTopic}>
              <option value="">All topics</option>
              {topicOptions.map((item) => (
                <option key={item} value={item}>
                  {prettyLabel(item)}
                </option>
              ))}
            </FilterSelect>
          )}
          <FilterSelect label="Year" value={year} onChange={setYear} disabled={!metaReady}>
            <option value="">All years</option>
            {activeMeta.years.filter((item) => item > 0).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Difficulty" value={difficulty} onChange={setDifficulty} disabled={!metaReady}>
            <option value="">Any difficulty</option>
            {activeMeta.difficulties.map((item) => (
              <option key={item} value={item}>
                {prettyLabel(item)}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Question type" value={type} onChange={setType} disabled={!metaReady}>
            <option value="">Any type</option>
            {activeMeta.types.map((item) => (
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

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
              Number of questions
            </p>
            <div className="flex flex-wrap gap-2">
              {([10, 25, 50, 90, "all"] as const).map((value) => {
                const active = count === value;
                return (
                  <button
                    key={String(value)}
                    type="button"
                    onClick={() => setCount(value)}
                    className="rounded-full border px-4 py-2 text-sm font-semibold transition cursor-pointer"
                    style={
                      active
                        ? { backgroundColor: 'var(--brand)', borderColor: 'var(--brand)', color: 'var(--brand-contrast)' }
                        : { backgroundColor: 'var(--surface-card)', borderColor: 'var(--border-1)', color: 'var(--text-2)' }
                    }
                  >
                    {value === "all" ? "All matching" : value}
                  </button>
                );
              })}
            </div>
          </div>
          <FilterSelect
            label="Timing (optional)"
            value={timer}
            onChange={(value) => setTimer(value as PracticeTimer)}
          >
            <option value="none">No timer — relaxed practice</option>
            <option value="per-question">Timed — 1 minute per question</option>
            <option value="full-paper">Full paper — 3 hours</option>
          </FilterSelect>
          <label className="flex items-start gap-3 self-end pb-1">
            <input
              type="checkbox"
              checked={shuffle}
              onChange={(event) => setShuffle(event.target.checked)}
              className="mt-0.5 h-4 w-4"
              style={{ accentColor: 'var(--brand)' }}
            />
            <span className="text-sm" style={{ color: 'var(--text-2)' }}>
              Shuffle questions
              <span className="block text-[11px]" style={{ color: 'var(--text-3)' }}>
                Random order for a fresh set every attempt.
              </span>
            </span>
          </label>
        </div>

        <div className="mt-7 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center" style={{ borderColor: 'var(--border-1)' }}>
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>
            {matching === null ? (
              "Counting matching questions…"
            ) : (
              <>
                <strong style={{ color: 'var(--text-1)' }}>
                  {matching.toLocaleString()}
                </strong>{" "}
                questions match these filters
                {count !== "all" && matching > 0 && (
                  <>
                    {" "}· paper will have{" "}
                    <strong style={{ color: 'var(--text-1)' }}>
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
            className="btn btn-primary w-full sm:w-auto sm:ml-auto px-6 py-3"
          >
            {loadingPaper ? (loadProgress || "Loading…") : "Start practice →"}
          </button>
        </div>
        {loadError && (
          <p className="mt-3 text-sm" style={{ color: 'var(--danger)' }}>{loadError}</p>
        )}

        <ul className="mt-5 grid gap-1.5 text-[11px] leading-5 sm:grid-cols-2" style={{ color: 'var(--text-3)' }}>
          <li>• Pick an answer, then press Check answer to see right/wrong instantly.</li>
          <li>• Solutions and explanations open right after you check.</li>
          <li>• No timer by default — choose a timing mode above if you want one.</li>
          <li>• Want a full exam simulation? Use the Tests (CBT) tab.</li>
        </ul>
      </section>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  disabled = false,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      {label ? (
        <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
          {label}
        </span>
      ) : null}
      <select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="input-base text-sm disabled:opacity-60"
      >
        {children}
      </select>
    </label>
  );
}
