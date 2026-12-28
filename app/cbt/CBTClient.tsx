'use client';

import { useState, useEffect, useMemo, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  Bookmark,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  MonitorCheck,
  ListChecks,
  Sparkles,
  History,
  Trash2,
  Play,
  FileText,
  BarChart3,
  ChevronDown,
} from 'lucide-react';
import pyqsRaw from '@/db/pyqs.json';
import { PYQ_PAPERS, JEEHUB_SHIFT_PAPERS } from '@/lib/catalog';
import { useStudyStore, type StreamType } from '@/lib/study-store';
import {
  buildCBTAnalysis,
  clearCBTPrepHistory,
  formatDuration,
  loadCandidateName,
  loadCBTPrepHistory,
  patchCBTAttempt,
  saveCandidateName,
  saveCBTAttempt,
  type CBTAnalysis,
  type CBTAttemptRecord,
} from '@/lib/cbt-analysis';
import { ThemeToggle } from '../components/ThemeToggle';
import { SiteHeader } from '../components/SiteHeader';
import { MathText } from '../components/MathText';
import { CBTSimulatorSkeleton } from '../components/Loaders';

interface NormalizedOption {
  key: string;
  text: string | null;
  imgUrl?: string | null;
}

type ExamTrackKey = 'jee' | 'neet';

function trackFromExamLabel(label: string): ExamTrackKey | null {
  const value = String(label || '').toLowerCase();
  if (value.includes('neet')) return 'neet';
  if (value.includes('jee')) return 'jee';
  return null;
}

function paperMatchesStream(examTitle: string, stream: StreamType): boolean {
  if (stream === 'JEE') return trackFromExamLabel(examTitle) === 'jee';
  if (stream === 'NEET') return trackFromExamLabel(examTitle) === 'neet';
  return true;
}

interface NormalizedQuestion {
  id: string;
  subject: string;
  chapter: string;
  examLabel: string;
  examTrack: ExamTrackKey | null;
  difficulty: string;
  text: string;
  imgUrl?: string | null;
  isNumerical: boolean;
  options: NormalizedOption[];
  correctAnswer: string;
  solutionText?: string;
}

interface JeeHubRawQuestion {
  qid: string;
  question_number: number;
  question_value?: { text?: string | null; img_url?: string | null };
  options?: Record<string, string | { text?: string | null; img_url?: string | null }>;
  type?: string;
  correct_answer: number | string;
}

const CURATED_QUESTIONS: NormalizedQuestion[] = (
  pyqsRaw as {
    exam_type: string;
    exam_year: number;
    subject: string;
    chapter: string;
    difficulty: string;
    question_text: string;
    options: string[];
    correct_answer: string;
    solution_text: string;
  }[]
).map((q, i) => ({
  id: `cur-${i}`,
  subject: q.subject,
  chapter: q.chapter,
  // Authored practice questions — deliberately NOT labelled with an exam
  // or year, so they are never mistaken for official previous-year papers
  // (those live in /pyqs and the full shift papers below).
  examLabel: 'Curated Practice',
  examTrack: trackFromExamLabel(q.exam_type),
  difficulty: q.difficulty,
  text: q.question_text,
  isNumerical: false,
  options: q.options.map((opt, idx) => ({
    key: String.fromCharCode(65 + idx),
    text: opt,
  })),
  correctAnswer: q.correct_answer,
  solutionText: q.solution_text,
}));

function normalizeJeeHubQuestions(rawList: JeeHubRawQuestion[], examTitle: string): NormalizedQuestion[] {
  return rawList.map((item, idx) => {
    const entries = Object.entries(item.options || {});
    const isNumerical = entries.length === 0 || item.type === 'numerical';
    const options: NormalizedOption[] = entries.map(([k, v]) => {
      if (typeof v === 'string') {
        return { key: k, text: v, imgUrl: null };
      }
      return { key: k, text: v?.text || null, imgUrl: v?.img_url || null };
    });

    let correctAnswer = String(item.correct_answer);
    if (!isNumerical && typeof item.correct_answer === 'number') {
      const targetOpt = options[Math.round(item.correct_answer)];
      correctAnswer = targetOpt ? targetOpt.key : String(item.correct_answer);
    }

    return {
      id: item.qid || `sqp-${idx}`,
      subject: examTitle.includes('NEET') ? 'NEET UG' : 'Full Paper',
      chapter: `Question ${item.question_number || idx + 1}`,
      examLabel: examTitle,
      examTrack: trackFromExamLabel(examTitle),
      difficulty: 'Official Shift',
      text: item.question_value?.text || 'Refer to the diagram below:',
      imgUrl: item.question_value?.img_url || null,
      isNumerical,
      options,
      correctAnswer,
    };
  });
}

type PresetMode = 'ALL' | 'JEE' | 'NEET' | 'Physics' | 'Chemistry' | 'Maths' | 'Biology';

const PRESET_LABELS: Record<PresetMode, string> = {
  ALL: 'All',
  JEE: 'All JEE',
  NEET: 'All NEET',
  Physics: 'Physics',
  Chemistry: 'Chemistry',
  Maths: 'Maths',
  Biology: 'Biology',
};

function modesForStream(stream: StreamType): PresetMode[] {
  if (stream === 'JEE') return ['JEE', 'Physics', 'Chemistry', 'Maths'];
  if (stream === 'NEET') return ['NEET', 'Physics', 'Chemistry', 'Biology'];
  return ['ALL', 'JEE', 'NEET', 'Physics', 'Chemistry', 'Maths', 'Biology'];
}

function streamDefaultMode(stream: StreamType): PresetMode {
  if (stream === 'JEE') return 'JEE';
  if (stream === 'NEET') return 'NEET';
  return 'ALL';
}

function filterCuratedByMode(mode: PresetMode, stream: StreamType): NormalizedQuestion[] {
  const streamTrack: ExamTrackKey | null =
    stream === 'JEE' ? 'jee' : stream === 'NEET' ? 'neet' : null;
  const exam: ExamTrackKey | null =
    mode === 'JEE' ? 'jee' : mode === 'NEET' ? 'neet' : streamTrack;
  const pool = exam
    ? CURATED_QUESTIONS.filter((question) => question.examTrack === exam)
    : CURATED_QUESTIONS;

  if (mode === 'JEE') return pool.filter((question) => question.subject !== 'Biology');
  if (mode === 'NEET') return pool.filter((question) => question.subject !== 'Maths');
  if (mode === 'Physics' || mode === 'Chemistry' || mode === 'Maths' || mode === 'Biology') {
    return pool.filter((question) => question.subject === mode);
  }
  if (exam === 'jee') return pool.filter((question) => question.subject !== 'Biology');
  if (exam === 'neet') return pool.filter((question) => question.subject !== 'Maths');
  return pool;
}

interface QState {
  visited: boolean;
  marked: boolean;
  selectedValue?: string;
}

function CBTInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paperId = searchParams.get('paperId');
  const sqpSlug = searchParams.get('sqp');

  const matchedPaper = PYQ_PAPERS.find((p) => p.id === paperId);
  const matchedShift = JEEHUB_SHIFT_PAPERS.find((s) => s.slug === sqpSlug);

  const { profile, recordCBTAttempt, recordAttempts, recordMistakes, togglePaperAttempted, attemptedPapers } = useStudyStore();
  const stream = profile.stream;
  const streamMode = streamDefaultMode(stream);
  const streamSprintModes = modesForStream(stream);
  const paperCompatible = !matchedShift || paperMatchesStream(matchedShift.exam, stream);
  // A full paper link stays active only while its exam matches the selected stream.
  const activeShift = matchedShift && paperCompatible ? matchedShift : null;

  const initialMode: PresetMode =
    streamMode !== 'ALL'
      ? streamMode
      : matchedPaper?.type === 'NEET'
        ? 'NEET'
        : matchedPaper?.type === 'JEE Main' || matchedPaper?.type === 'JEE Adv.'
          ? 'JEE'
          : 'ALL';

  const [mode, setMode] = useState<PresetMode>(initialMode);
  const activeMode: PresetMode = streamSprintModes.includes(mode) ? mode : streamMode;
  const [sqpQuestions, setSqpQuestions] = useState<NormalizedQuestion[] | null>(null);
  const [loadingSqp, setLoadingSqp] = useState(false);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [qState, setQState] = useState<Record<number, QState>>({ 0: { visited: true, marked: false } });
  const [timeLeft, setTimeLeft] = useState(activeShift ? activeShift.durationMin * 60 : 1800);
  const [isPaused, setIsPaused] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [hesitationCount, setHesitationCount] = useState(0);
  const lastSwitchRef = useRef<number>(Date.now());

  // ── NTA-style flow: setup (details + selection) → guidelines → testing → report ──
  type CBTPhase = 'setup' | 'instructions' | 'testing' | 'submitted';
  const [phase, setPhase] = useState<CBTPhase>('setup');
  const [testKind, setTestKind] = useState<'full' | 'sprint'>(
    sqpSlug && matchedShift && paperMatchesStream(matchedShift.exam, stream) ? 'full' : 'sprint',
  );
  const [candidateName, setCandidateName] = useState('');
  const [sprintDurationMin, setSprintDurationMin] = useState(30);
  const [declared, setDeclared] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<CBTAnalysis | null>(null);
  const [aiText, setAiText] = useState<string | null>(null);
  const [aiModel, setAiModel] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [history, setHistory] = useState<CBTAttemptRecord[]>([]);
  const [historyOpenId, setHistoryOpenId] = useState<string | null>(null);
  const [paperExamFilter, setPaperExamFilter] = useState('All');
  const [paperSearch, setPaperSearch] = useState('');
  // Per-question dwell time + visits (feed the deep analysis).
  const segmentStartRef = useRef<number>(Date.now());
  const qSecondsRef = useRef<Record<number, number>>({});
  const qVisitsRef = useRef<Record<number, number>>({ 0: 1 });
  const submittedRef = useRef(false);

  useEffect(() => {
    setCandidateName(loadCandidateName());
    setHistory(loadCBTPrepHistory());
  }, []);

  useEffect(() => {
    if (!sqpSlug || !matchedShift || !paperMatchesStream(matchedShift.exam, stream)) {
      setSqpQuestions(null);
      return;
    }
    let active = true;
    setLoadingSqp(true);
    fetch(`/sqp/${sqpSlug}.json`)
      .then((res) => res.json())
      .then((data: JeeHubRawQuestion[]) => {
        if (!active) return;
        const normalized = normalizeJeeHubQuestions(data, matchedShift.title);
        setSqpQuestions(normalized);
        setCurrentIdx(0);
        setQState({ 0: { visited: true, marked: false } });
        setTimeLeft(matchedShift.durationMin * 60);
        setIsSubmitted(false);
        setIsPaused(false);
        setHesitationCount(0);
        qSecondsRef.current = {};
        qVisitsRef.current = { 0: 1 };
        segmentStartRef.current = Date.now();
        submittedRef.current = false;
        setLastAnalysis(null);
        setAiText(null);
        setAiModel(null);
        setAiLoading(false);
      })
      .catch(() => {
        if (active) setSqpQuestions(null);
      })
      .finally(() => {
        if (active) setLoadingSqp(false);
      });
    return () => {
      active = false;
    };
  }, [sqpSlug, matchedShift, stream]);

  const questions = useMemo(() => {
    if (sqpQuestions && sqpQuestions.length > 0) return sqpQuestions;
    return filterCuratedByMode(activeMode, stream);
  }, [activeMode, sqpQuestions, stream]);

  const activeQuestion = questions[currentIdx] || questions[0];

  const totalDurationSec =
    testKind === 'full' && matchedShift
      ? matchedShift.durationMin * 60
      : sprintDurationMin * 60;

  const handleModeSwitch = (nextMode: PresetMode) => {
    if (sqpSlug) {
      router.push('/cbt');
    }
    setSqpQuestions(null);
    setMode(nextMode);
    setCurrentIdx(0);
    setQState({ 0: { visited: true, marked: false } });
    setTimeLeft(sprintDurationMin * 60);
    setIsSubmitted(false);
    setIsPaused(false);
    setHesitationCount(0);
    qSecondsRef.current = {};
    qVisitsRef.current = { 0: 1 };
    segmentStartRef.current = Date.now();
    submittedRef.current = false;
    setLastAnalysis(null);
    setAiText(null);
    setAiModel(null);
    setAiLoading(false);
    lastSwitchRef.current = Date.now();
  };

  useEffect(() => {
    if (phase !== 'testing' || isPaused || isSubmitted || loadingSqp) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase, isPaused, isSubmitted, loadingSqp]);

  useEffect(() => {
    if (timeLeft === 0 && phase === 'testing' && !isSubmitted && !loadingSqp) {
      submitExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, phase]);

  const goToQuestion = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= questions.length) return;
    // Accumulate dwell time on the question we are leaving.
    const now = Date.now();
    qSecondsRef.current[currentIdx] =
      (qSecondsRef.current[currentIdx] || 0) + (now - segmentStartRef.current) / 1000;
    segmentStartRef.current = now;
    qVisitsRef.current[nextIdx] = (qVisitsRef.current[nextIdx] || 0) + 1;
    lastSwitchRef.current = Date.now();
    setCurrentIdx(nextIdx);
    setQState((prev) => ({
      ...prev,
      [nextIdx]: {
        visited: true,
        marked: prev[nextIdx]?.marked || false,
        selectedValue: prev[nextIdx]?.selectedValue,
      },
    }));
  };

  const selectValue = (val: string) => {
    if (isSubmitted) return;
    setQState((prev) => {
      const existing = prev[currentIdx]?.selectedValue;
      if (existing && existing !== val) {
        setHesitationCount((h) => h + 1);
      }
      return {
        ...prev,
        [currentIdx]: {
          visited: true,
          marked: prev[currentIdx]?.marked || false,
          selectedValue: val,
        },
      };
    });
  };

  const saveAndNext = () => {
    const next = currentIdx + 1 < questions.length ? currentIdx + 1 : 0;
    goToQuestion(next);
  };

  const markForReviewAndNext = () => {
    setQState((prev) => ({
      ...prev,
      [currentIdx]: {
        visited: true,
        marked: true,
        selectedValue: prev[currentIdx]?.selectedValue,
      },
    }));
    const next = currentIdx + 1 < questions.length ? currentIdx + 1 : 0;
    goToQuestion(next);
  };

  const clearResponse = () => {
    setQState((prev) => ({
      ...prev,
      [currentIdx]: {
        visited: true,
        marked: prev[currentIdx]?.marked || false,
        selectedValue: undefined,
      },
    }));
  };

  const checkCorrect = (q: NormalizedQuestion, sel?: string) => {
    if (!sel) return false;
    if (q.isNumerical) {
      return Number(sel.trim()) === Number(q.correctAnswer.trim()) || sel.trim() === q.correctAnswer.trim();
    }
    // For curated questions correctAnswer is option text; for JeeHub it's option key ('A', 'B', etc.)
    const matchedOpt = q.options.find((o) => o.key === sel || o.text === sel);
    return sel === q.correctAnswer || matchedOpt?.key === q.correctAnswer || matchedOpt?.text === q.correctAnswer;
  };

  const submitExam = () => {
    if (submittedRef.current || isSubmitted) return;
    submittedRef.current = true;

    // Close the dwell segment for the question on screen.
    const now = Date.now();
    qSecondsRef.current[currentIdx] =
      (qSecondsRef.current[currentIdx] || 0) + (now - segmentStartRef.current) / 1000;
    segmentStartRef.current = now;

    const built = buildCBTAnalysis({
      questions,
      selected: (i) => qState[i]?.selectedValue,
      isCorrect: (i) => checkCorrect(questions[i], qState[i]?.selectedValue),
      marked: (i) => !!qState[i]?.marked,
      visited: (i) => !!qState[i]?.visited,
      timeSecByQ: qSecondsRef.current,
      visitsByQ: qVisitsRef.current,
      hesitationCount,
      durationSec: totalDurationSec,
      usedSec: totalDurationSec - timeLeft,
    });
    const a = built.analysis;
    setLastAnalysis(a);

    const paperTitle =
      activeShift?.title || matchedPaper?.title || `CrazyLearners ${activeMode} Practice Sprint`;
    const examType =
      activeShift?.exam ||
      matchedPaper?.type ||
      (stream === 'JEE' || stream === 'NEET' ? `${stream} · ${activeMode}` : activeMode);

    recordCBTAttempt({
      paperTitle,
      examType,
      score: a.score,
      maxScore: a.maxScore,
      accuracy: a.accuracy,
      correct: a.correct,
      wrong: a.wrong,
      unanswered: a.unanswered,
      avgSecondsPerQ: a.avgPaceSec,
      hesitationCount,
    });

    if (matchedPaper && !attemptedPapers.includes(matchedPaper.id)) {
      togglePaperAttempted(matchedPaper.id);
    }

    // Phase 3: question-level attempts + auto-collected mistakes.
    const stripHtml = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    recordAttempts(
      built.outcomes.map((o, idx) => ({
        questionId: questions[idx]?.id,
        subject: o.subject,
        chapter: o.chapter,
        correct: o.status === 'correct' ? true : o.status === 'wrong' ? false : null,
      })),
    );
    recordMistakes(
      built.outcomes
        .map((o, idx) => ({ o, q: questions[idx] }))
        .filter(({ o }) => o.status !== 'correct')
        .map(({ o, q }) => ({
          questionId: q?.id ?? `cbt-q-${o.n}`,
          question: q ? stripHtml(q.text).slice(0, 280) : `Question ${o.n}`,
          subject: o.subject,
          chapter: o.chapter,
          source: 'CBT' as const,
          result: o.status === 'wrong' ? 'wrong' : 'skipped',
          yourAnswer: o.yourAnswer,
          correctAnswer: o.correctAnswer,
        })),
    );

    // Persist to local test history (this device only).
    const recordId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const record: CBTAttemptRecord = {
      id: recordId,
      dateISO: new Date().toISOString(),
      candidateName: candidateName.trim(),
      paperTitle,
      examType,
      kindLabel: testKind === 'full' ? 'Full Official Paper' : 'Quick Sprint',
      sqpSlug: activeShift?.slug || null,
      sprintMode: testKind === 'sprint' ? activeMode : null,
      score: a.score,
      maxScore: a.maxScore,
      scorePct: a.scorePct,
      correct: a.correct,
      wrong: a.wrong,
      unanswered: a.unanswered,
      accuracy: a.accuracy,
      durationSec: a.durationSec,
      usedSec: a.usedSec,
      avgPaceSec: a.avgPaceSec,
      hesitationCount: a.hesitationCount,
      revisitCount: a.revisitCount,
      markedUnanswered: a.markedUnanswered,
      unvisitedCount: a.unvisitedCount,
      band: a.band,
      subjectStats: a.subjectStats,
      outcomes: built.outcomes,
      aiText: null,
      aiSource: null,
    };
    setHistory(saveCBTAttempt(record));

    setIsSubmitted(true);
    setPhase('submitted');

    // Optional AI narrative over the same numbers (fail-soft: the instant
    // local analysis above is shown immediately and stays on failure).
    setAiLoading(true);
    const ctrl = new AbortController();
    const abortTimer = setTimeout(() => ctrl.abort(), 35000);
    fetch('/api/cbt-analysis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stats: {
          paperTitle: record.paperTitle,
          examType: record.examType,
          score: a.score,
          maxScore: a.maxScore,
          scorePct: a.scorePct,
          accuracy: a.accuracy,
          correct: a.correct,
          wrong: a.wrong,
          unanswered: a.unanswered,
          attempted: a.attempted,
          avgPaceSec: a.avgPaceSec,
          targetPaceSec: a.targetPaceSec,
          usedSec: a.usedSec,
          durationSec: a.durationSec,
          hesitationCount: a.hesitationCount,
          revisitCount: a.revisitCount,
          markedUnanswered: a.markedUnanswered,
          unvisitedCount: a.unvisitedCount,
          subjectStats: a.subjectStats,
          weakChapters: a.weakChapters,
          slowest: a.slowest,
        },
      }),
      signal: ctrl.signal,
    })
      .then((r) => r.json())
      .then((data: { configured?: boolean; answer?: string | null; model?: string }) => {
        if (data?.configured && data.answer) {
          setAiText(data.answer);
          setAiModel(data.model || null);
          setHistory(patchCBTAttempt(recordId, { aiText: data.answer, aiSource: 'ai' }));
        }
      })
      .catch(() => {
        // Instant analysis remains — nothing breaks.
      })
      .finally(() => {
        clearTimeout(abortTimer);
        setAiLoading(false);
      });
  };

  const formatTimer = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const counts = useMemo(() => {
    let answered = 0;
    let marked = 0;
    let notAnswered = 0;
    let notVisited = 0;
    questions.forEach((_, idx) => {
      const st = qState[idx];
      if (!st?.visited) notVisited++;
      else if (st.marked) marked++;
      else if (st.selectedValue) answered++;
      else notAnswered++;
    });
    return { answered, marked, notAnswered, notVisited };
  }, [questions, qState]);

  // ── Flow helpers ──
  const resetSession = (totalSec: number) => {
    setCurrentIdx(0);
    setQState({ 0: { visited: true, marked: false } });
    setTimeLeft(totalSec);
    setIsSubmitted(false);
    submittedRef.current = false;
    setIsPaused(false);
    setHesitationCount(0);
    setShowSubmitConfirm(false);
    setLastAnalysis(null);
    setAiText(null);
    setAiModel(null);
    setAiLoading(false);
    qSecondsRef.current = {};
    qVisitsRef.current = { 0: 1 };
    segmentStartRef.current = Date.now();
    lastSwitchRef.current = Date.now();
  };

  const startTest = () => {
    saveCandidateName(candidateName);
    resetSession(totalDurationSec);
    setPhase('testing');
  };

  const exitToSetup = () => {
    const attemptedCount = questions.filter((_, i) => qState[i]?.selectedValue).length;
    if (
      phase === 'testing' &&
      attemptedCount > 0 &&
      !window.confirm('Exit this test? Your progress in this attempt will be lost and no result will be recorded.')
    ) {
      return;
    }
    setShowSubmitConfirm(false);
    setIsPaused(false);
    setPhase('setup');
  };

  const countForMode = (m: PresetMode) => filterCuratedByMode(m, stream).length;
  const streamBankCount = filterCuratedByMode(streamMode, stream).length;

  const streamPapers = JEEHUB_SHIFT_PAPERS.filter((paper) => paperMatchesStream(paper.exam, stream));
  const paperExams = ['All', ...Array.from(new Set(streamPapers.map((p) => p.exam)))];
  const filteredPapers = streamPapers.filter((p) => {
    if (paperExamFilter !== 'All' && p.exam !== paperExamFilter) return false;
    const q = paperSearch.trim().toLowerCase();
    return !q || p.title.toLowerCase().includes(q);
  });

  const setupQuestionsCount =
    testKind === 'full' ? (sqpQuestions?.length ?? null) : questions.length;
  const canViewGuidelines =
    testKind === 'sprint'
      ? questions.length > 0
      : !!matchedShift && paperCompatible && !loadingSqp && (sqpQuestions?.length || 0) > 0;
  const setupTestTitle =
    testKind === 'full'
      ? (paperCompatible ? matchedShift?.title : undefined) || 'Select a full official paper'
      : matchedPaper?.title || `CrazyLearners ${activeMode} Practice Sprint`;

  if (loadingSqp && phase !== 'setup') {
    return <CBTSimulatorSkeleton title={`Loading ${activeShift?.title || 'exam paper'}…`} />;
  }

  // ── Stage 1: candidate details + test selection ──
  if (phase === 'setup') {
    const bestScorePct = history.length ? Math.max(...history.map((h) => h.scorePct)) : null;
    const avgAccuracy = history.length
      ? Math.round(history.reduce((s, h) => s + h.accuracy, 0) / history.length)
      : null;
    return (
      <>
        <SiteHeader showBulletin={false} />
        <div className="min-h-dvh py-8" style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}>
        <div className="page-container space-y-6">
          <div className="pb-5 border-b" style={{ borderColor: 'var(--border-1)' }}>
            <h1 className="font-display text-3xl sm:text-4xl" style={{ color: 'var(--text-1)' }}>
              NTA CBT Mock Test Simulator
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
              Choose a test, read the guidelines like the real NTA window, then attempt it in the
              CBT interface. On submit you get a deep analysis — and every attempt is saved in
              your local test history below.
            </p>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-5">
            {/* Selection */}
            <section className="surface-card space-y-5 p-5 sm:p-6 lg:col-span-3">
              <h2 className="flex items-center gap-2 text-base font-bold" style={{ color: 'var(--text-1)' }}>
                <MonitorCheck className="h-5 w-5" style={{ color: 'var(--brand)' }} /> Choose your test
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Test type">
                <button
                  type="button"
                  role="radio"
                  aria-checked={testKind === 'full'}
                  onClick={() => setTestKind('full')}
                  className="cursor-pointer rounded-2xl border p-4 text-left transition"
                  style={{
                    borderColor: testKind === 'full' ? 'var(--brand)' : 'var(--border-1)',
                    backgroundColor: testKind === 'full' ? 'var(--brand-soft)' : 'var(--surface-inset)',
                  }}
                >
                  <span className="block text-sm font-bold" style={{ color: 'var(--text-1)' }}>Full Official Paper</span>
                  <span className="mt-1 block text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
                    {streamPapers.length} official shift sets of your exam with real duration and marking.
                  </span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={testKind === 'sprint'}
                  onClick={() => {
                    setTestKind('sprint');
                    if (sqpSlug) handleModeSwitch(activeMode);
                  }}
                  className="cursor-pointer rounded-2xl border p-4 text-left transition"
                  style={{
                    borderColor: testKind === 'sprint' ? 'var(--brand)' : 'var(--border-1)',
                    backgroundColor: testKind === 'sprint' ? 'var(--brand-soft)' : 'var(--surface-inset)',
                  }}
                >
                  <span className="block text-sm font-bold" style={{ color: 'var(--text-1)' }}>Quick Sprint by Subject</span>
                  <span className="mt-1 block text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
                    {stream === 'JEE' ? 'JEE' : stream === 'NEET' ? 'NEET' : 'Curated'} practice bank ({streamBankCount} questions) filtered by subject.
                  </span>
                </button>
              </div>

              {testKind === 'full' ? (
                <div className="space-y-3">
                  <div className="hide-scrollbar flex items-center gap-1.5 overflow-x-auto">
                    {paperExams.map((ex) => {
                      const active = paperExamFilter === ex;
                      return (
                        <button
                          key={ex}
                          type="button"
                          onClick={() => setPaperExamFilter(ex)}
                          className="shrink-0 cursor-pointer rounded-md border px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--brand)' : 'var(--surface-card)',
                            color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
                            borderColor: active ? 'var(--brand)' : 'var(--border-1)',
                          }}
                        >
                          {ex}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="search"
                    value={paperSearch}
                    onChange={(e) => setPaperSearch(e.target.value)}
                    placeholder="Search papers — e.g. 2024, February, Advanced…"
                    className="input-base text-sm"
                    aria-label="Search official papers"
                  />
                  <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                    {filteredPapers.length === 0 && (
                      <p className="py-6 text-center text-sm" style={{ color: 'var(--text-3)' }}>
                        No papers match this filter.
                      </p>
                    )}
                    {filteredPapers.map((p) => {
                      const active = p.slug === sqpSlug;
                      return (
                        <button
                          key={p.slug}
                          type="button"
                          onClick={() => {
                            setTestKind('full');
                            setDeclared(false);
                            router.push(`/cbt?sqp=${p.slug}`);
                          }}
                          className="w-full cursor-pointer rounded-xl border px-4 py-3 text-left transition"
                          style={{
                            borderColor: active ? 'var(--brand)' : 'var(--border-1)',
                            backgroundColor: active ? 'var(--brand-soft)' : 'var(--surface-inset)',
                          }}
                        >
                          <span className="flex items-start justify-between gap-2">
                            <span className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>{p.title}</span>
                            {active && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--sage)' }} />}
                          </span>
                          <span className="mt-0.5 block text-[11px]" style={{ color: 'var(--text-3)' }}>
                            {p.exam} · {p.shiftLabel} · {p.durationMin} min
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-4)' }}>
                    Hosted sets contain only questions with official answer keys (MCQ + numerical);
                    unscorable types are excluded and labelled on the paper.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs font-bold tracking-wide uppercase" style={{ color: 'var(--text-3)' }}>
                    Sprint subject
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {streamSprintModes.map((m) => {
                      const active = activeMode === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            setTestKind('sprint');
                            handleModeSwitch(m);
                          }}
                          className="cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--brand)' : 'var(--surface-card)',
                            color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
                            borderColor: active ? 'var(--brand)' : 'var(--border-1)',
                          }}
                        >
                          {PRESET_LABELS[m]} · {countForMode(m)} Qs
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-4)' }}>
                    Sprint questions come from the curated practice bank. For year-wise official
                    shift papers, switch to “Full Official Paper” above.
                  </p>
                </div>
              )}
            </section>

            {/* Candidate + test details */}
            <aside className="surface-card space-y-4 p-5 sm:p-6 lg:col-span-2 lg:sticky lg:top-6">
              <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>Candidate &amp; test details</h2>
              <div>
                <label htmlFor="cbt-candidate" className="mb-1.5 block text-xs font-bold" style={{ color: 'var(--text-2)' }}>
                  Your name <span className="font-normal" style={{ color: 'var(--text-4)' }}>(shown on your report card)</span>
                </label>
                <input
                  id="cbt-candidate"
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="input-base text-sm"
                  autoComplete="name"
                />
              </div>
              <dl className="space-y-2.5 text-sm">
                <div className="flex items-baseline justify-between gap-3 border-b pb-2" style={{ borderColor: 'var(--border-1)' }}>
                  <dt style={{ color: 'var(--text-3)' }}>Test</dt>
                  <dd className="max-w-[62%] text-right font-semibold" style={{ color: 'var(--text-1)' }}>{setupTestTitle}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b pb-2" style={{ borderColor: 'var(--border-1)' }}>
                  <dt style={{ color: 'var(--text-3)' }}>Format</dt>
                  <dd>
                    <span className="badge badge-neutral">{testKind === 'full' ? 'Full Official Paper' : 'Quick Sprint'}</span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-b pb-2" style={{ borderColor: 'var(--border-1)' }}>
                  <dt style={{ color: 'var(--text-3)' }}>Duration</dt>
                  <dd className="font-semibold" style={{ color: 'var(--text-1)' }}>
                    {testKind === 'full' ? (
                      matchedShift && paperCompatible ? `${matchedShift.durationMin} minutes` : 'Select a paper'
                    ) : (
                      <select
                        aria-label="Sprint duration"
                        value={sprintDurationMin}
                        onChange={(e) => {
                          const mins = Number(e.target.value);
                          setSprintDurationMin(mins);
                          setTimeLeft(mins * 60);
                        }}
                        className="input-base w-auto py-1 text-sm font-semibold"
                      >
                        {[15, 20, 30, 45, 60].map((mins) => (
                          <option key={mins} value={mins}>{mins} minutes</option>
                        ))}
                      </select>
                    )}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b pb-2" style={{ borderColor: 'var(--border-1)' }}>
                  <dt style={{ color: 'var(--text-3)' }}>Questions</dt>
                  <dd className="font-mono-tabular font-semibold" style={{ color: 'var(--text-1)' }}>
                    {loadingSqp ? 'Loading…' : setupQuestionsCount ?? '—'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt style={{ color: 'var(--text-3)' }}>Marking</dt>
                  <dd className="font-mono-tabular text-xs font-semibold" style={{ color: 'var(--text-1)' }}>
                    +4 correct · −1 wrong · 0 skipped
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                disabled={!canViewGuidelines}
                onClick={() => {
                  saveCandidateName(candidateName);
                  setDeclared(false);
                  setPhase('instructions');
                }}
                className="btn btn-primary w-full py-3 text-sm disabled:opacity-50"
              >
                <FileText className="h-4 w-4" /> View Guidelines &amp; Continue
              </button>
              {!canViewGuidelines && (
                <p className="text-center text-[11px]" style={{ color: 'var(--text-4)' }}>
                  {testKind === 'full' ? 'Pick a paper on the left to continue.' : 'Preparing questions…'}
                </p>
              )}
              <ol className="space-y-1.5 text-[11px] leading-relaxed" style={{ color: 'var(--text-3)' }}>
                <li><strong style={{ color: 'var(--text-1)' }}>1.</strong> Choose the test &amp; enter your name</li>
                <li><strong style={{ color: 'var(--text-1)' }}>2.</strong> Read the NTA-style guidelines and declare</li>
                <li><strong style={{ color: 'var(--text-1)' }}>3.</strong> Attempt in the CBT window (palette + timer)</li>
                <li><strong style={{ color: 'var(--text-1)' }}>4.</strong> Submit for deep analysis — saved to history</li>
              </ol>
              <p className="flex items-start gap-1.5 text-[11px] leading-relaxed" style={{ color: 'var(--text-4)' }}>
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--sage)' }} />
                No account needed — your test history is stored only in this browser (localStorage).
              </p>
            </aside>
          </div>

          {/* Local test history */}
          <section className="surface-card space-y-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-bold" style={{ color: 'var(--text-1)' }}>
                <History className="h-5 w-5" style={{ color: 'var(--brand)' }} /> Past Tests
                <span className="badge badge-neutral">{history.length}</span>
              </h2>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Delete your entire local test history? This cannot be undone.')) {
                      setHistory(clearCBTPrepHistory());
                      setHistoryOpenId(null);
                    }
                  }}
                  className="btn btn-ghost inline-flex items-center gap-1.5 px-2 py-1 text-xs"
                  style={{ color: 'var(--danger)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Clear all
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="py-4 text-center text-sm" style={{ color: 'var(--text-3)' }}>
                No tests yet. Complete a mock and it will appear here with its score, subject
                breakdown and per-question outcomes — saved only on this device.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-3">
                  <div className="surface-inset p-3 text-center">
                    <p className="font-mono-tabular text-lg font-bold" style={{ color: 'var(--text-1)' }}>{history.length}</p>
                    <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>tests taken</p>
                  </div>
                  <div className="surface-inset p-3 text-center">
                    <p className="font-mono-tabular text-lg font-bold" style={{ color: 'var(--sage)' }}>{bestScorePct}%</p>
                    <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>best score</p>
                  </div>
                  <div className="surface-inset p-3 text-center">
                    <p className="font-mono-tabular text-lg font-bold" style={{ color: 'var(--text-1)' }}>{avgAccuracy}%</p>
                    <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>avg accuracy</p>
                  </div>
                </div>

                <div className="space-y-2">
                  {history.map((h) => {
                    const open = historyOpenId === h.id;
                    return (
                      <div key={h.id} className="rounded-xl border" style={{ borderColor: 'var(--border-1)' }}>
                        <button
                          type="button"
                          onClick={() => setHistoryOpenId(open ? null : h.id)}
                          aria-expanded={open}
                          className="flex w-full cursor-pointer flex-wrap items-center gap-3 px-4 py-3 text-left"
                        >
                          <span className="font-mono-tabular shrink-0 text-xs" style={{ color: 'var(--text-3)' }}>
                            {new Date(h.dateISO).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </span>
                          <span className="min-w-[160px] flex-1">
                            <span className="block truncate text-sm font-semibold" style={{ color: 'var(--text-1)' }}>{h.paperTitle}</span>
                            <span className="block text-[11px]" style={{ color: 'var(--text-3)' }}>
                              {h.kindLabel}{h.candidateName ? ` · ${h.candidateName}` : ''} · {formatDuration(h.usedSec)} used · {h.band}
                            </span>
                          </span>
                          <span className={`badge ${h.scorePct >= 60 ? 'badge-sage' : h.scorePct >= 40 ? 'badge-neutral' : 'badge-danger'}`}>
                            {h.score}/{h.maxScore}
                          </span>
                          <span className="font-mono-tabular text-xs" style={{ color: 'var(--text-2)' }}>{h.accuracy}% acc</span>
                          <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} style={{ color: 'var(--text-4)' }} />
                        </button>
                        {open && (
                          <div className="space-y-3 border-t px-4 py-3" style={{ borderColor: 'var(--border-1)' }}>
                            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-2)' }}>
                              {h.correct} correct · {h.wrong} wrong · {h.unanswered} skipped · pace {h.avgPaceSec}s/Q
                              {h.hesitationCount > 0 ? ` · ${h.hesitationCount} option switches` : ''}
                              {h.markedUnanswered > 0 ? ` · ${h.markedUnanswered} marked but unanswered` : ''}
                              {h.unvisitedCount > 0 ? ` · ${h.unvisitedCount} unvisited` : ''}
                            </p>
                            <div className="space-y-1.5">
                              {h.subjectStats.map((s) => (
                                <div key={s.subject} className="grid items-center gap-2 sm:grid-cols-[130px_1fr_auto]">
                                  <span className="text-xs font-semibold" style={{ color: 'var(--text-1)' }}>{s.subject}</span>
                                  <div>
                                    <div className="h-2 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--surface-inset)' }}>
                                      <div
                                        className="h-full rounded-full"
                                        style={{
                                          width: `${s.accuracy}%`,
                                          backgroundColor: s.accuracy >= 60 ? 'var(--sage)' : s.accuracy >= 40 ? 'var(--brand)' : 'var(--danger)',
                                        }}
                                      />
                                    </div>
                                    <span className="text-[11px]" style={{ color: 'var(--text-3)' }}>
                                      {s.correct}/{s.attempted} correct ({s.accuracy}%)
                                    </span>
                                  </div>
                                  <span className="font-mono-tabular text-xs font-bold" style={{ color: 'var(--text-1)' }}>
                                    {s.score >= 0 ? '+' : ''}{s.score}
                                  </span>
                                </div>
                              ))}
                            </div>
                            {h.aiText ? (
                              <div className="surface-inset rounded-lg p-3 text-xs leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-2)' }}>
                                {h.aiText}
                              </div>
                            ) : (
                              <p className="text-[11px]" style={{ color: 'var(--text-4)' }}>
                                Instant deep analysis was generated for this attempt.
                              </p>
                            )}
                            <div>
                              <p className="mb-1.5 text-[11px] font-bold tracking-wide uppercase" style={{ color: 'var(--text-3)' }}>
                                Per-question outcomes
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {h.outcomes.map((o) => (
                                  <span
                                    key={o.n}
                                    title={`Q${o.n} ${o.status} · ${o.timeSec}s · your answer: ${o.yourAnswer} · correct: ${o.correctAnswer}`}
                                    className="font-mono-tabular rounded-md border px-1.5 py-0.5 text-[10px] font-bold"
                                    style={
                                      o.status === 'correct'
                                        ? { borderColor: 'var(--sage)', backgroundColor: 'var(--sage-soft)', color: 'var(--sage)' }
                                        : o.status === 'wrong'
                                          ? { borderColor: 'var(--danger)', backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }
                                          : { borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-inset)', color: 'var(--text-3)' }
                                    }
                                  >
                                    {o.n}
                                  </span>
                                ))}
                              </div>
                            </div>
                            {h.sqpSlug && (
                              <button
                                type="button"
                                onClick={() => {
                                  setTestKind('full');
                                  router.push(`/cbt?sqp=${h.sqpSlug}`);
                                }}
                                className="btn btn-secondary px-3 py-1.5 text-xs"
                              >
                                <RotateCcw className="h-3.5 w-3.5" /> Retake this paper
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </div>
        </div>
      </>
    );
  }

  // ── Stage 2: NTA-style guidelines ──
  if (phase === 'instructions') {
    const legend = [
      {
        label: 'Answered',
        desc: 'Question answered — click Save & Next to record the response.',
        style: { backgroundColor: 'var(--sage-soft)', borderColor: 'var(--sage)', color: 'var(--sage)' },
      },
      {
        label: 'Marked for Review',
        desc: 'Question flagged for a second look (with or without an answer).',
        style: { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' },
      },
      {
        label: 'Not Answered',
        desc: 'Visited, but no answer has been recorded yet.',
        style: { backgroundColor: 'var(--danger-soft)', borderColor: 'var(--danger)', color: 'var(--danger)' },
      },
      {
        label: 'Not Visited',
        desc: 'Question not opened yet in this attempt.',
        style: { backgroundColor: 'var(--surface-inset)', borderColor: 'var(--border-1)', color: 'var(--text-3)' },
      },
    ];
    return (
      <>
        <SiteHeader showBulletin={false} />
        <div className="min-h-dvh py-8" style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}>
        <div className="page-container max-w-3xl space-y-5">
          <div>
            <h1 className="flex items-center gap-2.5 font-display text-2xl sm:text-3xl" style={{ color: 'var(--text-1)' }}>
              <FileText className="h-7 w-7 shrink-0" style={{ color: 'var(--brand)' }} />
              Instructions — please read carefully
            </h1>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--text-3)' }}>
              This window works like the real NTA CBT hall. Read everything before starting —
              the clock starts the moment you click “Start Test”.
            </p>
          </div>

          <section className="surface-card grid grid-cols-2 gap-3 p-5 text-center sm:grid-cols-4">
            <div>
              <p className="truncate text-sm font-bold" style={{ color: 'var(--text-1)' }}>{candidateName.trim() || 'Guest candidate'}</p>
              <p className="mt-0.5 text-[11px] tracking-wide uppercase" style={{ color: 'var(--text-3)' }}>Candidate</p>
            </div>
            <div>
              <p className="font-mono-tabular text-sm font-bold" style={{ color: 'var(--text-1)' }}>{setupQuestionsCount ?? '—'}</p>
              <p className="mt-0.5 text-[11px] tracking-wide uppercase" style={{ color: 'var(--text-3)' }}>Questions</p>
            </div>
            <div>
              <p className="font-mono-tabular text-sm font-bold" style={{ color: 'var(--text-1)' }}>{formatDuration(totalDurationSec)}</p>
              <p className="mt-0.5 text-[11px] tracking-wide uppercase" style={{ color: 'var(--text-3)' }}>Duration</p>
            </div>
            <div>
              <p className="font-mono-tabular text-sm font-bold" style={{ color: 'var(--text-1)' }}>+4 / −1 / 0</p>
              <p className="mt-0.5 text-[11px] tracking-wide uppercase" style={{ color: 'var(--text-3)' }}>Correct / Wrong / Skip</p>
            </div>
            <p className="col-span-2 text-xs sm:col-span-4" style={{ color: 'var(--text-2)' }}>{setupTestTitle}</p>
          </section>

          <section className="surface-card space-y-3 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--text-1)' }}>
              <ListChecks className="h-4 w-4" style={{ color: 'var(--brand)' }} /> Question palette legend
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {legend.map((item) => (
                <div key={item.label} className="flex items-start gap-3">
                  <span
                    className="font-mono-tabular flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-xs font-bold"
                    style={item.style}
                  >
                    1
                  </span>
                  <span>
                    <span className="block text-sm font-semibold" style={{ color: 'var(--text-1)' }}>{item.label}</span>
                    <span className="block text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>{item.desc}</span>
                  </span>
                </div>
              ))}
            </div>
            <p className="flex items-start gap-3 text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
              <span
                className="font-mono-tabular flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-xs font-bold"
                style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--brand)', color: 'var(--text-1)', boxShadow: '0 0 0 2px var(--brand-soft)' }}
              >
                1
              </span>
              The thick outline shows the question currently on screen. Click any palette number to jump to that question.
            </p>
          </section>

          <section className="surface-card p-5 sm:p-6">
            <h2 className="mb-3 text-sm font-bold" style={{ color: 'var(--text-1)' }}>General instructions</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
              <li>Total duration is <strong>{formatDuration(totalDurationSec)}</strong> for {setupQuestionsCount ?? 'all'} questions. The on-screen countdown is the official timer — the test auto-submits at zero.</li>
              <li>One question is shown at a time. Select an option, then click <strong>Save &amp; Next</strong> to record it and move forward. Answers are only counted once saved.</li>
              <li>Click <strong>Mark &amp; Next</strong> to flag a question for review, <strong>Clear</strong> to erase the current selection, and use the palette to revisit any question.</li>
              <li>Marking: <strong>+4</strong> for a correct answer, <strong>−1</strong> for a wrong answer, <strong>0</strong> for a skipped question. There is no penalty beyond −1, so avoid blind guessing.</li>
              <li>Clicking <strong>Submit Test</strong> opens a confirmation summary. Once submitted, answers cannot be changed and the deep analysis report is generated.</li>
              <li>Do not refresh or close this tab mid-test — an unsubmitted attempt is lost and will not appear in your history.</li>
              <li>There is no on-screen calculator. Keep a rough sheet handy, exactly as you would in the real examination hall.</li>
            </ol>
          </section>

          <label className="surface-inset flex cursor-pointer items-start gap-2.5 p-4">
            <input
              type="checkbox"
              checked={declared}
              onChange={(e) => setDeclared(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer"
              style={{ accentColor: 'var(--brand)' }}
            />
            <span className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
              I have read and understood all the instructions. I will attempt this test honestly
              within the stated duration, and I understand that submitting generates my score
              report and saves it to my local test history.
            </span>
          </label>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="btn btn-secondary flex-1 py-3 text-sm"
            >
              <ArrowLeft className="h-4 w-4" /> Back to test selection
            </button>
            <button
              type="button"
              disabled={!declared || !canViewGuidelines}
              onClick={startTest}
              className="btn btn-primary flex-1 py-3 text-sm disabled:opacity-50"
            >
              <Play className="h-4 w-4" /> Start Test
            </button>
          </div>
        </div>
        </div>
      </>
    );
  }

  if (phase === 'submitted' && lastAnalysis) {
    const a = lastAnalysis;
    const correct = a.correct;
    const wrong = a.wrong;
    const unanswered = a.unanswered;
    const score = a.score;
    const maxScore = a.maxScore;
    const attempted = a.attempted;
    const accuracy = a.accuracy;
    const totalSec = a.durationSec;
    const elapsed = a.usedSec;
    const avgPace = a.avgPaceSec;

    return (
      <>
        <SiteHeader showBulletin={false} />
        <div className="min-h-dvh py-8" style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}>
        <div className="page-container space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl" style={{ color: 'var(--text-1)' }}>
                CBT Performance &amp; Decision-Fatigue Report
              </h1>
              <p className="text-sm mt-1" style={{ color: 'var(--text-3)' }}>
                {candidateName.trim() ? `${candidateName.trim()} · ` : ''}
                {activeShift?.title || matchedPaper?.title || `CrazyLearners ${activeMode} Mock Sprint`} · Saved to Study Desk &amp; local test history
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  resetSession(totalSec);
                  setDeclared(false);
                  setPhase('instructions');
                }}
                className="btn btn-secondary text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retake Test
              </button>
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="btn btn-secondary text-xs"
              >
                New Test
              </button>
              <Link href="/dashboard" className="btn btn-primary text-xs">
                View Study Desk
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="surface-card p-5 space-y-1">
              <span className="text-xs font-semibold" style={{ color: 'var(--text-3)' }}>NTA Net Score (+4 / -1)</span>
              <p className="font-mono-tabular text-3xl font-bold" style={{ color: 'var(--brand)' }}>
                {score} <span className="text-sm font-medium" style={{ color: 'var(--text-3)' }}>/ {maxScore}</span>
              </p>
              <p className="text-xs font-mono-tabular font-semibold" style={{ color: wrong > 0 ? 'var(--danger)' : 'var(--text-3)' }}>
                {wrong > 0 ? `−${wrong} marks lost to negative marking` : 'No negative marking lost'}
              </p>
            </div>
            <div className="surface-card p-5 space-y-1">
              <span className="text-xs font-semibold" style={{ color: 'var(--text-3)' }}>Accuracy Rate</span>
              <p className="font-mono-tabular text-3xl font-bold" style={{ color: 'var(--sage)' }}>{accuracy}%</p>
              <p className="text-xs font-mono-tabular" style={{ color: 'var(--text-3)' }}>
                {correct} correct · {wrong} wrong · {unanswered} skipped
              </p>
            </div>
            <div className="surface-card p-5 space-y-1">
              <span className="text-xs font-semibold" style={{ color: 'var(--text-3)' }}>Average Pace</span>
              <p className="font-mono-tabular text-3xl font-bold" style={{ color: 'var(--text-1)' }}>{avgPace}s</p>
              <p className="text-xs" style={{ color: 'var(--text-3)' }}>per attempted question</p>
            </div>
            <div className="surface-card p-5 space-y-1">
              <span className="text-xs font-semibold" style={{ color: 'var(--text-3)' }}>Decision-Fatigue Index</span>
              <p className="font-mono-tabular text-3xl font-bold" style={{ color: hesitationCount > 3 ? 'var(--amber)' : 'var(--accent)' }}>
                {hesitationCount}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                {hesitationCount > 3 ? 'High option-switching detected' : 'Steady response confidence'}
              </p>
            </div>
          </div>

          {/* ── Deep analysis (AI narrative when configured, instant otherwise) ── */}
          <section className="surface-card space-y-5 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                  style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}
                >
                  <Sparkles className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold" style={{ color: 'var(--text-1)' }}>Deep Analysis</h2>
                  <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                    {aiText
                      ? `AI analysis · ${aiModel || 'NVIDIA NIM'} · grounded in your attempt data`
                      : aiLoading
                        ? 'Generating AI deep analysis from your attempt data…'
                        : 'Instant analysis from your response data — pace, time sinks, subject gaps and next steps.'}
                  </p>
                </div>
              </div>
              <span
                className={`badge ${a.bandTone === 'strong' || a.bandTone === 'good' ? 'badge-sage' : a.bandTone === 'developing' ? 'badge-amber' : 'badge-danger'}`}
              >
                {a.band} · {a.scorePct}%
              </span>
            </div>

            {aiText ? (
              <div className="surface-inset whitespace-pre-line rounded-xl p-4 text-sm leading-relaxed sm:p-5" style={{ color: 'var(--text-2)' }}>
                {aiText}
              </div>
            ) : (
              <div className="space-y-3">
                {a.narrative.map((para, i) => (
                  <p key={i} className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>{para}</p>
                ))}
              </div>
            )}

            {a.findings.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-bold" style={{ color: 'var(--text-1)' }}>Key findings</h3>
                <ul className="space-y-1.5">
                  {a.findings.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--amber)' }} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                <BarChart3 className="h-4 w-4" style={{ color: 'var(--brand)' }} /> Subject-wise performance
              </h3>
              <div className="space-y-3">
                {a.subjectStats.map((s) => (
                  <div key={s.subject} className="grid items-center gap-2 sm:grid-cols-[150px_1fr_auto]">
                    <span className="text-xs font-bold" style={{ color: 'var(--text-1)' }}>{s.subject}</span>
                    <div>
                      <div className="h-2.5 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--surface-inset)' }}>
                        <div
                          className="h-full rounded-full transition-[width] duration-500"
                          style={{
                            width: `${s.accuracy}%`,
                            backgroundColor: s.accuracy >= 60 ? 'var(--sage)' : s.accuracy >= 40 ? 'var(--brand)' : 'var(--danger)',
                          }}
                        />
                      </div>
                      <span className="text-[11px]" style={{ color: 'var(--text-3)' }}>
                        {s.correct} correct · {s.wrong} wrong · {s.skipped} skipped · {s.accuracy}% accuracy
                        {s.attempted > 0 ? ` · ${s.avgTimeSec}s/attempted Q` : ''}
                      </span>
                    </div>
                    <span className="font-mono-tabular text-xs font-bold" style={{ color: 'var(--text-1)' }}>
                      {s.score >= 0 ? '+' : ''}{s.score}
                    </span>
                  </div>
                ))}
              </div>
              {a.subjectStats.length === 1 && a.subjectStats[0].subject === 'Full Paper' && (
                <p className="mt-2 text-[11px]" style={{ color: 'var(--text-4)' }}>
                  This official paper’s questions aren’t tagged by subject in the source file, so the
                  analysis focuses on accuracy, pace, time sinks and review behaviour above.
                </p>
              )}
            </div>

            <div>
              <h3 className="mb-2 text-sm font-bold" style={{ color: 'var(--text-1)' }}>Do next</h3>
              <ol className="space-y-2">
                {a.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                    <span
                      className="font-mono-tabular flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                      style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-contrast)' }}
                    >
                      {i + 1}
                    </span>
                    <span>{r}</span>
                  </li>
                ))}
              </ol>
            </div>

            <p className="flex items-center gap-1.5 border-t pt-3 text-[11px]" style={{ borderColor: 'var(--border-1)', color: 'var(--text-4)' }}>
              <History className="h-3.5 w-3.5" />
              This attempt (with per-question times and outcomes) is saved in your Past Tests history on the test-selection screen.
            </p>
          </section>

          <div className="space-y-4">
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-1)' }}>
              Answer Key &amp; Review ({questions.length} Questions)
            </h2>
            <div className="space-y-3">
              {questions.map((q, idx) => {
                const selected = qState[idx]?.selectedValue;
                const isSkipped = !selected || !selected.trim();
                const isRight = !isSkipped && checkCorrect(q, selected);
                return (
                  <div key={q.id} className="surface-card p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-tabular text-xs font-bold" style={{ color: 'var(--text-3)' }}>
                          Q{idx + 1}
                        </span>
                        <span className="badge badge-neutral">{q.subject} · {q.chapter}</span>
                        <span className="badge badge-cobalt">{q.examLabel}</span>
                      </div>
                      <span className={`badge ${isSkipped ? 'badge-neutral' : isRight ? 'badge-sage' : 'badge-danger'}`}>
                        {isSkipped ? 'Skipped (0)' : isRight ? 'Correct (+4)' : 'Incorrect (-1)'}
                      </span>
                    </div>

                    <div className="text-sm font-semibold leading-relaxed" style={{ color: 'var(--text-1)' }}>
                      <MathText text={q.text} />
                    </div>

                    {q.imgUrl && (
                      <img src={q.imgUrl} alt={`Question ${idx + 1} diagram`} className="max-h-56 rounded-lg border bg-white p-2" />
                    )}

                    {q.isNumerical ? (
                      <div className="surface-inset p-3 text-xs font-mono-tabular">
                        <span>Your Answer: <strong>{selected || '—'}</strong> · Official Answer: <strong style={{ color: 'var(--sage)' }}>{q.correctAnswer}</strong></span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {q.options.map((opt) => {
                          const isAnswer = opt.key === q.correctAnswer || opt.text === q.correctAnswer;
                          const wasChosen = opt.key === selected || opt.text === selected;
                          return (
                            <div
                              key={opt.key}
                              className="px-3 py-2 rounded-lg border flex items-center justify-between gap-2"
                              style={{
                                borderColor: isAnswer ? 'var(--sage)' : wasChosen ? 'var(--danger)' : 'var(--border-1)',
                                backgroundColor: isAnswer ? 'var(--sage-soft)' : wasChosen ? 'var(--danger-soft)' : 'var(--surface-inset)',
                                color: 'var(--text-1)',
                              }}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-mono-tabular font-bold">{opt.key}.</span>
                                {opt.text && <MathText text={opt.text} />}
                                {opt.imgUrl && <img src={opt.imgUrl} alt={`Option ${opt.key}`} className="max-h-14 bg-white rounded p-1" />}
                              </div>
                              {isAnswer && <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--sage)' }} />}
                              {!isAnswer && wasChosen && <XCircle className="w-4 h-4 shrink-0" style={{ color: 'var(--danger)' }} />}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {q.solutionText && (
                      <div className="surface-inset p-3.5 text-xs leading-relaxed" style={{ color: 'var(--text-2)' }}>
                        <strong style={{ color: 'var(--text-1)' }}>Solution: </strong>
                        {q.solutionText}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        </div>
      </>
    );
  }

  const currentSelection = qState[currentIdx]?.selectedValue || '';

  return (
    <div className="min-h-dvh flex flex-col" style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}>
      {/* Top Exam Bar */}
      <header
        className="h-14 border-b px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-40"
        style={{ backgroundColor: 'var(--surface-card)', borderColor: 'var(--border-1)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={exitToSetup}
            className="btn btn-ghost shrink-0 rounded-lg p-2"
            aria-label="Exit test to selection screen"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <p className="text-sm font-bold truncate" style={{ color: 'var(--text-1)' }}>
              {activeShift?.title || matchedPaper?.title || 'NTA-Style CBT Practice Simulator'}
            </p>
            <p className="text-[11px] truncate hidden sm:block" style={{ color: 'var(--text-3)' }}>
              Marking: +4 Correct · -1 Incorrect · 0 Unattempted
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            className="px-3 py-1.5 rounded-lg border flex items-center gap-2 font-mono-tabular text-sm font-bold"
            style={{
              backgroundColor: timeLeft < 300 ? 'var(--danger-soft)' : 'var(--surface-inset)',
              borderColor: timeLeft < 300 ? 'var(--danger)' : 'var(--border-2)',
              color: timeLeft < 300 ? 'var(--danger)' : 'var(--text-1)',
            }}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTimer(timeLeft)}</span>
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="hidden sm:inline-flex btn btn-secondary text-xs py-1.5 px-3"
          >
            {isPaused ? 'Resume' : 'Pause'}
          </button>

          <button
            type="button"
            onClick={() => setPaletteOpen((o) => !o)}
            className="lg:hidden btn btn-secondary text-xs py-1.5 px-2.5"
            aria-label="Toggle question palette"
          >
            <ListChecks className="w-4 h-4" />
          </button>

          <ThemeToggle />

          <button type="button" onClick={() => setShowSubmitConfirm(true)} className="btn btn-primary text-xs py-1.5 px-3.5">
            Submit Test
          </button>
        </div>
      </header>

      {/* Test info bar — selection happens on the setup screen, not mid-test */}
      <div
        className="border-b px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3"
        style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--border-1)' }}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="badge badge-neutral">
            {testKind === 'full' ? 'Full Official Paper' : `Quick Sprint · ${activeMode}`}
          </span>
          {candidateName.trim() && <span className="badge badge-cobalt">{candidateName.trim()}</span>}
          <span className="hidden sm:inline" style={{ color: 'var(--text-3)' }}>
            {questions.length} questions · {formatTimer(totalDurationSec)} total · +4 / −1 / 0
          </span>
        </div>
        <button type="button" onClick={exitToSetup} className="btn btn-ghost px-2 py-1 text-xs">
          Change test
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 page-container w-full py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 surface-card p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b" style={{ borderColor: 'var(--border-1)' }}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tabular text-sm font-bold" style={{ color: 'var(--brand)' }}>
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span className="badge badge-neutral">{activeQuestion.subject}</span>
              <span className="badge badge-cobalt">{activeQuestion.chapter}</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono-tabular" style={{ color: 'var(--text-3)' }}>
              <span>{activeQuestion.examLabel}</span>
            </div>
          </div>

          <div className="text-base sm:text-lg font-semibold leading-relaxed" style={{ color: 'var(--text-1)' }}>
            <MathText text={activeQuestion.text} />
          </div>

          {activeQuestion.imgUrl && (
            <div className="rounded-xl border p-3 bg-white inline-block max-w-full">
              <img
                src={activeQuestion.imgUrl}
                alt={`Question ${currentIdx + 1} visual diagram`}
                className="max-h-72 object-contain"
              />
            </div>
          )}

          {activeQuestion.isNumerical ? (
            <div className="space-y-2 max-w-xs">
              <label className="text-xs font-bold block" style={{ color: 'var(--text-2)' }}>
                Enter Numerical Answer
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={currentSelection}
                onChange={(e) => selectValue(e.target.value)}
                placeholder="Type integer / decimal value…"
                className="input-base font-mono-tabular text-base"
              />
            </div>
          ) : (
            <div className="space-y-3" role="radiogroup" aria-label="Answer options">
              {activeQuestion.options.map((opt) => {
                const compareToken = sqpSlug ? opt.key : opt.text || opt.key;
                const selected = currentSelection === compareToken;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => selectValue(compareToken)}
                    className="w-full text-left p-4 rounded-xl border flex items-center gap-3.5 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: selected ? 'var(--brand-soft)' : 'var(--surface-inset)',
                      borderColor: selected ? 'var(--brand)' : 'var(--border-1)',
                      color: 'var(--text-1)',
                    }}
                  >
                    <span
                      className="w-7 h-7 rounded-md font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0 border"
                      style={{
                        backgroundColor: selected ? 'var(--brand)' : 'var(--surface-card)',
                        borderColor: selected ? 'var(--brand)' : 'var(--border-2)',
                        color: selected ? 'var(--brand-contrast)' : 'var(--text-2)',
                      }}
                    >
                      {opt.key}
                    </span>
                    <div className="flex-1 min-w-0">
                      {opt.text && (
                        <span className="text-sm sm:text-base font-medium">
                          <MathText text={opt.text} />
                        </span>
                      )}
                      {opt.imgUrl && (
                        <img
                          src={opt.imgUrl}
                          alt={`Option ${opt.key}`}
                          className="max-h-24 rounded bg-white p-1 mt-1"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Action Controls */}
          <div className="pt-4 border-t flex flex-wrap items-center justify-between gap-3" style={{ borderColor: 'var(--border-1)' }}>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => goToQuestion(currentIdx - 1)}
                disabled={currentIdx === 0}
                className="btn btn-secondary text-xs py-2 px-3"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button type="button" onClick={clearResponse} className="btn btn-ghost text-xs py-2 px-3">
                Clear
              </button>
              <button type="button" onClick={markForReviewAndNext} className="btn btn-secondary text-xs py-2 px-3">
                <Bookmark className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                Mark &amp; Next
              </button>
            </div>

            <button type="button" onClick={saveAndNext} className="btn btn-primary text-xs py-2.5 px-5">
              Save &amp; Next
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* Right NTA Palette */}
        <aside className={`lg:col-span-4 space-y-4 ${paletteOpen ? 'block' : 'hidden lg:block'}`}>
          <div className="surface-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
                <MonitorCheck className="w-4 h-4" style={{ color: 'var(--brand)' }} />
                Question Palette
              </h2>
              <span className="text-xs font-mono-tabular" style={{ color: 'var(--text-3)' }}>
                {questions.length} Qs
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="surface-inset px-2.5 py-2 flex items-center justify-between">
                <span style={{ color: 'var(--sage)' }} className="font-semibold">Answered</span>
                <span className="font-mono-tabular font-bold">{counts.answered}</span>
              </div>
              <div className="surface-inset px-2.5 py-2 flex items-center justify-between">
                <span style={{ color: 'var(--danger)' }} className="font-semibold">Not Answered</span>
                <span className="font-mono-tabular font-bold">{counts.notAnswered}</span>
              </div>
              <div className="surface-inset px-2.5 py-2 flex items-center justify-between">
                <span style={{ color: 'var(--accent)' }} className="font-semibold">Marked</span>
                <span className="font-mono-tabular font-bold">{counts.marked}</span>
              </div>
              <div className="surface-inset px-2.5 py-2 flex items-center justify-between">
                <span style={{ color: 'var(--text-3)' }} className="font-semibold">Unvisited</span>
                <span className="font-mono-tabular font-bold">{counts.notVisited}</span>
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2 pt-2 max-h-80 overflow-y-auto pr-1">
              {questions.map((_, idx) => {
                const st = qState[idx];
                const isCurrent = idx === currentIdx;
                let bg = 'var(--surface-inset)';
                let fg = 'var(--text-2)';
                let border = 'var(--border-1)';

                if (st?.marked) {
                  bg = 'var(--accent-soft)';
                  fg = 'var(--accent)';
                  border = 'var(--accent)';
                } else if (st?.selectedValue) {
                  bg = 'var(--sage-soft)';
                  fg = 'var(--sage)';
                  border = 'var(--sage)';
                } else if (st?.visited) {
                  bg = 'var(--danger-soft)';
                  fg = 'var(--danger)';
                  border = 'var(--danger)';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => goToQuestion(idx)}
                    className="h-9 rounded-lg font-mono-tabular text-xs font-bold border transition-transform cursor-pointer"
                    style={{
                      backgroundColor: bg,
                      color: fg,
                      borderColor: isCurrent ? 'var(--brand)' : border,
                      boxShadow: isCurrent ? '0 0 0 2px var(--brand-soft)' : 'none',
                    }}
                    aria-label={`Jump to question ${idx + 1}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t space-y-2" style={{ borderColor: 'var(--border-1)' }}>
              <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-3)' }}>
                <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--sage)' }} />
                <span>Instant scoring &amp; decision-fatigue report on submit.</span>
              </div>
              {isPaused && (
                <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--amber)' }}>
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Timer is paused. Click Resume to continue.</span>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* NTA-style submission confirmation */}
      {showSubmitConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'var(--surface-overlay)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Confirm test submission"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSubmitConfirm(false);
          }}
        >
          <div className="surface-card w-full max-w-md space-y-4 p-6">
            <h2 className="flex items-center gap-2 text-base font-bold" style={{ color: 'var(--text-1)' }}>
              <AlertTriangle className="h-5 w-5 shrink-0" style={{ color: 'var(--amber)' }} />
              Submit this test?
            </h2>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="surface-inset p-3">
                <p className="font-mono-tabular text-lg font-bold" style={{ color: 'var(--sage)' }}>{counts.answered}</p>
                <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>Answered</p>
              </div>
              <div className="surface-inset p-3">
                <p className="font-mono-tabular text-lg font-bold" style={{ color: 'var(--danger)' }}>{counts.notAnswered + counts.notVisited}</p>
                <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>Not answered</p>
              </div>
              <div className="surface-inset p-3">
                <p className="font-mono-tabular text-lg font-bold" style={{ color: 'var(--accent)' }}>{counts.marked}</p>
                <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>Marked for review</p>
              </div>
              <div className="surface-inset p-3">
                <p className="font-mono-tabular text-lg font-bold" style={{ color: 'var(--text-1)' }}>{formatTimer(timeLeft)}</p>
                <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>Time remaining</p>
              </div>
            </div>
            {(counts.notAnswered > 0 || counts.notVisited > 0) && (
              <p className="flex items-start gap-1.5 text-xs leading-relaxed" style={{ color: 'var(--amber)' }}>
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  {counts.notVisited > 0 ? `${counts.notVisited} question${counts.notVisited === 1 ? '' : 's'} unvisited. ` : ''}
                  {counts.notAnswered > 0 ? `${counts.notAnswered} visited but unanswered. ` : ''}
                  Unanswered questions score 0 — submitting now is final.
                </span>
              </p>
            )}
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
              On submit, your score, deep analysis and per-question timings are saved to this
              device’s test history.
            </p>
            <div className="flex gap-2.5">
              <button type="button" onClick={() => setShowSubmitConfirm(false)} className="btn btn-secondary flex-1 py-2.5 text-xs">
                Keep writing
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSubmitConfirm(false);
                  submitExam();
                }}
                className="btn btn-primary flex-1 py-2.5 text-xs"
              >
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CBTStreamKeyed() {
  const { profile } = useStudyStore();
  // Remount the CBT window per exam stream so switching JEE ↔ NEET resets
  // test selection, subject presets and any in-progress attempt cleanly.
  return <CBTInner key={profile.stream} />;
}

export default function CBTClient() {
  return (
    <Suspense fallback={<CBTSimulatorSkeleton />}>
      <CBTStreamKeyed />
    </Suspense>
  );
}
