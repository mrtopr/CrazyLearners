import type { ChapterNoteEntry } from './chapter-notes';
import type { Flashcard } from '@/app/components/FlashcardDeck';

/**
 * Single source of truth for chapter flashcards, used by both the
 * chapter reader tab and the standalone /flashcards deck.
 * v2 chapters carry hand-authored cards; legacy chapters fall back to
 * cards derived from their own verified content.
 */
export function deriveFlashcards(note: ChapterNoteEntry): Flashcard[] {
  if (note.flashcards && note.flashcards.length > 0) {
    return note.flashcards.map((card) => ({
      front: card.front,
      back: card.back,
      tag: card.tag || 'Recall',
    }));
  }

  const formulaSheetCards: Flashcard[] = (note.formulaSheet ?? [])
    .filter((item) => item.kind === 'formula' || item.kind === 'equation' || item.kind === 'theorem')
    .map((item) => ({
      front: `${item.name} — recall the ${item.kind}`,
      back: [item.expression, item.variables, item.conditions ? `Condition: ${item.conditions}` : '']
        .filter(Boolean)
        .join(' · '),
      tag: item.kind === 'formula' ? 'Formula' : item.kind === 'equation' ? 'Equation' : 'Theorem',
    }));

  return [
    ...(note.formulas ?? []).map((f) => ({
      front: `${f.name} — recall its formula`,
      back: `${f.formula} · ${f.variablesAndUnits} · Trap: ${f.trapOrCondition}`,
      tag: 'Formula',
    })),
    ...formulaSheetCards,
    ...(note.rapidRevision ?? []).map((pt) => ({
      front: 'Rapid recall — complete this point',
      back: pt,
      tag: 'Rapid recall',
    })),
    ...(note.ncertHighlights ?? []).map((hl) => ({
      front: 'NCERT trap — recall the key line',
      back: hl,
      tag: 'NCERT focus',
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
