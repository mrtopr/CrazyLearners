'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { LEGACY_CHAPTER_MAP } from './catalog';

export type StreamType = 'JEE' | 'NEET' | 'Both' | 'Foundation';
export type ClassGrade = '9' | '10' | '11' | '12';

export interface StudentProfile {
  name: string;
  stream: StreamType;
  classGrade: ClassGrade;
  targetYear: string;
  dailyHoursGoal: number;
  /** True once the student has completed the first-login onboarding flow. */
  onboardingComplete: boolean;
}

export interface BookmarkItem {
  id: string;
  title: string;
  type: 'NCERT' | 'PYQ' | 'Book' | 'Blog' | 'Video';
  href: string;
  subject: string;
  savedAt: string;
}

export type TaskKind = 'learn' | 'practise' | 'revise';

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  durationMin: number;
  done: boolean;
  /** Daily-plan category (defaults to 'learn' for older saved tasks). */
  kind: TaskKind;
  /** Syllabus chapter id this task belongs to, when created from a chapter. */
  chapter?: string;
  /** Focus minutes actually spent on this task (recorded via Start → timer). */
  spentMin?: number;
  /** Skipped from today's plan without deleting the task. */
  skipped?: boolean;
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

export type MistakeTag = 'concept' | 'calculation' | 'time';

export interface MistakeEntry {
  id: string;
  questionId: string;
  question: string;
  subject: string;
  chapter: string;
  source: 'CBT' | 'Practice';
  result: 'wrong' | 'skipped';
  yourAnswer?: string;
  correctAnswer?: string;
  tag?: MistakeTag;
  resolved?: boolean;
  createdAt: string;
}

export interface AttemptEntry {
  id: string;
  questionId?: string;
  subject: string;
  chapter: string;
  /** true = correct, false = wrong, null = skipped / self-check pending. */
  correct: boolean | null;
  at: string;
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
  mistakes: MistakeEntry[];
  attemptLog: AttemptEntry[];
}

const STORAGE_KEY = 'cl-study-state-v1';

// Real-data only: a new student starts with an empty desk. Nothing here is
// pre-filled — tasks, bookmarks, CBT history and doubts appear only when
// the student actually creates them.
const DEFAULT_STATE: StudyState = {
  profile: {
    name: 'Student',
    stream: 'JEE',
    classGrade: '12',
    targetYear: '2027',
    dailyHoursGoal: 6,
    onboardingComplete: false,
  },
  bookmarks: [],
  tasks: [],
  completedChapters: [],
  attemptedPapers: [],
  cbtHistory: [],
  doubts: [],
  mistakes: [],
  attemptLog: [],
};

/** Earliest sensible target year for a class (Class 12 → next exam cycle). */
export function minTargetYear(grade: ClassGrade): number {
  return new Date().getFullYear() + Math.max(1, 13 - Number(grade));
}

function normalizeTargetYear(grade: ClassGrade, targetYear: string): string {
  const y = parseInt(targetYear, 10);
  const min = minTargetYear(grade);
  return String(Number.isFinite(y) ? Math.max(y, min) : min);
}

// IDs of the demo data that shipped in earlier versions. Strip them from
// any already-saved browser state so existing users keep their own real
// tasks/bookmarks/history, but lose the fake seeded entries.
const SEED_IDS = new Set([
  'ncert-phy-11-1',
  'blog-score-90',
  't-1',
  't-2',
  't-3',
  't-4',
  'sample-1',
  'sample-2',
  'd-initial',
  'jee-2024-s1',
  'cbse-12-phy-2023',
  'phy-kinematics',
  'phy-laws',
  'chem-atomic',
  'math-quad',
]);

let idSeq = 0;
/** Unique ids even when several records are created in the same millisecond
 *  (e.g. the dashboard's "build my first plan" creates 3 tasks at once). */
function nextId(prefix: string): string {
  idSeq += 1;
  return `${prefix}-${Date.now()}-${idSeq.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Repair any already-saved duplicate task ids (the pre-fix timestamp bug). */
function fixTaskIds(tasks: StudyTask[]): StudyTask[] {
  const seen = new Set<string>();
  return tasks.map((t, i) => {
    if (t.id && !seen.has(t.id)) {
      seen.add(t.id);
      return t;
    }
    let id = `${t.id || 't'}-fix${i}`;
    while (seen.has(id)) id += 'x';
    seen.add(id);
    return { ...t, id };
  });
}

function withoutSeeds<T extends { id: string }>(items: T[] | undefined): T[] {
  if (!Array.isArray(items)) return [];
  return items.filter((item) => !SEED_IDS.has(item.id));
}

function readStoredState(): StudyState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudyState>;
    const storedProfile: Partial<StudentProfile> = parsed.profile || {};
    const mergedProfile: StudentProfile = {
      ...DEFAULT_STATE.profile,
      ...storedProfile,
      // Older saved profiles never had this flag. Treat anyone who already
      // customised their profile (or came from the old /auth setup) as done
      // so existing students are not forced through onboarding again.
      onboardingComplete:
        typeof storedProfile.onboardingComplete === 'boolean'
          ? storedProfile.onboardingComplete
          : Boolean(storedProfile.name && storedProfile.name !== 'Student'),
    };
    // A stored target year from before this rule existed (e.g. Class 12 →
    // 2030) is corrected so every screen shows a believable exam year.
    mergedProfile.targetYear = normalizeTargetYear(mergedProfile.classGrade, mergedProfile.targetYear);
    return {
      profile: mergedProfile,
      bookmarks: withoutSeeds(parsed.bookmarks),
      tasks: fixTaskIds(withoutSeeds(parsed.tasks).map((t) => ({
        ...t,
        kind: t.kind === 'practise' || t.kind === 'revise' ? t.kind : ('learn' as TaskKind),
        spentMin: typeof t.spentMin === 'number' && t.spentMin > 0 ? t.spentMin : 0,
        skipped: Boolean(t.skipped),
      }))),
      completedChapters: Array.isArray(parsed.completedChapters)
        ? [
            ...new Set(
              parsed.completedChapters
                .map((id: string) => LEGACY_CHAPTER_MAP[id] ?? id)
                .filter((id: string) => !SEED_IDS.has(id)),
            ),
          ]
        : [],
      attemptedPapers: Array.isArray(parsed.attemptedPapers)
        ? parsed.attemptedPapers.filter((id: string) => !SEED_IDS.has(id))
        : [],
      cbtHistory: withoutSeeds(parsed.cbtHistory),
      doubts: withoutSeeds(parsed.doubts),
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      attemptLog: Array.isArray(parsed.attemptLog) ? parsed.attemptLog : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

/* -------------------------------------------------------------------------- */
/* Shared external store: every component using useStudyStore sees the same   */
/* state, so switching exam in the sidebar immediately updates practice, etc. */
/* -------------------------------------------------------------------------- */

let cachedState: StudyState | null = null;
let storageListenerAttached = false;
const storeListeners = new Set<() => void>();

function emitStoreChange() {
  storeListeners.forEach((listener) => listener());
}

function handleStorageChange(event: StorageEvent) {
  if (event.key !== null && event.key !== STORAGE_KEY) return;
  cachedState = readStoredState();
  emitStoreChange();
}

function subscribeStore(listener: () => void) {
  storeListeners.add(listener);
  if (!storageListenerAttached && typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorageChange);
    storageListenerAttached = true;
  }
  return () => {
    storeListeners.delete(listener);
    if (storeListeners.size === 0 && storageListenerAttached) {
      window.removeEventListener('storage', handleStorageChange);
      storageListenerAttached = false;
    }
  };
}

function getClientSnapshot(): StudyState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  if (!cachedState) cachedState = readStoredState();
  return cachedState;
}

function getServerSnapshot(): StudyState {
  return DEFAULT_STATE;
}

const subscribeMounted = () => () => {};
const getMountedSnapshot = () => true;
const getMountedServerSnapshot = () => false;

export function useStudyStore() {
  const state = useSyncExternalStore(subscribeStore, getClientSnapshot, getServerSnapshot);
  const mounted = useSyncExternalStore(
    subscribeMounted,
    getMountedSnapshot,
    getMountedServerSnapshot,
  );

  const updateState = useCallback((updater: (prev: StudyState) => StudyState) => {
    if (typeof window === 'undefined') return;
    const prev = cachedState ?? readStoredState();
    const next = updater(prev);
    cachedState = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
    emitStoreChange();
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<StudentProfile>) => {
      updateState((prev) => {
        const profile = { ...prev.profile, ...patch };
        // Keep class and target year consistent whatever screen sets them.
        profile.targetYear = normalizeTargetYear(profile.classGrade, profile.targetYear);
        return { ...prev, profile };
      });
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
    (title: string, subject: string, durationMin: number, kind: TaskKind = 'learn', chapter?: string) => {
      if (!title.trim()) return;
      updateState((prev) => ({
        ...prev,
        tasks: [
          {
            id: nextId('t'),
            title: title.trim(),
            subject,
            durationMin: Math.max(1, Math.round(durationMin) || 25),
            done: false,
            kind,
            chapter,
            spentMin: 0,
            skipped: false,
          },
          ...prev.tasks,
        ],
      }));
    },
    [updateState]
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<Pick<StudyTask, 'title' | 'subject' | 'durationMin' | 'kind' | 'chapter' | 'spentMin' | 'skipped'>>) => {
      updateState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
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
            id: nextId('cbt'),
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
            id: nextId('d'),
            createdAt: new Date().toISOString().slice(0, 10),
          },
          ...prev.doubts,
        ],
      }));
    },
    [updateState]
  );

  /** Append question-level attempts (practice + CBT) for weak-chapter analysis. */
  const recordAttempts = useCallback(
    (entries: Array<Omit<AttemptEntry, 'id' | 'at'>>) => {
      if (entries.length === 0) return;
      const at = new Date().toISOString();
      updateState((prev) => ({
        ...prev,
        attemptLog: [
          ...prev.attemptLog,
          ...entries.map((e) => ({ ...e, id: nextId('att'), at })),
        ].slice(-5000),
      }));
    },
    [updateState]
  );

  /** Auto-collect wrong/skipped questions; newest attempt of a question wins. */
  const recordMistakes = useCallback(
    (entries: Array<Omit<MistakeEntry, 'id' | 'createdAt'>>) => {
      if (entries.length === 0) return;
      const createdAt = new Date().toISOString().slice(0, 10);
      updateState((prev) => {
        const freshKeys = new Set(entries.map((e) => `${e.source}:${e.questionId}`));
        const kept = prev.mistakes.filter((m) => !freshKeys.has(`${m.source}:${m.questionId}`));
        const fresh = entries.map((e) => ({ ...e, id: nextId('mis'), createdAt }));
        return { ...prev, mistakes: [...fresh, ...kept].slice(0, 500) };
      });
    },
    [updateState]
  );

  const setMistakeTag = useCallback(
    (id: string, tag: MistakeTag | undefined) => {
      updateState((prev) => ({
        ...prev,
        mistakes: prev.mistakes.map((m) => (m.id === id ? { ...m, tag } : m)),
      }));
    },
    [updateState]
  );

  const resolveMistake = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        mistakes: prev.mistakes.map((m) => (m.id === id ? { ...m, resolved: true } : m)),
      }));
    },
    [updateState]
  );

  const reopenMistake = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        mistakes: prev.mistakes.map((m) => (m.id === id ? { ...m, resolved: false } : m)),
      }));
    },
    [updateState]
  );

  const resetAllData = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
      cachedState = DEFAULT_STATE;
      emitStoreChange();
    }
  }, []);

  return {
    ...state,
    mounted,
    updateProfile,
    toggleBookmark,
    toggleTask,
    addTask,
    updateTask,
    deleteTask,
    toggleChapter,
    togglePaperAttempted,
    recordCBTAttempt,
    addDoubt,
    recordAttempts,
    recordMistakes,
    setMistakeTag,
    resolveMistake,
    reopenMistake,
    resetAllData,
  };
}
