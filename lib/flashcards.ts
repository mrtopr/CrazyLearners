import type { ChapterNoteEntry } from './chapter-notes';
import type { Flashcard } from '@/app/components/FlashcardDeck';

/**
 * Single source of truth for chapter flashcards, used by both the
 * chapter reader tab and the standalone /flashcards deck.
 * Built only from the chapter's own verified content.
 */
export function deriveFlashcards(note: ChapterNoteEntry): Flashcard[] {
  return [
    ...note.formulas.map((f) => ({
      front: `${f.name} — recall its formula`,
      back: `${f.formula} · ${f.variablesAndUnits} · Trap: ${f.trapOrCondition}`,
      tag: 'Formula',
    })),
    ...note.rapidRevision.map((pt) => ({
      front: 'Rapid recall — complete this point',
      back: pt,
      tag: 'Rapid recall',
    })),
    ...(note.ncertHighlights ?? []).map((hl) => ({
      front: 'NCERT trap — recall the key line',
      back: hl,
      tag: 'NCERT trap',
    })),
    ...(note.mnemonics ?? []).map((m) => ({
      front: 'Memory hook — recall it',
      back: m,
      tag: 'Memory hook',
    })),
    ...(note.importantQuestions ?? []).map((q) => ({
      front: q.question,
      back: q.answer,
      tag: 'Exam favourite',
    })),
  ];
}
