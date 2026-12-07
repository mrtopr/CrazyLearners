"use client";

import { useMemo, useRef, useState } from "react";
import { RichContent } from "./RichContent";
import type { Question, SubjectId, DatasetMeta } from "@/lib/types";

interface PyqExplorerProps {
  meta: DatasetMeta;
  questions: Question[];
  initialSubject?: SubjectId;
}

export function PyqExplorer({ meta, questions, initialSubject }: PyqExplorerProps) {
  // --- State ---
  const [subject, setSubject] = useState<SubjectId>(initialSubject ?? "physics");
  const [chapter, setChapter] = useState("");
  const [topic, setTopic] = useState("");
  const [year, setYear] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [type, setType] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  // Derive questions for current subject
  const subjectQuestions = useMemo(() => {
    return questions;
  }, [subject, questions]);

  // --- Filter Functions ---
  const applyFilters = (qs: Question[]) => {
    return qs.filter((q) => {
      const matchesChapter = !chapter || q.chapter === chapter;
      const matchesTopic = !topic || q.topic === topic;
      const matchesYear = !year || q.year === Number(year);
      const matchesDifficulty = !difficulty || q.difficulty === difficulty;
      const matchesType = !type || q.type === type;
      const matchesSearch =
        !search ||
        (q.question + " " + q.explanation + " " + q.topic + " " + q.paperTitle)
          .toLowerCase()
          .includes(search);
      return (
        matchesChapter &&
        matchesTopic &&
        matchesYear &&
        matchesDifficulty &&
        matchesType &&
        matchesSearch
      );
    });
  };

  // --- UI ---
  return (
    <div className="p-4">
      {/* Subject quick-switch */}
      <div className="mb-4 flex gap-2">
        {["physics", "chemistry", "mathematics"].map((sub) => (
          <button
            key={sub}
            onClick={() => setSubject(sub as SubjectId)}
            className={`px-4 py-2 border rounded ${
              subject === sub ? "bg-indigo-600 text-white" : "text-zinc-600 hover:bg-zinc-100"
            }`}
          >
            {sub === "physics"
              ? "Physics"
              : sub === "chemistry"
              ? "Chemistry"
              : "Mathematics"}
            {subject === sub && " • Active"}
          </button>
        ))}
      </div>

      {/* Simple filters */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <input
          onChange={(e) => setChapter(e.target.value)}
          placeholder="Chapter"
          value={chapter}
          className="w-full rounded border px-2 py-1"
        />
        <input
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Topic"
          value={topic}
          className="w-full rounded border px-2 py-1"
        />
        <input
          onChange={(e) => setYear(e.target.value)}
          placeholder="Year"
          value={year}
          className="w-full rounded border px-2 py-1"
        />
        <input
          onChange={(e) => setDifficulty(e.target.value)}
          placeholder="Difficulty"
          value={difficulty}
          className="w-full rounded border px-2 py-1"
        />
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          onChange={(e) => {
            setSearchInput(e.target.value);
            setSearch(e.target.value.trim());
          }}
          placeholder="Search questions, topics, paper titles…"
          value={searchInput}
          className="w-full rounded-xl border px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-400"
        />
      </div>

      {/* Render questions */}
      <div>
        {subjectQuestions.length === 0 ? (
          <p className="text-zinc-500">No questions match your filters.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subjectQuestions.map((q) => (
              <div
                key={q.id}
                className="rounded-xl border p-4 hover:border-indigo-300 transition"
              >
                <h3 className="font-medium text-sm mb-2">
                  {q.chapter} — {q.year}
                </h3>
                <RichContent html={q.question} className="text-sm mb-3" />
                {q.type !== "integer" && (
                  <div className="mb-2">
                    {q.options.map((o) => (
                      <span
                        key={o.id}
                        className="px-2 py-1 rounded text-xs margin-1"
                      >
                        {o.id}: {o.content.slice(0, 50)}{"…"}
                      </span>
                    ))}
                  </div>
                )}
                <p className="text-xs text-zinc-500">
                  {q.topic} · {q.difficulty} · {q.type}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}