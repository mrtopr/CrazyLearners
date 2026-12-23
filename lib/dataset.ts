import fs from "node:fs";
import path from "node:path";
import type { DatasetMeta, ExamTrack, Question } from "@/lib/types";
// meta.json is small (~600 KB) and committed under public/ so the client can
// fetch it statically and the server can bundle it. The 24 MB question banks
// stay out of the bundle and are served as static assets from
// /pyq-data/*.json (see scripts/prepare-build-data.mjs) — that keeps the
// serverless/Worker bundle small on every host.
import metaJson from "../public/pyq-data/meta.json";

const DATA_DIR = path.join(process.cwd(), "data");

export const SUPPORTED_SUBJECT_IDS = [
  "physics", "chemistry", "mathematics", "science", "biology", "social-science", "english", "hindi", "sanskrit", "information-technology"
] as const;
export type SupportedSubjectId = typeof SUPPORTED_SUBJECT_IDS[number];

export function isSubjectId(value: string): value is SupportedSubjectId {
  return (SUPPORTED_SUBJECT_IDS as readonly string[]).includes(value);
}

export function getDatasetMeta(): DatasetMeta {
  return metaJson as unknown as DatasetMeta;
}

/**
 * A question's `exam` field is e.g. "jee-main", "jee", "neet" — match both
 * the short tag and hyphenated variants so exam filters stay future-proof.
 */
export function matchesExamTrack(examValue: string | undefined, track: ExamTrack): boolean {
  const value = String(examValue || "").trim().toLowerCase();
  if (!value) return false;
  if (track === "jee") {
    return value === "jee" || value.startsWith("jee-") || value.startsWith("jee ");
  }
  return value === "neet" || value.startsWith("neet-") || value.startsWith("neet ");
}

export function filterQuestionsByExam(questions: Question[], exam?: ExamTrack): Question[] {
  if (!exam) return questions;
  return questions.filter((question) => matchesExamTrack(question.exam, exam));
}

const questionCache = new Map<string, Question[]>();
const questionLoads = new Map<string, Promise<Question[]>>();

async function loadFromDisk(subject: string): Promise<Question[]> {
  const raw = fs.readFileSync(path.join(DATA_DIR, `${subject}.json`), "utf8");
  return JSON.parse(raw) as Question[];
}

async function loadFromAssets(subject: string, baseUrl?: string): Promise<Question[]> {
  const origin = baseUrl || "http://localhost:3000";
  const response = await fetch(new URL(`/pyq-data/${subject}.json`, origin));
  if (!response.ok) {
    throw new Error(`Failed to load ${subject} dataset (${response.status})`);
  }
  return response.json() as Promise<Question[]>;
}

function normalizeText(value: string): string {
  return String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function fingerprint(q: Question): string {
  const opts = (q.options || []).map((o) => normalizeText(o.content)).join("|");
  return `${normalizeText(q.question)}__${opts}__${(q.correct || []).join(",").toUpperCase()}`;
}

function mergeUnique(base: Question[], extra: Question[]): Question[] {
  const seen = new Set<string>();
  const out: Question[] = [];
  for (const q of [...base, ...extra]) {
    if (!q || !q.question) continue;
    const id = String(q.id || "").trim();
    // Some banks reuse the same id across chapters (e.g. NEET biology `q1`,
    // `q2` per chapter), so only treat identical id + content as duplicates.
    const key = id ? `id:${id}::${fingerprint(q)}` : `fp:${fingerprint(q)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(q);
  }
  return out;
}

/**
 * Question ids are used as answer-map keys in React practice/test windows, so
 * ids repeated across chapters would merge two answers into one. Keep the
 * first occurrence untouched and qualify later collisions with their chapter.
 */
function ensureUniqueIds(questions: Question[]): Question[] {
  const seen = new Set<string>();
  let changed = false;
  const out = questions.map((q) => {
    const originalId = String(q.id || "").trim();
    if (!originalId) return q;
    let uniqueId = originalId;
    if (seen.has(uniqueId)) {
      const chapterSlug = String(q.chapter || "question").trim() || "question";
      uniqueId = `${originalId}::${chapterSlug}`;
      let suffix = 2;
      while (seen.has(uniqueId)) {
        uniqueId = `${originalId}::${chapterSlug}#${suffix}`;
        suffix += 1;
      }
      changed = true;
    }
    seen.add(uniqueId);
    return uniqueId === originalId ? q : { ...q, id: uniqueId };
  });
  return changed ? out : questions;
}

async function loadAddonFiles(subject: string, baseUrl?: string): Promise<Question[]> {
  const names = [`${subject}.addon.json`, `${subject}.neet-addon.json`];
  const out: Question[] = [];

  // Never call back into our own dev server for optional addon files: in
  // `next dev` a self-fetch queues behind the in-flight request and stalls
  // /api/questions for several seconds. Local hosts can read `public/` directly.
  let allowHttp = process.env.NODE_ENV !== "development";
  if (allowHttp && baseUrl) {
    try {
      const host = new URL(baseUrl).hostname;
      if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") allowHttp = false;
    } catch {
      // ignore malformed request URLs
    }
  }

  for (const name of names) {
    // 1. data/ on disk
    try {
      const raw = fs.readFileSync(path.join(DATA_DIR, name), "utf8");
      const parsed = JSON.parse(raw) as Question[];
      if (Array.isArray(parsed)) out.push(...parsed);
      continue;
    } catch {
      // fall through
    }
    // 2. public/pyq-data/ on disk (local `next start` and similar Node hosts)
    try {
      const raw = fs.readFileSync(path.join(process.cwd(), "public", "pyq-data", name), "utf8");
      const parsed = JSON.parse(raw) as Question[];
      if (Array.isArray(parsed)) {
        out.push(...parsed);
        continue;
      }
    } catch {
      // fall through
    }
    // 3. HTTP fallback for serverless hosts where only the filesystem is absent
    if (!allowHttp) continue;
    try {
      const origin = baseUrl || "http://localhost:3000";
      const response = await fetch(new URL(`/pyq-data/${name}`, origin));
      if (response.ok) {
        const parsed = (await response.json()) as Question[];
        if (Array.isArray(parsed)) out.push(...parsed);
      }
    } catch {
      // no addon
    }
  }
  return out;
}

/**
 * Loads a question bank.
 *
 * Local Node (dev / `next start`): read from `data/` on disk.
 * Vercel / Cloudflare Workers: the filesystem is unavailable at request time,
 * so fall back to the statically served copy in `public/pyq-data/`.
 * Parsed banks are cached in module memory per instance/isolate.
 */
export async function getQuestions(subject: string, baseUrl?: string): Promise<Question[]> {
  const key = subject.toLowerCase();
  const cached = questionCache.get(key);
  if (cached) return cached;

  const inflight = questionLoads.get(key);
  if (inflight) return inflight;

  const load = (async () => {
    let questions: Question[] = [];
    try {
      questions = await loadFromDisk(key);
    } catch {
      try {
        questions = await loadFromAssets(key, baseUrl);
      } catch {
        // No dataset file for this subject yet (e.g. foundation class 9/10) — return empty safely.
        questions = [];
      }
    }

    const addons = await loadAddonFiles(key, baseUrl);
    if (addons.length > 0) {
      questions = mergeUnique(Array.isArray(questions) ? questions : [], addons);
    }

    const normalized = ensureUniqueIds(Array.isArray(questions) ? questions : []);
    questionCache.set(key, normalized);
    return normalized;
  })();

  questionLoads.set(key, load);
  try {
    return await load;
  } finally {
    questionLoads.delete(key);
  }
}

export function searchableText(question: Question): string {
  return [
    question.question,
    question.explanation,
    question.topic,
    question.chapter,
    question.paperTitle,
    question.options.map((o) => o.content).join(" "),
  ]
    .join(" ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function formatChapterName(slug: string): string {
  return slug.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}
