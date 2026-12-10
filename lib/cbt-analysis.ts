/**
 * CBT deep-analysis + localStorage test history.
 *
 * All analysis is computed locally from the student's own response data
 * (per-question dwell time, revisits, marking, option-switches). An
 * optional AI narrative can be layered on top via /api/cbt-analysis
 * (NVIDIA NIM when a key is configured) — the instant analysis below is
 * the always-available fallback and the numbers the AI is grounded in.
 *
 * History is stored only in this browser (`cl-cbt-history-v1`), newest
 * first, capped at 30 attempts. Nothing is sent anywhere except the
 * anonymised statistics payload for the optional AI narrative.
 */

export interface CBTSubjectStat {
  subject: string;
  total: number;
  correct: number;
  wrong: number;
  skipped: number;
  attempted: number;
  accuracy: number; // % of attempted
  score: number;
  timeSec: number;
  avgTimeSec: number; // per attempted question
}

export interface CBTQOutcome {
  n: number;
  status: 'correct' | 'wrong' | 'skipped';
  subject: string;
  chapter: string;
  timeSec: number;
  yourAnswer: string;
  correctAnswer: string;
  marked: boolean;
  visited: boolean;
}

export interface CBTWeakChapter {
  chapter: string;
  subject: string;
  total: number;
  attempted: number;
  correct: number;
  accuracy: number;
}

export interface CBTAnalysis {
  score: number;
  maxScore: number;
  scorePct: number;
  correct: number;
  wrong: number;
  unanswered: number;
  attempted: number;
  accuracy: number;
  durationSec: number;
  usedSec: number;
  avgPaceSec: number;
  targetPaceSec: number;
  hesitationCount: number;
  revisitCount: number;
  markedCount: number;
  markedUnanswered: number;
  visitedUnanswered: number;
  unvisitedCount: number;
  band: string;
  bandTone: 'strong' | 'good' | 'developing' | 'early';
  subjectStats: CBTSubjectStat[];
  weakChapters: CBTWeakChapter[];
  slowest: { n: number; timeSec: number; status: CBTQOutcome['status'] }[];
  narrative: string[];
  findings: string[];
  recommendations: string[];
}

export interface CBTAttemptRecord {
  id: string;
  dateISO: string;
  candidateName: string;
  paperTitle: string;
  examType: string;
  kindLabel: string;
  sqpSlug: string | null;
  sprintMode: string | null;
  score: number;
  maxScore: number;
  scorePct: number;
  correct: number;
  wrong: number;
  unanswered: number;
  accuracy: number;
  durationSec: number;
  usedSec: number;
  avgPaceSec: number;
  hesitationCount: number;
  revisitCount: number;
  markedUnanswered: number;
  unvisitedCount: number;
  band: string;
  subjectStats: CBTSubjectStat[];
  outcomes: CBTQOutcome[];
  aiText: string | null;
  aiSource: 'ai' | 'instant' | null;
}

const HISTORY_KEY = 'cl-cbt-history-v1';
const CANDIDATE_KEY = 'cl-cbt-candidate-v1';
const MAX_HISTORY = 30;

export function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m >= 60) {
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m`;
  }
  return m > 0 ? `${m}m ${String(r).padStart(2, '0')}s` : `${r}s`;
}

export interface AnalysisQuestionInput {
  subject: string;
  chapter: string;
  correctAnswer: string;
}

export function buildCBTAnalysis(args: {
  questions: AnalysisQuestionInput[];
  selected: (idx: number) => string | undefined;
  isCorrect: (idx: number) => boolean;
  marked: (idx: number) => boolean;
  visited: (idx: number) => boolean;
  timeSecByQ: Record<number, number>;
  visitsByQ: Record<number, number>;
  hesitationCount: number;
  durationSec: number;
  usedSec: number;
}): { analysis: CBTAnalysis; outcomes: CBTQOutcome[] } {
  const { questions } = args;
  const outcomes: CBTQOutcome[] = questions.map((q, idx) => {
    const sel = args.selected(idx);
    const skipped = !sel || !sel.trim();
    const status: CBTQOutcome['status'] = skipped
      ? 'skipped'
      : args.isCorrect(idx)
        ? 'correct'
        : 'wrong';
    return {
      n: idx + 1,
      status,
      subject: q.subject,
      chapter: q.chapter,
      timeSec: Math.round(args.timeSecByQ[idx] || 0),
      yourAnswer: skipped ? '—' : String(sel),
      correctAnswer: q.correctAnswer,
      marked: args.marked(idx),
      visited: args.visited(idx),
    };
  });

  const correct = outcomes.filter((o) => o.status === 'correct').length;
  const wrong = outcomes.filter((o) => o.status === 'wrong').length;
  const unanswered = outcomes.length - correct - wrong;
  const attempted = correct + wrong;
  const score = correct * 4 - wrong;
  const maxScore = questions.length * 4;
  const scorePct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const usedSec = Math.max(1, Math.round(args.usedSec));
  const avgPaceSec = Math.round(usedSec / Math.max(1, attempted));
  const targetPaceSec = Math.round(args.durationSec / Math.max(1, questions.length));

  // Subject groups (meaningful for the sprint bank; a single group for
  // full shift papers, which carry no per-question subject metadata).
  const subjectMap = new Map<string, CBTSubjectStat>();
  const chapterMap = new Map<string, CBTWeakChapter & { wrong: number }>();
  for (const o of outcomes) {
    const s = subjectMap.get(o.subject) || {
      subject: o.subject, total: 0, correct: 0, wrong: 0, skipped: 0,
      attempted: 0, accuracy: 0, score: 0, timeSec: 0, avgTimeSec: 0,
    };
    s.total += 1;
    s.timeSec += o.timeSec;
    if (o.status === 'correct') { s.correct += 1; s.attempted += 1; s.score += 4; }
    else if (o.status === 'wrong') { s.wrong += 1; s.attempted += 1; s.score -= 1; }
    else s.skipped += 1;
    subjectMap.set(o.subject, s);

    if (!o.chapter.startsWith('Question ')) {
      const key = `${o.subject}::${o.chapter}`;
      const c = chapterMap.get(key) || {
        chapter: o.chapter, subject: o.subject, total: 0, attempted: 0, correct: 0, accuracy: 0, wrong: 0,
      };
      c.total += 1;
      if (o.status === 'correct') { c.attempted += 1; c.correct += 1; }
      else if (o.status === 'wrong') { c.attempted += 1; c.wrong += 1; }
      chapterMap.set(key, c);
    }
  }
  const subjectStats = [...subjectMap.values()].map((s) => ({
    ...s,
    accuracy: s.attempted > 0 ? Math.round((s.correct / s.attempted) * 100) : 0,
    avgTimeSec: s.attempted > 0 ? Math.round(s.timeSec / s.attempted) : 0,
  }));
  const weakChapters = [...chapterMap.values()]
    .filter((c) => c.attempted >= 2)
    .map((c) => ({ ...c, accuracy: Math.round((c.correct / Math.max(1, c.attempted)) * 100) }))
    .sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted)
    .slice(0, 3)
    .map(({ wrong: _wrong, ...rest }) => rest);

  const markedCount = outcomes.filter((o) => o.marked).length;
  const markedUnanswered = outcomes.filter((o) => o.marked && o.status === 'skipped').length;
  const visitedUnanswered = outcomes.filter((o) => o.visited && !o.marked && o.status === 'skipped').length;
  const unvisitedCount = outcomes.filter((o) => !o.visited).length;
  const revisitCount = Object.values(args.visitsByQ).reduce((sum, v) => sum + Math.max(0, v - 1), 0);
  const slowest = [...outcomes]
    .filter((o) => o.timeSec > 0)
    .sort((a, b) => b.timeSec - a.timeSec)
    .slice(0, 3)
    .map((o) => ({ n: o.n, timeSec: o.timeSec, status: o.status }));

  const band: CBTAnalysis['band'] =
    scorePct >= 80 ? 'Outstanding' : scorePct >= 60 ? 'Strong' : scorePct >= 40 ? 'Building' : 'Early stage';
  const bandTone: CBTAnalysis['bandTone'] =
    scorePct >= 80 ? 'strong' : scorePct >= 60 ? 'good' : scorePct >= 40 ? 'developing' : 'early';

  const strongest = [...subjectStats].filter((s) => s.attempted >= 3).sort((a, b) => b.accuracy - a.accuracy)[0];
  const weakest = [...subjectStats].filter((s) => s.attempted >= 3).sort((a, b) => a.accuracy - b.accuracy)[0];
  const slowQ = slowest[0];

  // ── Instant narrative (always available; the optional AI text layers over it) ──
  const bandLine =
    band === 'Outstanding'
      ? 'This is competition-grade performance — your accuracy and selection are both working.'
      : band === 'Strong'
        ? 'A strong showing: the concepts are mostly in place, with marks leaking at the margins.'
        : band === 'Building'
          ? 'The foundation is there; this score is mainly limited by conversion — known concepts not turning into marks.'
          : 'An early-stage baseline. The most valuable next step is converting this attempt into targeted revision, not more full mocks yet.';
  const penaltyLine =
    wrong >= 3
      ? ` Negative marking cost you ${wrong} mark${wrong === 1 ? '' : 's'} — had those guesses been skipped, the score would have been ${score + wrong}.`
      : '';
  const p1 = `You scored ${score}/${maxScore} (${scorePct}%) with ${accuracy}% accuracy from ${attempted} attempted questions (${correct} correct, ${wrong} wrong, ${unanswered} skipped). ${bandLine}${penaltyLine}`;

  const paceFragments: string[] = [];
  if (attempted > 0) {
    paceFragments.push(
      `Your average pace was ${avgPaceSec}s per attempted question against a budget of ${targetPaceSec}s per question for this paper.`,
    );
  }
  if (slowQ) {
    const share = Math.round((slowQ.timeSec / usedSec) * 100);
    paceFragments.push(
      `Question ${slowQ.n} absorbed ${formatDuration(slowQ.timeSec)} — ${share}% of your total time — so parking long questions in the first pass is your biggest time lever.`,
    );
  }
  if (unvisitedCount > 0) {
    paceFragments.push(`${unvisitedCount} question${unvisitedCount === 1 ? '' : 's'} never opened: in a real hall, an unseen question is a guaranteed zero, so a fast first sweep matters.`);
  }
  if (markedUnanswered > 0) {
    paceFragments.push(`You flagged ${markedUnanswered} question${markedUnanswered === 1 ? '' : 's'} for review but never answered them.`);
  }
  const p2 = paceFragments.join(' ');

  const findings: string[] = [];
  if (strongest && subjectStats.length > 1) {
    findings.push(`${strongest.subject} was your strongest area — ${strongest.correct}/${strongest.attempted} correct (${strongest.accuracy}% accuracy, ${strongest.score >= 0 ? '+' : ''}${strongest.score} marks).`);
  }
  if (weakest && subjectStats.length > 1 && weakest.subject !== strongest?.subject) {
    findings.push(`${weakest.subject} is the priority gap — only ${weakest.correct}/${weakest.attempted} correct (${weakest.accuracy}% accuracy).`);
  }
  if (weakChapters[0]) {
    const w = weakChapters[0];
    findings.push(`Weakest chapter: ${w.chapter} (${w.subject}) at ${w.accuracy}% accuracy over ${w.attempted} attempted questions.`);
  }
  if (markedUnanswered > 0) {
    findings.push(`Review without commitment: ${markedUnanswered} marked question${markedUnanswered === 1 ? '' : 's'} left unanswered — the second pass needs a decision rule, not just a bookmark.`);
  }
  if (args.hesitationCount >= 3) {
    findings.push(`Option-switching: you changed a selected answer ${args.hesitationCount} times. Frequent switching usually signals a half-known concept rather than carelessness — revise the underlying idea.`);
  }
  if (revisitCount >= 5) {
    findings.push(`You revisited earlier questions ${revisitCount} extra times. Some revisiting is healthy; beyond ~5, it eats the buffer you need for a calm final sweep.`);
  }
  if (accuracy < 45 && attempted >= 10) {
    findings.push(`High attempt volume at ${accuracy}% accuracy: the paper rewarded guessing less than it punished it (${wrong} marks lost to negative marking).`);
  }
  if (unvisitedCount >= Math.max(3, Math.round(questions.length / 4))) {
    findings.push(`Time ran out before access: ${unvisitedCount} questions unvisited. A two-pass strategy (fast first sweep, then deep questions) fixes this directly.`);
  }
  if (slowQ && slowQ.timeSec >= 90) {
    findings.push(`Biggest time sink: Q${slowQ.n} at ${formatDuration(slowQ.timeSec)} (${slowQ.status}). Set a hard per-question cap in your first pass.`);
  }

  const recommendations: string[] = [];
  if (weakChapters[0]) {
    const w = weakChapters[0];
    recommendations.push(`Revise "${w.chapter}" (${w.subject}) next — ${w.accuracy}% accuracy here. Re-attempt its PYQs before your next full mock.`);
  } else if (weakest && subjectStats.length > 1 && weakest.accuracy < 60) {
    recommendations.push(`Rebuild ${weakest.subject} fundamentals (${weakest.accuracy}% accuracy this test), then take a subject-only sprint before a full paper.`);
  }
  if (avgPaceSec > targetPaceSec * 1.3 && attempted > 0) {
    recommendations.push(`Train pace: run 15-question timed sprints targeting ~${targetPaceSec}s each until your average drops below it.`);
  }
  if (unvisitedCount >= 3) {
    recommendations.push('Use two passes in the next mock: first sweep only questions you can solve confidently, then return to the marked ones with the remaining time.');
  }
  if (wrong >= 4) {
    recommendations.push(`Be more selective: ${wrong} wrong answers cost ${wrong} marks. Skip when your confidence is under ~50% — a skip is worth more than a coin-flip guess.`);
  }
  if (markedUnanswered >= 2) {
    recommendations.push('In review, give every marked question a yes/no decision within 30 seconds — answered-or-skipped deliberately, not left open.');
  }
  if (args.hesitationCount >= 4) {
    recommendations.push('First-instinct discipline: on the next paper, only change an answer when you can name the specific error in your first reasoning.');
  }
  if (bandTone === 'strong' || bandTone === 'good') {
    recommendations.push('Lock it in: re-attempt this same paper in about 7 days and compare — retention after a gap is the real test of readiness.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Review every wrong answer in the key below, note the concept behind each, and re-attempt this paper in 7 days to check retention.');
  }

  const analysis: CBTAnalysis = {
    score, maxScore, scorePct, correct, wrong, unanswered, attempted, accuracy,
    durationSec: args.durationSec, usedSec, avgPaceSec, targetPaceSec,
    hesitationCount: args.hesitationCount,
    revisitCount,
    markedCount, markedUnanswered, visitedUnanswered, unvisitedCount,
    band, bandTone,
    subjectStats, weakChapters, slowest,
    narrative: [p1, ...(p2 ? [p2] : [])],
    findings: findings.slice(0, 5),
    recommendations: recommendations.slice(0, 4),
  };

  return { analysis, outcomes };
}

// ── localStorage history ──

export function loadCBTPrepHistory(): CBTAttemptRecord[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CBTAttemptRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveCBTAttempt(record: CBTAttemptRecord): CBTAttemptRecord[] {
  try {
    const next = [record, ...loadCBTPrepHistory()].slice(0, MAX_HISTORY);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    return next;
  } catch {
    return loadCBTPrepHistory();
  }
}

export function patchCBTAttempt(
  id: string,
  patch: Partial<Pick<CBTAttemptRecord, 'aiText' | 'aiSource'>>,
): CBTAttemptRecord[] {
  try {
    const next = loadCBTPrepHistory().map((r) => (r.id === id ? { ...r, ...patch } : r));
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    return next;
  } catch {
    return loadCBTPrepHistory();
  }
}

export function clearCBTPrepHistory(): CBTAttemptRecord[] {
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // storage unavailable — nothing to clear
  }
  return [];
}

export function loadCandidateName(): string {
  try {
    return window.localStorage.getItem(CANDIDATE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveCandidateName(name: string): void {
  try {
    if (name.trim()) window.localStorage.setItem(CANDIDATE_KEY, name.trim());
  } catch {
    // storage unavailable — name simply won't prefill next time
  }
}
