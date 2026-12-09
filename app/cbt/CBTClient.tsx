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
} from 'lucide-react';
import pyqsRaw from '@/db/pyqs.json';
import { PYQ_PAPERS, JEEHUB_SHIFT_PAPERS } from '@/lib/catalog';
import { useStudyStore } from '@/lib/study-store';
import { ThemeToggle } from '../components/ThemeToggle';
import { MathText } from '../components/MathText';
import { CBTSimulatorSkeleton } from '../components/Loaders';

interface NormalizedOption {
  key: string;
  text: string | null;
  imgUrl?: string | null;
}

interface NormalizedQuestion {
  id: string;
  subject: string;
  chapter: string;
  examLabel: string;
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

  const initialMode: PresetMode =
    matchedPaper?.type === 'NEET'
      ? 'NEET'
      : matchedPaper?.type === 'JEE Main' || matchedPaper?.type === 'JEE Adv.'
      ? 'JEE'
      : 'ALL';

  const [mode, setMode] = useState<PresetMode>(initialMode);
  const [sqpQuestions, setSqpQuestions] = useState<NormalizedQuestion[] | null>(null);
  const [loadingSqp, setLoadingSqp] = useState(false);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [qState, setQState] = useState<Record<number, QState>>({ 0: { visited: true, marked: false } });
  const [timeLeft, setTimeLeft] = useState(matchedShift ? matchedShift.durationMin * 60 : 1800);
  const [isPaused, setIsPaused] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [hesitationCount, setHesitationCount] = useState(0);
  const lastSwitchRef = useRef<number>(Date.now());

  const { recordCBTAttempt, togglePaperAttempted, attemptedPapers } = useStudyStore();

  useEffect(() => {
    if (!sqpSlug || !matchedShift) {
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
  }, [sqpSlug, matchedShift]);

  const questions = useMemo(() => {
    if (sqpQuestions && sqpQuestions.length > 0) return sqpQuestions;
    if (mode === 'ALL') return CURATED_QUESTIONS;
    if (mode === 'JEE') return CURATED_QUESTIONS.filter((q) => q.subject !== 'Biology');
    if (mode === 'NEET') return CURATED_QUESTIONS.filter((q) => q.subject !== 'Maths');
    return CURATED_QUESTIONS.filter((q) => q.subject === mode);
  }, [mode, sqpQuestions]);

  const activeQuestion = questions[currentIdx] || questions[0];

  const handleModeSwitch = (nextMode: PresetMode) => {
    if (sqpSlug) {
      router.push('/cbt');
    }
    setSqpQuestions(null);
    setMode(nextMode);
    setCurrentIdx(0);
    setQState({ 0: { visited: true, marked: false } });
    setTimeLeft(1800);
    setIsSubmitted(false);
    setIsPaused(false);
    setHesitationCount(0);
    lastSwitchRef.current = Date.now();
  };

  useEffect(() => {
    if (isPaused || isSubmitted || loadingSqp) return;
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
  }, [isPaused, isSubmitted, loadingSqp]);

  useEffect(() => {
    if (timeLeft === 0 && !isSubmitted && !loadingSqp) {
      submitExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  const goToQuestion = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= questions.length) return;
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
    if (isSubmitted) return;
    setIsSubmitted(true);

    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    questions.forEach((q, idx) => {
      const sel = qState[idx]?.selectedValue;
      if (!sel || !sel.trim()) unanswered++;
      else if (checkCorrect(q, sel)) correct++;
      else wrong++;
    });

    const totalSec = matchedShift ? matchedShift.durationMin * 60 : 1800;
    const score = correct * 4 - wrong;
    const maxScore = questions.length * 4;
    const attempted = correct + wrong;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const elapsed = Math.max(1, totalSec - timeLeft);
    const avgSecondsPerQ = Math.round(elapsed / Math.max(1, attempted || 1));

    recordCBTAttempt({
      paperTitle: matchedShift?.title || matchedPaper?.title || `CrazyLearners ${mode} Practice Sprint`,
      examType: matchedShift?.exam || matchedPaper?.type || mode,
      score,
      maxScore,
      accuracy,
      correct,
      wrong,
      unanswered,
      avgSecondsPerQ,
      hesitationCount,
    });

    if (matchedPaper && !attemptedPapers.includes(matchedPaper.id)) {
      togglePaperAttempted(matchedPaper.id);
    }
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

  if (loadingSqp) {
    return <CBTSimulatorSkeleton title={`Loading ${matchedShift?.title || 'exam paper'}…`} />;
  }

  if (isSubmitted) {
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    questions.forEach((q, idx) => {
      const sel = qState[idx]?.selectedValue;
      if (!sel || !sel.trim()) unanswered++;
      else if (checkCorrect(q, sel)) correct++;
      else wrong++;
    });
    const score = correct * 4 - wrong;
    const maxScore = questions.length * 4;
    const attempted = correct + wrong;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const totalSec = matchedShift ? matchedShift.durationMin * 60 : 1800;
    const elapsed = Math.max(1, totalSec - timeLeft);
    const avgPace = Math.round(elapsed / Math.max(1, attempted || 1));

    return (
      <div className="min-h-dvh py-8" style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}>
        <div className="page-container space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl" style={{ color: 'var(--text-1)' }}>
                CBT Performance &amp; Decision-Fatigue Report
              </h1>
              <p className="text-sm mt-1" style={{ color: 'var(--text-3)' }}>
                {matchedShift?.title || matchedPaper?.title || `CrazyLearners ${mode} Mock Sprint`} · Saved to Study Desk
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsSubmitted(false);
                  setCurrentIdx(0);
                  setQState({ 0: { visited: true, marked: false } });
                  setTimeLeft(totalSec);
                }}
                className="btn btn-secondary text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retake Test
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
          <Link href="/pyqs" className="btn btn-ghost p-2 rounded-lg shrink-0" aria-label="Exit CBT simulator">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <p className="text-sm font-bold truncate" style={{ color: 'var(--text-1)' }}>
              {matchedShift?.title || matchedPaper?.title || 'NTA-Style CBT Practice Simulator'}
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

          <button type="button" onClick={submitExam} className="btn btn-primary text-xs py-1.5 px-3.5">
            Submit Test
          </button>
        </div>
      </header>

      {/* Mode & Full Shift Paper Selector Strip */}
      <div
        className="border-b px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3"
        style={{ backgroundColor: 'var(--surface-inset)', borderColor: 'var(--border-1)' }}
      >
        <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
          <span className="text-xs font-bold shrink-0 mr-1" style={{ color: 'var(--text-3)' }}>
            Quick Sprint:
          </span>
          {(['ALL', 'JEE', 'NEET', 'Physics', 'Chemistry', 'Maths', 'Biology'] as PresetMode[]).map((m) => {
            const active = !sqpSlug && mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => handleModeSwitch(m)}
                className="px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--brand)' : 'var(--surface-card)',
                  color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
                  border: `1px solid ${active ? 'var(--brand)' : 'var(--border-1)'}`,
                }}
              >
                {m === 'ALL' ? `Practice Bank (${CURATED_QUESTIONS.length})` : m}
              </button>
            );
          })}
        </div>

        <select
          value={sqpSlug || ''}
          onChange={(e) => {
            const val = e.target.value;
            if (!val) router.push('/cbt');
            else router.push(`/cbt?sqp=${val}`);
          }}
          className="input-base w-auto text-xs py-1.5 font-semibold"
          aria-label="Load full official exam shift paper"
        >
          <option value="">Load Full Exam Paper ({JEEHUB_SHIFT_PAPERS.length} Sets)…</option>
          {JEEHUB_SHIFT_PAPERS.map((sp) => (
            <option key={sp.slug} value={sp.slug}>
              {sp.title}
            </option>
          ))}
        </select>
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
    </div>
  );
}

export default function CBTClient() {
  return (
    <Suspense fallback={<CBTSimulatorSkeleton />}>
      <CBTInner />
    </Suspense>
  );
}
