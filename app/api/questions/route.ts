import { NextRequest, NextResponse } from "next/server";
import { getQuestions, isSubjectId, searchableText } from "@/lib/dataset";
import type { QuestionFilters, QuestionsResponse, SubjectId } from "@/lib/types";

export const runtime = "nodejs";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 200;

function parseInteger(value: string | null): number | undefined {
  if (value === null || value === "") return undefined;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  const subjectParam = params.get("subject") ?? "physics";
  const subject: SubjectId = isSubjectId(subjectParam) ? subjectParam : "physics";

  const filters: QuestionFilters = {
    subject,
    chapter: params.get("chapter") || undefined,
    topic: params.get("topic") || undefined,
    year: parseInteger(params.get("year")),
    difficulty: params.get("difficulty") || undefined,
    type: params.get("type") || undefined,
    search: params.get("search")?.trim().toLowerCase() || undefined,
  };

  const page = Math.max(0, parseInteger(params.get("page")) ?? 0);
  // `limit=all` returns every matching question in one response (used by the
  // CBT window to build a full test paper without hundreds of round trips).
  const wantAll = params.get("limit") === "all";
  const limit = wantAll
    ? Number.MAX_SAFE_INTEGER
    : Math.min(
        MAX_LIMIT,
        Math.max(1, parseInteger(params.get("limit")) ?? DEFAULT_LIMIT),
      );

  let questions = getQuestions(subject);

  if (filters.chapter) {
    questions = questions.filter((q) => q.chapter === filters.chapter);
  }
  if (filters.topic) {
    questions = questions.filter((q) => q.topic === filters.topic);
  }
  if (filters.year !== undefined) {
    questions = questions.filter((q) => q.year === filters.year);
  }
  if (filters.difficulty) {
    questions = questions.filter((q) => q.difficulty === filters.difficulty);
  }
  if (filters.type) {
    questions = questions.filter((q) => q.type === filters.type);
  }
  if (filters.search) {
    const needle = filters.search;
    questions = questions.filter((q) => searchableText(q).includes(needle));
  }

  const start = page * limit;
  const body: QuestionsResponse = {
    questions: questions.slice(start, start + limit),
    total: questions.length,
    page,
    limit: wantAll ? questions.length : limit,
    hasMore: start + limit < questions.length,
    applied: { ...filters, page, limit },
  };

  return NextResponse.json(body, {
    headers: { "Cache-Control": "public, max-age=60, s-maxage=300" },
  });
}
