import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");

export function isSubjectId(value: string): value is "physics" | "chemistry" | "mathematics" {
  return ["physics", "chemistry", "mathematics"].includes(value);
}

let metaCache: any = null;

export function getDatasetMeta(): any {
  if (metaCache) return metaCache;
  const raw = fs.readFileSync(path.join(DATA_DIR, "meta.json"), "utf8");
  metaCache = JSON.parse(raw);
  return metaCache;
}

const questionCache = new Map<string, any[]>();

export function getQuestions(subject: string): any[] {
  const cached = questionCache.get(subject);
  if (cached) return cached;
  const raw = fs.readFileSync(path.join(DATA_DIR, `${subject}.json`), "utf8");
  const questions = JSON.parse(raw);
  questionCache.set(subject, questions);
  return questions;
}

export function searchableText(question: any): string {
  return [
    question.question,
    question.explanation,
    question.topic,
    question.chapter,
    question.paperTitle,
    question.options.map((o: any) => o.content).join(" "),
  ]
    .join(" ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function formatChapterName(slug: string): string {
  return slug.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}
