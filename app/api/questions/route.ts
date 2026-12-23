import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { filterQuestionsByExam, getQuestions, searchableText } from "@/lib/dataset";
import type { QuestionFilters, QuestionsResponse } from "@/lib/types";

export const runtime = "nodejs";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 500; // hard cap even for limit=all
const MAX_PAGE_SIZE = 50;

const QuerySchema = z.object({
  subject: z.string().min(1).max(40).optional(),
  exam: z.enum(["jee", "neet"]).optional(),
  chapter: z.string().min(1).max(120).optional(),
  chapterId: z.string().min(1).max(120).optional(),
  topic: z.string().min(1).max(120).optional(),
  year: z.coerce.number().int().min(1900).max(2100).optional(),
  difficulty: z.string().min(1).max(40).optional(),
  type: z.string().min(1).max(40).optional(),
  search: z.string().trim().min(1).max(120).optional(),
  classLevel: z.coerce.number().int().pipe(z.union([z.literal(9), z.literal(10), z.literal(11), z.literal(12)])).optional(),
  board: z.string().min(1).max(40).optional(),
  page: z.coerce.number().int().min(0).max(10000).optional(),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).optional(),
  limit: z.union([z.literal("all"), z.coerce.number().int().min(1).max(MAX_LIMIT)]).optional(),
}).strict();

const ALLOWED_KEYS = new Set(Object.keys(QuerySchema.shape));

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  for (const key of params.keys()) {
    if (!ALLOWED_KEYS.has(key)) {
      return NextResponse.json({ error: "invalid_input" }, { status: 400 });
    }
  }

  const raw: Record<string, string> = {};
  for (const [key, value] of params.entries()) raw[key] = value;

  const parsed = QuerySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }
  const q = parsed.data;

  const subjectParam = (q.subject ?? "physics").toLowerCase();
  const subject = subjectParam; // allow known + future subject ids; loader returns [] safely

  const filters: QuestionFilters = {
    subject,
    exam: q.exam,
    chapter: q.chapter,
    chapterId: q.chapterId,
    topic: q.topic,
    year: q.year,
    difficulty: q.difficulty,
    type: q.type,
    search: q.search?.toLowerCase(),
    classLevel: q.classLevel as 9 | 10 | 11 | 12 | undefined,
    board: q.board,
  };

  const page = q.page ?? 0;
  const wantAll = q.limit === "all";
  const requestedLimit = wantAll ? MAX_LIMIT : (typeof q.limit === "number" ? q.limit : DEFAULT_LIMIT);
  const pageSize = q.pageSize ?? Math.min(requestedLimit, MAX_PAGE_SIZE);
  const limit = wantAll ? MAX_LIMIT : Math.min(requestedLimit, MAX_LIMIT);

  let questions = await getQuestions(subject, request.url);
  if (filters.exam) {
    questions = filterQuestionsByExam(questions, filters.exam);
  }

  if (filters.chapter) {
    questions = questions.filter((item) => item.chapter === filters.chapter);
  }
  if (filters.chapterId) {
    questions = questions.filter((item) => (item.chapterId || item.chapter) === filters.chapterId);
  }
  if (filters.topic) {
    questions = questions.filter((item) => item.topic === filters.topic);
  }
  if (filters.year !== undefined) {
    questions = questions.filter((item) => item.year === filters.year);
  }
  if (filters.difficulty) {
    questions = questions.filter((item) => item.difficulty === filters.difficulty);
  }
  if (filters.type) {
    questions = questions.filter((item) => item.type === filters.type);
  }
  if (filters.classLevel !== undefined) {
    questions = questions.filter((item) => item.classLevel === filters.classLevel);
  }
  if (filters.board) {
    questions = questions.filter((item) => (item.board || "").toLowerCase() === filters.board?.toLowerCase());
  }
  if (filters.search) {
    const needle = filters.search;
    questions = questions.filter((item) => searchableText(item).includes(needle));
  }

  // Pagination: prefer pageSize; keep limit for backward compat. Capped.
  const effectiveLimit = wantAll ? Math.min(limit, MAX_LIMIT) : Math.min(pageSize || limit, wantAll ? MAX_LIMIT : limit);
  const start = page * effectiveLimit;
  const body: QuestionsResponse = {
    questions: questions.slice(start, start + effectiveLimit),
    total: questions.length,
    page,
    limit: effectiveLimit,
    pageSize: effectiveLimit,
    hasMore: start + effectiveLimit < questions.length,
    applied: { ...filters, page, limit: effectiveLimit, pageSize: effectiveLimit },
  };

  const etag = 'W/"q-' + Buffer.from(JSON.stringify([subject, page, effectiveLimit, body.total, filters.exam||'', filters.chapter||'', filters.chapterId||'', filters.topic||'', filters.year||'', filters.difficulty||'', filters.type||'', filters.classLevel||'', filters.board||'', filters.search||''])).toString('base64').slice(0, 48) + '"';
  if (request.headers.get('if-none-match') === etag) {
    return new NextResponse(null, { status: 304, headers: { ETag: etag, 'Cache-Control': 'public, max-age=60, s-maxage=3600, stale-while-revalidate=86400' } });
  }
  return NextResponse.json(body, {
    headers: {
      "Cache-Control": "public, max-age=60, s-maxage=3600, stale-while-revalidate=86400",
      "ETag": etag,
    },
  });
}
