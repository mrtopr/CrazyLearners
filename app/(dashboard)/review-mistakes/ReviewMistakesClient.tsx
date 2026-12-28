'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CheckCircle2, RotateCcw, Target, XCircle } from 'lucide-react';
import { useStudyStore, type MistakeTag } from '@/lib/study-store';
import { SYLLABUS_CHAPTERS } from '@/lib/catalog';

const TAGS: { id: MistakeTag; label: string }[] = [
  { id: 'concept', label: 'Concept gap' },
  { id: 'calculation', label: 'Calculation slip' },
  { id: 'time', label: 'Time pressure' },
];

const SUBJECT_SLUGS: Record<string, string> = {
  Physics: 'physics',
  Chemistry: 'chemistry',
  Maths: 'mathematics',
  Mathematics: 'mathematics',
  Biology: 'biology',
  Science: 'science',
};

type StatusFilter = 'open' | 'resolved' | 'all';
type TagFilter = MistakeTag | 'untagged' | 'all';

export function ReviewMistakesClient() {
  const { mounted, mistakes, setMistakeTag, resolveMistake, reopenMistake } = useStudyStore();
  const [status, setStatus] = useState<StatusFilter>('open');
  const [tagFilter, setTagFilter] = useState<TagFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState('all');

  const subjects = useMemo(
    () => [...new Set(mistakes.map((m) => m.subject))].sort(),
    [mistakes],
  );

  const visible = useMemo(
    () =>
      mistakes.filter((m) => {
        if (status === 'open' && m.resolved) return false;
        if (status === 'resolved' && !m.resolved) return false;
        if (tagFilter === 'untagged' && m.tag) return false;
        if (tagFilter !== 'all' && tagFilter !== 'untagged' && m.tag !== tagFilter) return false;
        if (subjectFilter !== 'all' && m.subject !== subjectFilter) return false;
        return true;
      }),
    [mistakes, status, tagFilter, subjectFilter],
  );

  const openCount = mistakes.filter((m) => !m.resolved).length;
  const taggedCount = mistakes.filter((m) => m.tag).length;

  const practiceHref = (subject: string, chapter: string) => {
    const ch = SYLLABUS_CHAPTERS.find((c) => c.title === chapter);
    const params = new URLSearchParams();
    const subj = ch?.subjectSlug ?? SUBJECT_SLUGS[subject] ?? '';
    if (subj) params.set('subject', subj);
    if (ch?.slug) params.set('chapter', ch.slug);
    const qs = params.toString();
    return qs ? `/pyqs?${qs}` : '/pyqs';
  };

  if (!mounted) {
    return <div className="page-container py-8"><div className="h-24 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--surface-inset)' }} /></div>;
  }

  return (
    <div className="page-container py-6 md:py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--text-4)' }}>Mistake Vault</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight" style={{ color: 'var(--text-1)' }}>Review your mistakes</h1>
          <p className="mt-2 text-sm max-w-2xl leading-relaxed" style={{ color: 'var(--text-3)' }}>
            Every wrong or skipped question from mocks and practice lands here automatically.
            Tag why it went wrong, practise the chapter again, then mark it understood.
          </p>
        </div>
        <div className="flex gap-2">
          <span className="badge badge-sage inline-flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> {openCount} open</span>
          <span className="badge badge-neutral inline-flex items-center gap-1.5"><Target className="w-3.5 h-3.5" /> {taggedCount} tagged</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-xl border p-1 gap-1" style={{ borderColor: 'var(--border-1)', backgroundColor: 'var(--surface-card)' }} role="group" aria-label="Filter by status">
          {([
            { id: 'open', label: 'Open' },
            { id: 'resolved', label: 'Understood' },
            { id: 'all', label: 'All' },
          ] as { id: StatusFilter; label: string }[]).map((item) => {
            const active = status === item.id;
            return (
              <button
                key={item.id} type="button" onClick={() => setStatus(item.id)} aria-pressed={active}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                style={{ backgroundColor: active ? 'var(--brand-soft)' : 'transparent', color: active ? 'var(--brand)' : 'var(--text-2)' }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex flex-wrap gap-1" role="group" aria-label="Filter by mistake tag">
          {([
            { id: 'all' as TagFilter, label: 'All tags' },
            { id: 'untagged' as TagFilter, label: 'Untagged' },
            ...TAGS.map((t) => ({ id: t.id as TagFilter, label: t.label })),
          ]).map((item) => {
            const active = tagFilter === item.id;
            return (
              <button
                key={item.id} type="button" onClick={() => setTagFilter(item.id)} aria-pressed={active}
                className="px-3 py-1.5 rounded-full border text-[11px] font-bold transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--brand)' : 'var(--surface-card)',
                  borderColor: active ? 'var(--brand)' : 'var(--border-1)',
                  color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {subjects.length > 1 && (
          <select
            value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}
            className="input-base w-auto text-xs py-2" aria-label="Filter by subject"
          >
            <option value="all">All subjects</option>
            {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="surface-card p-8 text-center max-w-xl mx-auto">
          <CheckCircle2 className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--sage)' }} />
          <h2 className="text-lg font-semibold" style={{ color: 'var(--text-1)' }}>
            {mistakes.length === 0 ? 'No mistakes collected yet' : 'Nothing matches these filters'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
            {mistakes.length === 0
              ? 'Wrong and skipped questions from your next mock or practice session will appear here automatically.'
              : 'Try a different status, tag or subject.'}
          </p>
          <Link href="/pyqs" className="btn btn-primary mt-5 inline-flex text-xs px-4 py-2.5">Start practice</Link>
        </div>
      ) : (
        <div className="space-y-3 max-w-4xl">
          {visible.map((m) => (
            <article key={m.id} className="surface-card p-4 sm:p-5 space-y-3" style={m.resolved ? { opacity: 0.75 } : undefined}>
              <div className="flex items-center flex-wrap gap-1.5">
                <span className="badge badge-cobalt">{m.subject}</span>
                <span className="badge badge-neutral">{m.chapter}</span>
                <span className={`badge inline-flex items-center gap-1 ${m.result === 'wrong' ? 'badge-danger' : 'badge-amber'}`}>
                  {m.result === 'wrong' ? <XCircle className="w-3 h-3" /> : 'Skipped'}
                </span>
                <span className="badge badge-neutral">{m.source}</span>
                {m.resolved && <span className="badge badge-sage inline-flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Understood</span>}
                <span className="ml-auto text-[11px]" style={{ color: 'var(--text-4)' }}>{m.createdAt}</span>
              </div>

              <p className="text-sm leading-relaxed whitespace-pre-wrap break-words" style={{ color: 'var(--text-1)' }}>{m.question}</p>

              {(m.yourAnswer || m.correctAnswer) && (
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
                  {m.yourAnswer ? <>Your answer: <strong style={{ color: 'var(--text-1)' }}>{m.yourAnswer}</strong></> : null}
                  {m.yourAnswer && m.correctAnswer ? ' · ' : null}
                  {m.correctAnswer ? <>Correct: <strong style={{ color: 'var(--sage)' }}>{m.correctAnswer}</strong></> : null}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-bold uppercase tracking-wide mr-1" style={{ color: 'var(--text-4)' }}>Why?</span>
                {TAGS.map((t) => {
                  const active = m.tag === t.id;
                  return (
                    <button
                      key={t.id} type="button"
                      onClick={() => setMistakeTag(m.id, active ? undefined : t.id)}
                      aria-pressed={active}
                      className="px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--brand)' : 'transparent',
                        borderColor: active ? 'var(--brand)' : 'var(--border-2)',
                        color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
                      }}
                    >
                      {t.label}
                    </button>
                  );
                })}
                <span className="flex gap-1.5 ml-auto">
                  <Link href={practiceHref(m.subject, m.chapter)} className="btn btn-secondary text-[11px] px-3 py-1.5 inline-flex items-center gap-1">
                    <RotateCcw className="w-3 h-3" /> Practise chapter
                  </Link>
                  {!m.resolved ? (
                    <button type="button" onClick={() => resolveMistake(m.id)} className="btn btn-primary text-[11px] px-3 py-1.5 inline-flex items-center gap-1 cursor-pointer">
                      <CheckCircle2 className="w-3 h-3" /> Mark understood
                    </button>
                  ) : (
                    <button type="button" onClick={() => reopenMistake(m.id)} className="btn btn-secondary text-[11px] px-3 py-1.5 cursor-pointer">
                      Reopen
                    </button>
                  )}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
