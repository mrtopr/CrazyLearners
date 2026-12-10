import { NextResponse } from 'next/server';

const NVIDIA_API_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';

function num(v: unknown, fallback = 0): number {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function str(v: unknown, max = 120): string {
  return String(v ?? '').trim().slice(0, max);
}

/**
 * AI deep-analysis for a submitted CBT mock. Receives only anonymised
 * attempt statistics (no candidate identity, no question text) and asks
 * the model to interpret exactly those numbers. Fails soft: when no
 * NVIDIA_API_KEY is configured the client uses its instant local
 * analysis instead — exactly like /api/doubts.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const s = body?.stats && typeof body.stats === 'object' ? body.stats : null;
    if (!s || !Number.isFinite(num(s.maxScore)) || num(s.maxScore) <= 0) {
      return NextResponse.json({ error: 'Missing attempt statistics.' }, { status: 400 });
    }

    const summary = {
      paper: str(s.paperTitle, 140),
      exam: str(s.examType, 60),
      score: num(s.score),
      maxScore: num(s.maxScore),
      scorePct: num(s.scorePct),
      accuracyPct: num(s.accuracy),
      correct: num(s.correct),
      wrong: num(s.wrong),
      skipped: num(s.unanswered),
      attempted: num(s.attempted),
      avgPaceSec: num(s.avgPaceSec),
      targetPaceSec: num(s.targetPaceSec),
      timeUsedSec: num(s.usedSec),
      durationSec: num(s.durationSec),
      optionSwitches: num(s.hesitationCount),
      revisits: num(s.revisitCount),
      markedButUnanswered: num(s.markedUnanswered),
      unvisited: num(s.unvisitedCount),
      subjects: Array.isArray(s.subjectStats)
        ? s.subjectStats.slice(0, 6).map((x: Record<string, unknown>) => ({
            subject: str(x.subject, 40),
            correct: num(x.correct),
            attempted: num(x.attempted),
            accuracyPct: num(x.accuracy),
            score: num(x.score),
          }))
        : [],
      weakChapters: Array.isArray(s.weakChapters)
        ? s.weakChapters.slice(0, 3).map((x: Record<string, unknown>) => ({
            chapter: str(x.chapter, 80),
            subject: str(x.subject, 40),
            accuracyPct: num(x.accuracy),
            attempted: num(x.attempted),
          }))
        : [],
      slowestQuestions: Array.isArray(s.slowest)
        ? s.slowest.slice(0, 3).map((x: Record<string, unknown>) => ({
            q: num(x.n),
            seconds: num(x.timeSec),
            result: str(x.status, 20),
          }))
        : [],
    };

    const apiKey = process.env.NVIDIA_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({ configured: false, answer: null });
    }

    const model = process.env.NVIDIA_MODEL?.trim() || 'nvidia/nemotron-3.5-bolt-e4b';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const res = await fetch(NVIDIA_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content:
              'You are an Indian JEE/NEET mentor writing a post-mock performance review. Use ONLY the statistics provided — never invent chapters, topics, ranks or percentiles that are not in the data. Be specific with numbers, honest, and practical. Output plain text: two short paragraphs of analysis, then a line "Do next:" followed by exactly 3 short bullet points starting with "- ". No markdown bold, no headings.',
          },
          {
            role: 'user',
            content: `Analyse this mock-test attempt and tell the student what happened and what to do next:\n${JSON.stringify(summary)}`,
          },
        ],
        temperature: 0.3,
        max_tokens: 650,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      const err = await res.text().catch(() => '');
      return NextResponse.json(
        { configured: true, error: `NVIDIA NIM returned ${res.status}: ${err.slice(0, 120)}` },
        { status: 502 },
      );
    }

    const json = await res.json();
    const answer = json?.choices?.[0]?.message?.content?.trim();

    if (!answer) {
      return NextResponse.json({ configured: true, answer: null });
    }

    return NextResponse.json({ configured: true, model, answer });
  } catch (err) {
    console.error('CBT analysis error:', err);
    return NextResponse.json({ error: 'CBT analysis request failed.' }, { status: 500 });
  }
}
