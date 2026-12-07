'use client';

import { useState, useEffect, useCallback } from 'react';

export type StreamType = 'JEE' | 'NEET' | 'Both' | 'Foundation';
export type ClassGrade = '9' | '10' | '11' | '12';

export interface StudentProfile {
  name: string;
  stream: StreamType;
  classGrade: ClassGrade;
  targetYear: string;
  dailyHoursGoal: number;
}

export interface BookmarkItem {
  id: string;
  title: string;
  type: 'NCERT' | 'PYQ' | 'Book' | 'Blog' | 'Video';
  href: string;
  subject: string;
  savedAt: string;
}

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  durationMin: number;
  done: boolean;
}

export interface CBTAttempt {
  id: string;
  paperTitle: string;
  examType: string;
  score: number;
  maxScore: number;
  accuracy: number;
  correct: number;
  wrong: number;
  unanswered: number;
  avgSecondsPerQ: number;
  hesitationCount: number;
  completedAt: string;
}

export interface DoubtEntry {
  id: string;
  question: string;
  subject: string;
  chapter: string;
  answer: string;
  relatedPyqTitle: string;
  relatedPyqHref: string;
  verified: boolean;
  mentorName: string;
  createdAt: string;
}

export interface StudyState {
  profile: StudentProfile;
  bookmarks: BookmarkItem[];
  tasks: StudyTask[];
  completedChapters: string[];
  attemptedPapers: string[];
  cbtHistory: CBTAttempt[];
  doubts: DoubtEntry[];
}

const STORAGE_KEY = 'cl-study-state-v1';

const DEFAULT_STATE: StudyState = {
  profile: {
    name: 'Scholar',
    stream: 'JEE',
    classGrade: '12',
    targetYear: '2027',
    dailyHoursGoal: 6,
  },
  bookmarks: [
    {
      id: 'ncert-phy-11-1',
      title: 'Physics Part I — Class 11 NCERT',
      type: 'NCERT',
      href: '/reader?book=keph1&ch=1&chapters=7&title=Physics%20Part%20I%20(Class%2011)',
      subject: 'Physics',
      savedAt: '2026-12-01',
    },
    {
      id: 'blog-score-90',
      title: 'How to Score 90%+ in JEE & NEET',
      type: 'Blog',
      href: '/blog/how-to-score-90-percent',
      subject: 'Strategy',
      savedAt: '2026-12-02',
    },
  ],
  tasks: [
    { id: 't-1', title: 'Rotational Motion — 25 PYQs (2020–2024)', subject: 'Physics', durationMin: 45, done: true },
    { id: 't-2', title: 'NCERT Chemical Bonding Line-by-Line Revision', subject: 'Chemistry', durationMin: 40, done: false },
    { id: 't-3', title: 'Definite Integration King Property Drills', subject: 'Maths', durationMin: 50, done: false },
    { id: 't-4', title: '15-min Rest + Error Log Review', subject: 'Wellbeing', durationMin: 15, done: false },
  ],
  completedChapters: ['phy-kinematics', 'phy-laws', 'chem-atomic', 'math-quad'],
  attemptedPapers: ['jee-2024-s1', 'cbse-12-phy-2023'],
  cbtHistory: [
    {
      id: 'sample-1',
      paperTitle: 'JEE Main 2024 — Diagnostic Drill',
      examType: 'JEE Main',
      score: 52,
      maxScore: 80,
      accuracy: 78,
      correct: 14,
      wrong: 4,
      unanswered: 2,
      avgSecondsPerQ: 68,
      hesitationCount: 2,
      completedAt: '2026-11-28',
    },
    {
      id: 'sample-2',
      paperTitle: 'Physics Mechanics & Optics Sprint',
      examType: 'JEE Main',
      score: 64,
      maxScore: 80,
      accuracy: 84,
      correct: 17,
      wrong: 4,
      unanswered: 0,
      avgSecondsPerQ: 54,
      hesitationCount: 1,
      completedAt: '2026-12-02',
    },
  ],
  doubts: [
    {
      id: 'd-initial',
      question: 'Why does pH of 10^-8 M HCl equal 6.98 instead of 8?',
      subject: 'Chemistry',
      chapter: 'Ionic Equilibrium',
      answer:
        'At extreme dilutions (10^-8 M), the auto-ionization of water contributes 10^-7 M of H+ ions. Solving the charge-balance quadratic [H+]^2 - 10^-8[H+] - 10^-14 = 0 yields [H+] ≈ 1.05 × 10^-7 M, so pH = -log(1.05 × 10^-7) ≈ 6.98.',
      relatedPyqTitle: 'JEE Main 2023: pH of Dilute Acid',
      relatedPyqHref: '/pyqs',
      verified: true,
      mentorName: 'Sachin Kumar · CrazyLearners Verified',
      createdAt: '2026-12-01',
    },
  ],
};

function readStoredState(): StudyState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudyState>;
    return {
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : DEFAULT_STATE.bookmarks,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : DEFAULT_STATE.tasks,
      completedChapters: Array.isArray(parsed.completedChapters) ? parsed.completedChapters : DEFAULT_STATE.completedChapters,
      attemptedPapers: Array.isArray(parsed.attemptedPapers) ? parsed.attemptedPapers : DEFAULT_STATE.attemptedPapers,
      cbtHistory: Array.isArray(parsed.cbtHistory) ? parsed.cbtHistory : DEFAULT_STATE.cbtHistory,
      doubts: Array.isArray(parsed.doubts) ? parsed.doubts : DEFAULT_STATE.doubts,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useStudyStore() {
  const [state, setState] = useState<StudyState>(DEFAULT_STATE);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setState(readStoredState());
    setMounted(true);

    const handleSync = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setState(readStoredState());
      }
    };
    window.addEventListener('storage', handleSync);
    return () => window.removeEventListener('storage', handleSync);
  }, []);

  const updateState = useCallback((updater: (prev: StudyState) => StudyState) => {
    setState((prev) => {
      const next = updater(prev);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota errors
        }
      }
      return next;
    });
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<StudentProfile>) => {
      updateState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
    },
    [updateState]
  );

  const toggleBookmark = useCallback(
    (item: Omit<BookmarkItem, 'savedAt'>) => {
      updateState((prev) => {
        const exists = prev.bookmarks.some((b) => b.id === item.id);
        return {
          ...prev,
          bookmarks: exists
            ? prev.bookmarks.filter((b) => b.id !== item.id)
            : [{ ...item, savedAt: new Date().toISOString().slice(0, 10) }, ...prev.bookmarks],
        };
      });
    },
    [updateState]
  );

  const toggleTask = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      }));
    },
    [updateState]
  );

  const addTask = useCallback(
    (title: string, subject: string, durationMin: number) => {
      if (!title.trim()) return;
      updateState((prev) => ({
        ...prev,
        tasks: [
          {
            id: `t-${Date.now()}`,
            title: title.trim(),
            subject,
            durationMin,
            done: false,
          },
          ...prev.tasks,
        ],
      }));
    },
    [updateState]
  );

  const deleteTask = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }));
    },
    [updateState]
  );

  const toggleChapter = useCallback(
    (chapterId: string) => {
      updateState((prev) => {
        const exists = prev.completedChapters.includes(chapterId);
        return {
          ...prev,
          completedChapters: exists
            ? prev.completedChapters.filter((id) => id !== chapterId)
            : [...prev.completedChapters, chapterId],
        };
      });
    },
    [updateState]
  );

  const togglePaperAttempted = useCallback(
    (paperId: string) => {
      updateState((prev) => {
        const exists = prev.attemptedPapers.includes(paperId);
        return {
          ...prev,
          attemptedPapers: exists
            ? prev.attemptedPapers.filter((id) => id !== paperId)
            : [...prev.attemptedPapers, paperId],
        };
      });
    },
    [updateState]
  );

  const recordCBTAttempt = useCallback(
    (attempt: Omit<CBTAttempt, 'id' | 'completedAt'>) => {
      updateState((prev) => ({
        ...prev,
        cbtHistory: [
          {
            ...attempt,
            id: `cbt-${Date.now()}`,
            completedAt: new Date().toISOString().slice(0, 10),
          },
          ...prev.cbtHistory,
        ].slice(0, 20),
      }));
    },
    [updateState]
  );

  const addDoubt = useCallback(
    (doubt: Omit<DoubtEntry, 'id' | 'createdAt'>) => {
      updateState((prev) => ({
        ...prev,
        doubts: [
          {
            ...doubt,
            id: `d-${Date.now()}`,
            createdAt: new Date().toISOString().slice(0, 10),
          },
          ...prev.doubts,
        ],
      }));
    },
    [updateState]
  );

  const resetAllData = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
    setState(DEFAULT_STATE);
  }, []);

  return {
    ...state,
    mounted,
    updateProfile,
    toggleBookmark,
    toggleTask,
    addTask,
    deleteTask,
    toggleChapter,
    togglePaperAttempted,
    recordCBTAttempt,
    addDoubt,
    resetAllData,
  };
}
