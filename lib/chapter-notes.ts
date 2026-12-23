import fs from 'fs';
import path from 'path';
import { TRACK_CONFIG, SUBJECT_BUNDLES, SUBJECT_LABELS, getAllManifestChapters } from '@/scripts/notes-manifest.mjs';
// Statically imported so it is bundled into server output on every
// platform (fs-read JSON would need explicit tracing on Vercel).
import importantQuestionsJson from '../db/important-questions.json';
import chapterMcqsJson from '../db/chapter-mcqs.json';

export type TrackSlug = 'class-9' | 'class-10' | 'class-11' | 'class-12' | 'jee' | 'neet' | 'icse' | 'isc' | 'upboard' | 'mhboard';
export type SubjectSlug =
  | 'science'
  | 'mathematics'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'socialscience'
  | 'english'
  | 'history'
  | 'politicalscience'
  | 'geography'
  | 'economics'
  | 'psychology'
  | 'sociology'
  | 'accountancy'
  | 'businessstudies'
  | 'hindi'
  | 'sanskrit';

export interface ChapterTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface ChapterNoteSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: ChapterTable;
  callout?: string;
}

export interface ChapterFormulaItem {
  name: string;
  formula: string;
  variablesAndUnits: string;
  trapOrCondition: string;
}

export interface ChapterSolvedExample {
  title: string;
  problem: string;
  solutionSteps: string[];
  finalAnswer: string;
}

export interface ChapterFAQ {
  question: string;
  answer: string;
}

/* ------------------------------------------------------------------ */
/* Notes schema v2 — universal chapter structure (A–M).                */
/* Legacy fields remain supported so all 577 existing chapters render  */
/* unchanged while they are migrated chapter by chapter.               */
/* ------------------------------------------------------------------ */

export type CalloutVariant =
  | 'important'
  | 'remember'
  | 'exam-tip'
  | 'common-mistake'
  | 'shortcut'
  | 'real-life';

export type NoteBlock =
  | { type: 'text'; text: string }
  | { type: 'bullets'; items: string[]; ordered?: boolean }
  | { type: 'definition'; term: string; text: string }
  | { type: 'formula'; name?: string; expression: string; note?: string }
  | { type: 'callout'; variant: CalloutVariant; title?: string; text: string }
  | { type: 'table'; caption?: string; headers: string[]; rows: string[][] }
  | { type: 'steps'; title?: string; items: string[] }
  | { type: 'derivation'; title: string; steps: string[]; result: string }
  | { type: 'equation'; equation: string; condition?: string; note?: string }
  | { type: 'mechanism'; title: string; steps: string[]; note?: string }
  | { type: 'flow'; title?: string; steps: { label: string; detail?: string }[]; caption?: string }
  | { type: 'diagram'; title: string; svg: string; caption?: string };

export interface ConceptSectionV2 {
  heading: string;
  blocks: NoteBlock[];
}

export interface SubjectComponentV2 {
  /** Short category label, e.g. "Derivation", "Mechanism", "Labelled diagram", "Proforma", "Timeline". */
  kind: string;
  title: string;
  blocks: NoteBlock[];
}

export type FormulaSheetKind = 'formula' | 'rule' | 'definition' | 'theorem' | 'equation';

export interface FormulaSheetItemV2 {
  kind: FormulaSheetKind;
  name: string;
  /** Display expression using the site's $...$ KaTeX syntax. */
  expression: string;
  variables?: string;
  conditions?: string;
  examNote?: string;
}

export interface ChapterOverviewV2 {
  introduction: string;
  learningObjectives: string[];
  prerequisites?: string[];
  examRelevance?: string[];
}

export interface FlashcardV2 {
  front: string;
  back: string;
  tag?: string;
}

export interface ImportantQuestion {
  question: string;
  answer: string;
  marks: number;
  tag: string;
}

const IMPORTANT_QUESTIONS_MAP = importantQuestionsJson as Record<string, ImportantQuestion[]>;

export interface ChapterMcq {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  tag: string;
}

const CHAPTER_MCQS_MAP = chapterMcqsJson as Record<string, ChapterMcq[]>;

export interface AdditionalPdfLink {
  label: string;
  readerHref: string;
  externalUrl?: string;
}

export interface ManifestChapterMeta {
  bundleKey: string;
  id: string;
  slug: string;
  classGrade: 9 | 10 | 11 | 12;
  subjectSlug: SubjectSlug;
  subject: string;
  chapterNumber: number;
  title: string;
  weightage: 'High' | 'Medium' | 'Foundation';
  examTags: string[];
  ncertBookCode: string | null;
  ncertChNum: number | null;
  additionalPdfs: AdditionalPdfLink[];
}

export interface ChapterNoteEntry extends ManifestChapterMeta {
  /** 2 = universal typed-block schema. Legacy entries omit it (treated as v1). */
  schemaVersion?: number;
  excerpt: string;
  readTime: string;
  keyTakeaway: string;
  /* Legacy v1 fields (still authored for un-migrated chapters). */
  sections?: ChapterNoteSection[];
  formulas?: ChapterFormulaItem[];
  solvedExamples: ChapterSolvedExample[];
  rapidRevision: string[];
  mnemonics?: string[];
  ncertHighlights?: string[];
  faqs: ChapterFAQ[];
  updatedAt: string;
  /* Universal schema v2 fields (A–M structure). */
  overview?: ChapterOverviewV2;
  quickSummary?: string[];
  conceptNotes?: ConceptSectionV2[];
  subjectComponents?: SubjectComponentV2[];
  formulaSheet?: FormulaSheetItemV2[];
  flashcards?: FlashcardV2[];
  checklist?: string[];
  /** Exam-pattern questions with worked answers (from db/important-questions.json). */
  importantQuestions?: ImportantQuestion[];
  /** JEE/NEET-pattern MCQs with options + explanations (from db/chapter-mcqs.json). */
  mcqs?: ChapterMcq[];
}

/** True when a chapter uses the universal v2 structure and has at least one concept section. */
export function isV2Note(note: ChapterNoteEntry): boolean {
  return Array.isArray(note.conceptNotes) && note.conceptNotes.length > 0;
}

export interface TrackConfigItem {
  slug: TrackSlug;
  title: string;
  shortTitle: string;
  description: string;
  subjects: SubjectSlug[];
}

export const NOTES_TRACKS = TRACK_CONFIG as TrackConfigItem[];
export const NOTES_SUBJECT_LABELS = SUBJECT_LABELS as unknown as Record<SubjectSlug, string>;

const NOTES_DIR = path.join(process.cwd(), 'db', 'notes');
const BUNDLE_CACHE = new Map<string, ChapterNoteEntry[]>();
let CACHED_STATS: { totalManifest: number; readyCount: number; readyIds: Set<string> } | null = null;

function readBundleFile(bundleKey: string): ChapterNoteEntry[] {
  const cached = BUNDLE_CACHE.get(bundleKey);
  if (cached) return cached;
  try {
    const filePath = path.join(NOTES_DIR, `${bundleKey}.json`);
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    const arr = Array.isArray(parsed) ? (parsed as ChapterNoteEntry[]) : [];
    BUNDLE_CACHE.set(bundleKey, arr);
    return arr;
  } catch {
    return [];
  }
}

export function getAllManifestChapterList(): ManifestChapterMeta[] {
  return getAllManifestChapters() as ManifestChapterMeta[];
}

export function getTrackConfig(track: string): TrackConfigItem | undefined {
  return NOTES_TRACKS.find((t) => t.slug === track);
}

export function getManifestChaptersForTrackSubject(track: string, subject: string): ManifestChapterMeta[] {
  const bundles = SUBJECT_BUNDLES as Array<{
    bundleKey: string;
    classGrade: 9 | 10 | 11 | 12;
    subjectSlug: SubjectSlug;
    chapters: ManifestChapterMeta[];
  }>;

  if (track === 'jee') {
    if (!['physics', 'chemistry', 'mathematics'].includes(subject)) return [];
    return bundles
      .filter((b) => (b.classGrade === 11 || b.classGrade === 12) && b.subjectSlug === subject)
      .flatMap((b) => b.chapters)
      .filter((ch) => ch.examTags.some((t) => t.includes('JEE')));
  }

  if (track === 'neet') {
    if (!['biology', 'chemistry', 'physics'].includes(subject)) return [];
    return bundles
      .filter((b) => (b.classGrade === 11 || b.classGrade === 12) && b.subjectSlug === subject)
      .flatMap((b) => b.chapters)
      .filter((ch) => ch.examTags.some((t) => t.includes('NEET')));
  }

  if (track === 'upboard') {
    if (subject === 'science') {
      const core = bundles.find((b) => b.bundleKey === 'class-10-science')?.chapters ?? [];
      const delta = bundles
        .filter((b) => b.bundleKey.startsWith('class-10-up-') && b.subjectSlug === subject)
        .flatMap((b) => b.chapters);
      return [...core, ...delta].sort((x, y) => x.chapterNumber - y.chapterNumber);
    }
    if (subject === 'mathematics') {
      return bundles.find((b) => b.bundleKey === 'class-10-mathematics')?.chapters ?? [];
    }
    if (subject === 'hindi') {
      return bundles
        .filter((b) => b.bundleKey.startsWith('class-10-up-') && b.subjectSlug === subject)
        .flatMap((b) => b.chapters)
        .sort((x, y) => x.chapterNumber - y.chapterNumber);
    }
    return [];
  }

  if (track === 'mhboard') {
    return bundles
      .filter((b) => b.bundleKey.startsWith('class-10-mh-') && b.subjectSlug === subject)
      .flatMap((b) => b.chapters)
      .sort((x, y) => x.chapterNumber - y.chapterNumber);
  }

  if (track === 'icse') {
    return bundles
      .filter((b) => b.bundleKey.startsWith('class-10-icse-') && b.subjectSlug === subject)
      .flatMap((b) => b.chapters)
      .sort((x, y) => x.chapterNumber - y.chapterNumber);
  }

  if (track === 'isc') {
    const core = bundles.find((b) => b.bundleKey === `class-12-${subject}`)?.chapters ?? [];
    const delta = bundles
      .filter((b) => b.bundleKey.startsWith('class-12-isc-') && b.subjectSlug === subject)
      .flatMap((b) => b.chapters);
    return [...core, ...delta].sort((x, y) => x.chapterNumber - y.chapterNumber);
  }

  const gradeNum = Number(track.replace('class-', ''));
  if (![9, 10, 11, 12].includes(gradeNum)) return [];
  const bundle = bundles.find((b) => b.classGrade === gradeNum && b.subjectSlug === subject);
  return bundle ? bundle.chapters : [];
}

export function getReadyNotesMapForTrackSubject(track: string, subject: string): Map<string, ChapterNoteEntry> {
  const manifestList = getManifestChaptersForTrackSubject(track, subject);
  const bundleKeys = [...new Set(manifestList.map((m) => m.bundleKey))];
  const map = new Map<string, ChapterNoteEntry>();

  for (const key of bundleKeys) {
    for (const note of readBundleFile(key)) {
      if (note?.slug) {
        map.set(note.slug, {
          ...note,
          importantQuestions: IMPORTANT_QUESTIONS_MAP[note.id] ?? [],
          mcqs: CHAPTER_MCQS_MAP[note.id] ?? [],
        });
      }
    }
  }
  return map;
}

export function getChapterNote(
  track: string,
  subject: string,
  chapterSlug: string
): { meta: ManifestChapterMeta; note: ChapterNoteEntry | null } | null {
  const list = getManifestChaptersForTrackSubject(track, subject);
  const meta = list.find((c) => c.slug === chapterSlug);
  if (!meta) return null;

  const readyMap = getReadyNotesMapForTrackSubject(track, subject);
  return { meta, note: readyMap.get(meta.slug) || null };
}

export function getCanonicalChapterPath(meta: ManifestChapterMeta): string {
  // ICSE/ISC/UP/MH bundles live on their own tracks — their chapters are
  // not reachable under the plain class-{grade} route (the grade track
  // resolves to the first matching CBSE bundle), so canonicalise them to
  // their track URLs to keep sitemap/metadata free of dead duplicates.
  if (meta.bundleKey.startsWith('class-10-icse-')) return `/notes/icse/${meta.subjectSlug}/${meta.slug}`;
  if (meta.bundleKey.startsWith('class-12-isc-')) return `/notes/isc/${meta.subjectSlug}/${meta.slug}`;
  if (meta.bundleKey.startsWith('class-10-up-')) return `/notes/upboard/${meta.subjectSlug}/${meta.slug}`;
  if (meta.bundleKey.startsWith('class-10-mh-')) return `/notes/mhboard/${meta.subjectSlug}/${meta.slug}`;
  return `/notes/class-${meta.classGrade}/${meta.subjectSlug}/${meta.slug}`;
}

export function getNotesCoverageStats() {
  if (CACHED_STATS) return CACHED_STATS;
  const allMeta = getAllManifestChapterList();
  const bundleKeys = [...new Set(allMeta.map((m) => m.bundleKey))];
  let readyCount = 0;
  const readySlugs = new Set<string>();

  for (const key of bundleKeys) {
    for (const entry of readBundleFile(key)) {
      if (entry?.id) {
        readyCount++;
        readySlugs.add(entry.id);
      }
    }
  }

  CACHED_STATS = {
    totalManifest: allMeta.length,
    readyCount,
    readyIds: readySlugs,
  };
  return CACHED_STATS;
}

export function getAllPublishedChapterUrls(): { url: string; classGrade: number; subject: string; title: string }[] {
  const allMeta = getAllManifestChapterList();
  const { readyIds } = getNotesCoverageStats();
  return allMeta
    .filter((m) => readyIds.has(m.id))
    .map((m) => ({
      url: getCanonicalChapterPath(m),
      classGrade: m.classGrade,
      subject: m.subject,
      title: m.title,
    }));
}

export function getStaticTrackParams(): { track: string }[] {
  return NOTES_TRACKS.map((t) => ({ track: t.slug }));
}

export function getStaticTrackSubjectParams(): { track: string; subject: string }[] {
  return NOTES_TRACKS.flatMap((t) => t.subjects.map((subject) => ({ track: t.slug, subject })));
}

export function getStaticChapterParams(): { track: string; subject: string; chapterSlug: string }[] {
  const out: { track: string; subject: string; chapterSlug: string }[] = [];
  for (const t of NOTES_TRACKS) {
    for (const s of t.subjects) {
      for (const ch of getManifestChaptersForTrackSubject(t.slug, s)) {
        out.push({ track: t.slug, subject: s, chapterSlug: ch.slug });
      }
    }
  }
  return out;
}
