'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { MessageSquare, Send, ThumbsUp, BrainCircuit, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';

interface ThreadReply {
  id: string;
  author: string;
  body: string;
  createdAt: string;
}

interface Thread {
  id: string;
  author: string;
  stream: string;
  title: string;
  body: string;
  votes: number;
  replies: ThreadReply[];
}

const STORAGE_KEY = 'cl-discussion-threads-v1';

const INITIAL_THREADS: Thread[] = [
  {
    id: 'th-1',
    author: 'Aarav · Class 12',
    stream: 'JEE Main',
    title: 'Best sequence for revising Electrostatics & Capacitors in 4 days?',
    body: 'Start with Gauss Law symmetry cases (line, sheet, spherical shell, solid non-conducting sphere), then electric potential & dipole torque, and finish with dielectrics + RC charging/discharging circuits from 2020–2024 JEE Main PYQs.',
    votes: 24,
    replies: [
      {
        id: 'r-1',
        author: 'Rohan · NIT Aspirant',
        body: 'Also keep 30 minutes specifically for spherical capacitor concentric shell earthing problems—they repeat almost every alternate shift.',
        createdAt: '2d ago',
      },
    ],
  },
  {
    id: 'th-2',
    author: 'Diya · NEET Dropper',
    stream: 'NEET UG',
    title: 'How many times should I revise NCERT Plant Physiology before May?',
    body: 'Focus on C3 vs C4 comparison tables, glycolysis/Krebs ATP balance, and mineral/PGR functions directly from NCERT lines. Four active-recall passes with statement-based questions beat ten passive reads.',
    votes: 19,
    replies: [
      {
        id: 'r-2',
        author: 'Meera · AIIMS Target',
        body: 'Make a single A4 comparison table for Auxin, Gibberellin, Cytokinin, Ethylene, and ABA bioassays—zero confusion on statement MCQs.',
        createdAt: '1d ago',
      },
    ],
  },
  {
    id: 'th-3',
    author: 'Kabir · Class 11',
    stream: 'Physics',
    title: 'HC Verma solved examples vs coaching sheets for Rotational Motion?',
    body: 'Always finish NCERT + HC Verma solved examples and first 35 exercise problems before jumping to advanced sheets. Visualizing instantaneous axis of rotation and angular momentum conservation about contact point clears 80% of rolling problems.',
    votes: 17,
    replies: [],
  },
  {
    id: 'th-4',
    author: 'Ananya · Class 12',
    stream: 'Chemistry',
    title: 'How to retain Organic Named Reactions without forgetting reagents?',
    body: 'Group reactions by functional transformation instead of chapter order—e.g. put PCC, Jones, KMnO4, LiAlH4, and NaBH4 on one reagent contrast card so chemoselectivity stays sharp in multi-step conversions.',
    votes: 22,
    replies: [
      {
        id: 'r-4',
        author: 'Vikram · JEE Adv',
        body: 'Writing mechanisms for Aldol, Cannizzaro, and Reimer-Tiemann twice a week from blank paper locks them permanently.',
        createdAt: '3d ago',
      },
    ],
  },
  {
    id: 'th-5',
    author: 'Sneha · Class 10',
    stream: 'Class 9–10',
    title: 'CBSE Class 10 Science: Best way to revise Chemical Equations & Ray Diagrams?',
    body: 'Write all displacement, precipitation, and redox equations with physical states from NCERT Chapter 1, and redraw all 6 concave mirror + 6 convex lens cases checking Cartesian sign convention.',
    votes: 14,
    replies: [],
  },
  {
    id: 'th-6',
    author: 'Siddharth · Dropper',
    stream: 'Strategy',
    title: 'Cutting silly -1 negative marks in NTA CBT Physics & Maths',
    body: 'After tracking 12 mocks, I noticed 60% of my errors were reading "incorrect statement" as "correct" or mixing up cm vs m. Doing a 2-second unit/word verification before clicking Save & Next saved +16 marks immediately.',
    votes: 31,
    replies: [],
  },
];

const STREAMS = ['All', 'JEE Main', 'NEET UG', 'Physics', 'Chemistry', 'Class 9–10', 'Strategy'] as const;

export default function DiscussionPage() {
  const [threads, setThreads] = useState<Thread[]>(INITIAL_THREADS);
  const [filterStream, setFilterStream] = useState<string>('All');
  const [stream, setStream] = useState<string>('JEE Main');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>('th-1');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) setThreads(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persist = (next: Thread[]) => {
    setThreads(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  };

  const addThread = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const newThread: Thread = {
      id: `th-${Date.now()}`,
      author: 'Scholar · You',
      stream,
      title: title.trim(),
      body: body.trim(),
      votes: 1,
      replies: [],
    };
    persist([newThread, ...threads]);
    setTitle('');
    setBody('');
    setExpandedId(newThread.id);
  };

  const addReply = (threadId: string, e: React.FormEvent) => {
    e.preventDefault();
    const draft = (replyDrafts[threadId] || '').trim();
    if (!draft) return;
    const updated = threads.map((t) =>
      t.id === threadId
        ? {
            ...t,
            replies: [
              ...t.replies,
              { id: `rep-${Date.now()}`, author: 'Scholar · You', body: draft, createdAt: 'Just now' },
            ],
          }
        : t
    );
    persist(updated);
    setReplyDrafts((prev) => ({ ...prev, [threadId]: '' }));
  };

  const upvote = (id: string) => {
    persist(threads.map((t) => (t.id === id ? { ...t, votes: t.votes + 1 } : t)));
  };

  const visibleThreads = threads.filter((t) => filterStream === 'All' || t.stream === filterStream);

  return (
    <div className="page-container py-8 md:py-10 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: 'var(--text-1)' }}>
            Student Discussion Forum
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-3)' }}>
            Share study sequences, NCERT vs reference book strategies, and mock-test fixes with fellow JEE, NEET, and Class 9–12 aspirants.
          </p>
        </div>

        <div className="flex gap-2.5 shrink-0">
          <Link href="/doubts" className="btn btn-secondary text-xs">
            <BrainCircuit className="w-4 h-4" style={{ color: 'var(--brand)' }} />
            AI Doubt Solver
          </Link>
          <a href="https://t.me/CrazyLearners" target="_blank" rel="noopener noreferrer" className="btn btn-primary text-xs">
            <Send className="w-3.5 h-3.5" />
            Telegram Community
          </a>
        </div>
      </div>

      {/* Stream Filter */}
      <div className="flex flex-wrap gap-1.5">
        {STREAMS.map((s) => {
          const active = filterStream === s;
          return (
            <button
              key={s}
              type="button"
              onClick={() => setFilterStream(s)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--brand)' : 'var(--surface-card)',
                borderColor: active ? 'var(--brand)' : 'var(--border-1)',
                color: active ? '#FFFFFF' : 'var(--text-2)',
              }}
            >
              {s}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={addThread} className="lg:col-span-5 surface-card p-6 space-y-4">
          <h2 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>Start a Study Thread</h2>
          <div>
            <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--text-2)' }}>
              Exam / Subject Tag
            </label>
            <select value={stream} onChange={(e) => setStream(e.target.value)} className="input-base text-xs">
              {STREAMS.filter((s) => s !== 'All').map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Topic headline (e.g., How to revise p-Block in 2 days?)…"
            className="input-base"
            required
          />
          <textarea
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share your study strategy, question, or book comparison…"
            className="input-base resize-none"
            required
          />
          <button type="submit" className="btn btn-primary w-full text-xs py-2.5">
            Post Discussion
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {visibleThreads.map((t) => {
            const isOpen = expandedId === t.id;
            return (
              <article key={t.id} className="surface-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="badge badge-cobalt">{t.stream}</span>
                  <span style={{ color: 'var(--text-3)' }}>{t.author}</span>
                </div>
                <h3 className="text-base font-bold" style={{ color: 'var(--text-1)' }}>{t.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>{t.body}</p>

                <div className="flex items-center justify-between pt-3 border-t text-xs" style={{ borderColor: 'var(--border-1)' }}>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => upvote(t.id)}
                      className="inline-flex items-center gap-1.5 font-semibold cursor-pointer hover:underline"
                      style={{ color: 'var(--brand)' }}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span className="font-mono-tabular">{t.votes}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : t.id)}
                      className="inline-flex items-center gap-1.5 font-semibold cursor-pointer hover:underline"
                      style={{ color: 'var(--text-2)' }}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      {t.replies.length} {t.replies.length === 1 ? 'reply' : 'replies'}
                      {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <Link href="/doubts" className="inline-flex items-center gap-1 font-semibold hover:underline" style={{ color: 'var(--text-2)' }}>
                    Solve Doubt <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {isOpen && (
                  <div className="pt-3 border-t space-y-3" style={{ borderColor: 'var(--border-1)' }}>
                    {t.replies.map((rep) => (
                      <div key={rep.id} className="surface-inset p-3 rounded-lg space-y-1">
                        <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-3)' }}>
                          <span className="font-bold" style={{ color: 'var(--text-1)' }}>{rep.author}</span>
                          <span>{rep.createdAt}</span>
                        </div>
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-2)' }}>{rep.body}</p>
                      </div>
                    ))}
                    <form onSubmit={(e) => addReply(t.id, e)} className="flex gap-2">
                      <input
                        type="text"
                        value={replyDrafts[t.id] || ''}
                        onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))}
                        placeholder="Write a helpful reply…"
                        className="input-base text-xs flex-1"
                      />
                      <button type="submit" className="btn btn-secondary text-xs px-3 shrink-0">
                        Reply
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
