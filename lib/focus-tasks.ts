import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Focus Room tasks: a proper Pomodoro to-do list. Tasks live in localStorage
 * (`cl-focus-tasks-v1`) and, when signed in, mirror to Neon via /api/tasks.
 * Every remote call fails soft — the local list always works offline.
 */

export interface FocusTask {
  id: string;
  title: string;
  subject: string;
  estPomodoros: number;
  donePomodoros: number;
  isDone: boolean;
  createdAt: string;
  updatedAt: string;
}

const TASKS_KEY = 'cl-focus-tasks-v1';
const ACTIVE_KEY = 'cl-focus-active-task-v1';
export const FOCUS_TASKS_EVENT = 'cl-focus-tasks-changed';

interface TaskRow {
  id: string;
  title: string;
  subject: string | null;
  est_pomodoros: number;
  done_pomodoros: number;
  is_done: boolean;
  created_at: string;
  updated_at: string;
}

function rowToTask(r: TaskRow): FocusTask {
  return {
    id: r.id,
    title: r.title,
    subject: r.subject ?? '',
    estPomodoros: r.est_pomodoros,
    donePomodoros: r.done_pomodoros,
    isDone: r.is_done,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function loadLocalTasks(): FocusTask[] {
  try {
    const raw = window.localStorage.getItem(TASKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as FocusTask[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalTasks(tasks: FocusTask[]) {
  try {
    window.localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch {
    // storage unavailable — tasks stay in memory
  }
  try {
    window.dispatchEvent(new Event(FOCUS_TASKS_EVENT));
  } catch {
    // ignore
  }
}

function loadActiveId(): string | null {
  try {
    return window.localStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
}

function saveActiveId(id: string | null) {
  try {
    if (id) window.localStorage.setItem(ACTIVE_KEY, id);
    else window.localStorage.removeItem(ACTIVE_KEY);
  } catch {
    // ignore
  }
  try {
    window.dispatchEvent(new Event(FOCUS_TASKS_EVENT));
  } catch {
    // ignore
  }
}

async function remoteFetchTasks(): Promise<FocusTask[] | null> {
  try {
    const res = await fetch('/api/tasks', { credentials: 'same-origin', cache: 'no-store' });
    if (!res.ok) return null;
    const body = await res.json().catch(() => null);
    if (!Array.isArray(body?.tasks)) return null;
    return (body.tasks as TaskRow[]).map(rowToTask);
  } catch {
    return null;
  }
}

async function remoteSend(method: string, payload: unknown): Promise<TaskRow | null> {
  try {
    const res = await fetch('/api/tasks', {
      method,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    const body = await res.json().catch(() => null);
    return (body?.task as TaskRow) ?? null;
  } catch {
    return null;
  }
}

function nowIso() {
  return new Date().toISOString();
}

function newTaskId(): string {
  try {
    return window.crypto.randomUUID();
  } catch {
    return `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function useFocusTasks(userId: string | undefined) {
  const [tasks, setTasks] = useState<FocusTask[]>([]);
  const [activeId, setActiveIdState] = useState<string | null>(null);
  const tasksRef = useRef<FocusTask[]>([]);
  const userIdRef = useRef<string | undefined>(userId);
  const syncedForRef = useRef<string | null>(null);

  useEffect(() => {
    tasksRef.current = tasks;
    userIdRef.current = userId;
  }, [tasks, userId]);

  // Initial load: local first, then merge/adopt remote when signed in.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const local = loadLocalTasks();
      setTasks(local);
      setActiveIdState(loadActiveId());
      if (userId && syncedForRef.current !== userId) {
        syncedForRef.current = userId;
        void (async () => {
          const remote = await remoteFetchTasks();
          if (!remote) return;
          if (remote.length > 0) {
            setTasks(remote);
            saveLocalTasks(remote);
          } else if (local.length > 0) {
            for (const task of local) {
              await remoteSend('POST', {
                id: task.id,
                title: task.title,
                subject: task.subject || null,
                est_pomodoros: task.estPomodoros,
              });
            }
          }
        })();
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [userId]);

  const commit = useCallback((next: FocusTask[]) => {
    setTasks(next);
    saveLocalTasks(next);
  }, []);

  const setActive = useCallback((id: string | null) => {
    setActiveIdState(id);
    saveActiveId(id);
  }, []);

  const addTask = useCallback(
    (title: string, subject: string, estPomodoros: number) => {
      const clean = title.trim().slice(0, 120);
      if (!clean) return;
      const ts = nowIso();
      const task: FocusTask = {
        id: newTaskId(),
        title: clean,
        subject: subject.trim().slice(0, 40),
        estPomodoros: Math.max(1, Math.min(24, Math.round(estPomodoros) || 1)),
        donePomodoros: 0,
        isDone: false,
        createdAt: ts,
        updatedAt: ts,
      };
      const next = [...tasksRef.current, task];
      commit(next);
      setActive(task.id);
      if (userIdRef.current) {
        void remoteSend('POST', {
          id: task.id,
          title: task.title,
          subject: task.subject || null,
          est_pomodoros: task.estPomodoros,
        });
      }
    },
    [commit, setActive],
  );

  const patchTask = useCallback(
    (id: string, patch: Partial<FocusTask>) => {
      const next = tasksRef.current.map((t) =>
        t.id === id ? { ...t, ...patch, updatedAt: nowIso() } : t,
      );
      commit(next);
      if (userIdRef.current) {
        const payload: Record<string, unknown> = { id };
        if (patch.title !== undefined) payload.title = patch.title;
        if (patch.subject !== undefined) payload.subject = patch.subject || null;
        if (patch.estPomodoros !== undefined) payload.est_pomodoros = patch.estPomodoros;
        if (patch.donePomodoros !== undefined) payload.done_pomodoros = patch.donePomodoros;
        if (patch.isDone !== undefined) payload.is_done = patch.isDone;
        void remoteSend('PATCH', payload);
      }
    },
    [commit],
  );

  const removeTask = useCallback(
    (id: string) => {
      commit(tasksRef.current.filter((t) => t.id !== id));
      if (loadActiveId() === id) setActive(null);
      if (userIdRef.current) void remoteSend('DELETE', { id });
    },
    [commit, setActive],
  );

  /** Count one finished pomodoro toward the active task (auto-completes at estimate). */
  const recordPomodoro = useCallback(() => {
    const active = loadActiveId();
    if (!active) return;
    const task = tasksRef.current.find((t) => t.id === active);
    if (!task || task.isDone) return;
    const done = task.donePomodoros + 1;
    patchTask(task.id, {
      donePomodoros: done,
      isDone: done >= task.estPomodoros,
    });
  }, [patchTask]);

  const activeTask = tasks.find((t) => t.id === activeId && !t.isDone) ?? null;

  return { tasks, activeId, activeTask, setActive, addTask, patchTask, removeTask, recordPomodoro };
}
