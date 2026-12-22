import type { Metadata } from 'next';
import Link from 'next/link';
import { Layers } from 'lucide-react';
import {
  NOTES_TRACKS,
  NOTES_SUBJECT_LABELS,
  getManifestChaptersForTrackSubject,
  getReadyNotesMapForTrackSubject,
  type TrackSlug,
  type SubjectSlug,
} from '@/lib/chapter-notes';
import { deriveFlashcards } from '@/lib/flashcards';
import { FlashcardsClient, type SrsCard } from './FlashcardsClient';

export const metadata: Metadata = {
  title: 'Flashcards with Spaced Repetition: Formulas, NCERT Traps & Important Questions | CrazyLearners',
  description:
    'Active-recall flashcards for every Class 9–12 chapter, auto-built from formulas, rapid-revision lines, NCERT traps and important exam questions — with Leitner spaced repetition saved on your device.',
  keywords: [
    'flashcards for JEE NEET',
    'spaced repetition class 12 physics formulas',
    'active recall NCERT flashcards',
    'formula revision cards',
  ],
  alternates: { canonical: 'https://crazylearners.in/flashcards' },
};

const TRACKS = NOTES_TRACKS.map((t) => t.slug);

export default async function FlashcardsPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string; subject?: string; chapter?: string }>;
}) {
  const params = await searchParams;

  const track: TrackSlug = TRACKS.includes(params.track as TrackSlug)
    ? (params.track as TrackSlug)
    : 'class-12';
  const trackCfg = NOTES_TRACKS.find((t) => t.slug === track) ?? NOTES_TRACKS[0];
  const subjects = trackCfg.subjects;
  const subject: SubjectSlug = subjects.includes(params.subject as SubjectSlug)
    ? (params.subject as SubjectSlug)
    : subjects[0];

  const chapters = getManifestChaptersForTrackSubject(track, subject);
  const chapter =
    chapters.find((c) => c.slug === params.chapter) ?? chapters[0];
  const readyMap = getReadyNotesMapForTrackSubject(track, subject);
  const note = chapter ? readyMap.get(chapter.slug) : undefined;

  const cards: SrsCard[] = note
    ? deriveFlashcards(note).map((c, i) => ({ ...c, key: `${note.id}::${i}` }))
    : [];
  const chapterHref = chapter
    ? `/notes/${track}/${subject}/${chapter.slug}`
    : '/notes';

  return (
    <div className="page-container pt-5 pb-8 md:py-12">
      <header className="space-y-3 pb-5 md:pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--text-3)' }}>
          Flashcards · Spaced Repetition
        </p>
        <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl flex items-center gap-3" style={{ color: 'var(--text-1)' }}>
          <Layers className="w-8 h-8 shrink-0" style={{ color: 'var(--brand)' }} />
          Active-recall deck
        </h1>
        <p className="text-sm sm:text-base leading-relaxed max-w-3xl" style={{ color: 'var(--text-2)' }}>
          Pick any chapter — its deck is built from its own formulas, rapid-revision points,
          NCERT traps, memory hooks and important exam questions. Cards you know graduate
          through Leitner boxes (1 → 3 → 7 days) until mastered; shaky ones return tomorrow.
        </p>
      </header>

      <form
        method="get"
        className="surface-card p-4 mt-6 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-end gap-3"
        aria-label="Choose chapter deck"
      >
        <label className="block flex-1 min-w-40">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-3)' }}>Track</span>
          <select name="track" defaultValue={track} className="input-base text-sm">
            {NOTES_TRACKS.map((t) => (
              <option key={t.slug} value={t.slug}>{t.shortTitle}</option>
            ))}
          </select>
        </label>
        <label className="block flex-1 min-w-40">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-3)' }}>Subject</span>
          <select name="subject" defaultValue={subject} className="input-base text-sm">
            {subjects.map((s) => (
              <option key={s} value={s}>{NOTES_SUBJECT_LABELS[s]}</option>
            ))}
          </select>
        </label>
        <label className="block flex-[2] min-w-56">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-3)' }}>Chapter</span>
          <select name="chapter" defaultValue={chapter?.slug ?? ''} className="input-base text-sm">
            {chapters.map((c) => (
              <option key={c.slug} value={c.slug}>
                Ch {c.chapterNumber}: {c.title}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn btn-primary text-xs py-2.5 px-5 shrink-0">
          Load deck
        </button>
      </form>

      <div className="mt-6">
        {note ? (
          <>
            <p className="text-sm mb-4" style={{ color: 'var(--text-2)' }}>
              Deck: <strong style={{ color: 'var(--text-1)' }}>{note.title}</strong>
              {' · '}{cards.length} cards
              {' · '}
              <Link href={chapterHref} className="font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
                open full chapter notes →
              </Link>
            </p>
            <FlashcardsClient cards={cards} chapterTitle={note.title} chapterHref={chapterHref} />
          </>
        ) : (
          <div className="surface-card p-8 text-center text-sm" style={{ color: 'var(--text-3)' }}>
            Notes for this chapter are still being authored — pick another chapter above.
          </div>
        )}
      </div>
    </div>
  );
}
