#!/usr/bin/env node
/**
 * Validates all db/notes/*.json chapter bundles against scripts/notes-manifest.mjs.
 *
 * Default: legacy v1 chapters get baseline checks; v2 chapters get the full
 * universal A–M structure, subject-component, KaTeX, reading-time and SVG checks.
 * Pass --require-v2 to fail on any un-migrated (v1) chapter in the selected bundle/chapter.
 * Pass --bundle <bundleKey> to validate one bundle.
 * Pass --chapter <chapterId> to validate one chapter (and only its bank entries).
 */

import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';
import { SUBJECT_BUNDLES } from './notes-manifest.mjs';

const NOTES_DIR = path.join(process.cwd(), 'db', 'notes');
const MCQS_PATH = path.join(process.cwd(), 'db', 'chapter-mcqs.json');
const IQS_PATH = path.join(process.cwd(), 'db', 'important-questions.json');

const FORMULA_EXEMPT = [
  'socialscience', 'english', 'history', 'politicalscience', 'geography', 'economics',
  'psychology', 'sociology', 'accountancy', 'businessstudies', 'hindi', 'sanskrit',
];

const CALLOUT_VARIANTS = new Set([
  'important', 'remember', 'exam-tip', 'common-mistake', 'shortcut', 'real-life',
]);
const FORMULA_KINDS = new Set(['formula', 'rule', 'definition', 'theorem', 'equation']);
const BLOCK_TYPES = new Set([
  'text', 'bullets', 'definition', 'formula', 'callout', 'table', 'steps', 'derivation',
  'equation', 'mechanism', 'flow', 'diagram',
]);

function countDollars(text) {
  let c = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '$' && text[i - 1] !== '\\') c++;
  }
  return c;
}

const MATH_RE = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|(?<!\\)\$[^$\n]+?(?<!\\)\$)/g;

function checkKatex(text, where, errors) {
  if (typeof text !== 'string' || !text) return;
  if (countDollars(text) % 2 !== 0) {
    errors.push(`${where}: odd number of unescaped $ delimiters`);
  }
  for (const match of text.matchAll(MATH_RE)) {
    const raw = match[0];
    let expr = raw;
    if (raw.startsWith('$$') && raw.endsWith('$$')) expr = raw.slice(2, -2);
    else if (raw.startsWith('\\[') && raw.endsWith('\\]')) expr = raw.slice(2, -2);
    else if (raw.startsWith('\\(') && raw.endsWith('\\)')) expr = raw.slice(2, -2);
    else if (raw.startsWith('$') && raw.endsWith('$')) expr = raw.slice(1, -1);
    try {
      katex.renderToString(expr.trim(), { throwOnError: true, strict: false });
    } catch (err) {
      errors.push(`${where}: invalid KaTeX ${JSON.stringify(raw.slice(0, 90))} — ${String(err.message).slice(0, 100)}`);
    }
  }
}

/** Walk all authored strings, skipping SVG markup (validated separately). */
function walkStrings(value, visit, keyPath = []) {
  if (typeof value === 'string') {
    visit(value, keyPath);
  } else if (Array.isArray(value)) {
    value.forEach((item, i) => walkStrings(item, visit, [...keyPath, i]));
  } else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (key === 'svg') continue;
      walkStrings(item, visit, [...keyPath, key]);
    }
  }
}

function estimateWords(note) {
  const chunks = [];
  walkStrings(note, (s) => chunks.push(s));
  return chunks.join(' ').trim().split(/\s+/).filter(Boolean).length;
}

function parseReadTime(readTime) {
  const m = /^(\d+)\s*(min|मिनट)$/.exec(String(readTime || '').trim());
  return m ? Number(m[1]) : null;
}

/** Read time target used by v2 notes: ~180 wpm plus 30 seconds per active task. */
function estimateReadMinutes(note, mcqCount = 0, iqCount = 0) {
  const words = estimateWords(note);
  const tasks =
    (note.solvedExamples?.length ?? 0) + mcqCount + iqCount +
    Math.ceil((note.flashcards?.length ?? 0) / 10);
  return Math.max(1, Math.ceil(words / 180 + tasks * 0.5));
}

function checkSvg(svg, where, errors) {
  if (typeof svg !== 'string' || !svg.trim()) {
    errors.push(`${where}: diagram missing svg markup`);
    return;
  }
  if (!/<svg[\s>]/i.test(svg) || !/<\/svg>/i.test(svg)) {
    errors.push(`${where}: diagram svg must contain a complete <svg>…</svg>`);
  }
  if (/<script\b|on\w+\s*=|javascript:/i.test(svg)) {
    errors.push(`${where}: diagram svg contains unsafe markup`);
  }
  if (!/viewBox\s*=/.test(svg)) {
    errors.push(`${where}: diagram svg needs a viewBox for responsive scaling`);
  }
}

function checkTable(table, where, errors) {
  if (!table || !Array.isArray(table.headers) || table.headers.length === 0) {
    errors.push(`${where}: table needs non-empty headers`);
    return;
  }
  if (!Array.isArray(table.rows) || table.rows.length === 0) {
    errors.push(`${where}: table needs at least one row`);
    return;
  }
  table.rows.forEach((row, r) => {
    if (!Array.isArray(row) || row.length !== table.headers.length) {
      errors.push(`${where}: table row ${r + 1} has ${row?.length ?? 0} cells, expected ${table.headers.length}`);
    }
  });
}

function validateBlocks(blocks, where, errors) {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    errors.push(`${where}: needs at least one content block`);
    return;
  }
  blocks.forEach((block, i) => {
    const at = `${where}.blocks[${i}]`;
    if (!block || !BLOCK_TYPES.has(block.type)) {
      errors.push(`${at}: unknown block type ${JSON.stringify(block?.type)}`);
      return;
    }
    switch (block.type) {
      case 'text':
        if (!block.text?.trim()) errors.push(`${at}: empty text block`);
        break;
      case 'bullets':
        if (!Array.isArray(block.items) || block.items.length === 0) errors.push(`${at}: bullets needs items`);
        break;
      case 'definition':
        if (!block.term?.trim() || !block.text?.trim()) errors.push(`${at}: definition needs term and text`);
        break;
      case 'formula':
        if (!block.expression?.trim()) errors.push(`${at}: formula needs expression`);
        break;
      case 'callout':
        if (!CALLOUT_VARIANTS.has(block.variant)) errors.push(`${at}: callout variant ${JSON.stringify(block.variant)} is not allowed`);
        if (!block.text?.trim()) errors.push(`${at}: callout needs text`);
        break;
      case 'equation':
        if (!block.equation?.trim()) errors.push(`${at}: equation needs equation`);
        break;
      case 'steps':
        if (!Array.isArray(block.items) || block.items.length < 2) errors.push(`${at}: steps needs at least 2 items`);
        break;
      case 'derivation':
      case 'mechanism':
        if (!Array.isArray(block.steps) || block.steps.length < 2) errors.push(`${at}: ${block.type} needs at least 2 steps`);
        if (block.type === 'derivation' && !block.result?.trim()) errors.push(`${at}: derivation needs a result`);
        if (!block.title?.trim()) errors.push(`${at}: ${block.type} needs a title`);
        break;
      case 'flow':
        if (!Array.isArray(block.steps) || block.steps.length < 2) errors.push(`${at}: flow needs at least 2 steps`);
        else block.steps.forEach((s, si) => {
          if (!s?.label?.trim()) errors.push(`${at}: flow step ${si + 1} needs a label`);
        });
        break;
      case 'diagram':
        if (!block.title?.trim()) errors.push(`${at}: diagram needs a title`);
        checkSvg(block.svg, at, errors);
        break;
      case 'table':
        checkTable(block, at, errors);
        break;
    }
  });
}

function collectBlockTypes(blocks, out = new Set()) {
  for (const b of blocks || []) if (b?.type) out.add(b.type);
  return out;
}

function validateV2(note, errors, warnings) {
  const at = note.id;
  if (note.schemaVersion !== 2) errors.push(`${at}: v2 chapter must set schemaVersion: 2`);

  // A. Overview
  if (!note.overview?.introduction?.trim()) errors.push(`${at}: v2 overview.introduction is required`);
  if (!Array.isArray(note.overview?.learningObjectives) || note.overview.learningObjectives.length < 3) {
    errors.push(`${at}: v2 overview needs at least 3 learning objectives`);
  }

  // B. Quick summary
  if (!Array.isArray(note.quickSummary) || note.quickSummary.length < 3) {
    errors.push(`${at}: v2 needs at least 3 quickSummary points`);
  }

  // D. Detailed concept notes
  if (!Array.isArray(note.conceptNotes) || note.conceptNotes.length < 4) {
    errors.push(`${at}: v2 needs at least 4 conceptNotes sections`);
  } else {
    note.conceptNotes.forEach((section, i) => {
      if (!section?.heading?.trim()) errors.push(`${at}: conceptNotes[${i}] needs a heading`);
      validateBlocks(section?.blocks, `${at}: conceptNotes[${i}] "${section?.heading || ''}"`, errors);
    });
  }

  // E. Subject-specific components
  if (!Array.isArray(note.subjectComponents) || note.subjectComponents.length < 1) {
    errors.push(`${at}: v2 needs at least 1 subjectComponents entry`);
  } else {
    note.subjectComponents.forEach((component, i) => {
      if (!component?.kind?.trim()) errors.push(`${at}: subjectComponents[${i}] needs a kind`);
      if (!component?.title?.trim()) errors.push(`${at}: subjectComponents[${i}] needs a title`);
      validateBlocks(component?.blocks, `${at}: subjectComponents[${i}] "${component?.title || ''}"`, errors);
    });
  }

  // F. Formula / rules / definitions sheet
  if (!Array.isArray(note.formulaSheet) || note.formulaSheet.length < 3) {
    errors.push(`${at}: v2 formulaSheet needs at least 3 formula/rule/definition/theorem/equation items`);
  } else {
    note.formulaSheet.forEach((item, i) => {
      const where = `${at}: formulaSheet[${i}]`;
      if (!FORMULA_KINDS.has(item?.kind)) errors.push(`${where}: invalid kind ${JSON.stringify(item?.kind)}`);
      if (!item?.name?.trim()) errors.push(`${where}: missing name`);
      if (!item?.expression?.trim()) errors.push(`${where}: missing expression`);
    });
  }

  // G. Solved examples
  if (!Array.isArray(note.solvedExamples) || note.solvedExamples.length < 2) {
    errors.push(`${at}: v2 needs at least 2 solvedExamples`);
  }

  // J. Quick revision
  if (!Array.isArray(note.rapidRevision) || note.rapidRevision.length < 5) {
    errors.push(`${at}: v2 needs at least 5 rapidRevision points`);
  }
  if (!Array.isArray(note.ncertHighlights) || note.ncertHighlights.length < 2) {
    errors.push(`${at}: v2 needs at least 2 ncertHighlights / exam traps`);
  }
  if (!Array.isArray(note.mnemonics) || note.mnemonics.length < 1) {
    errors.push(`${at}: v2 needs at least 1 mnemonic`);
  }

  // K. Flashcards
  if (!Array.isArray(note.flashcards) || note.flashcards.length < 6) {
    errors.push(`${at}: v2 needs at least 6 flashcards`);
  } else {
    const fronts = new Set();
    note.flashcards.forEach((card, i) => {
      if (!card?.front?.trim() || !card?.back?.trim()) errors.push(`${at}: flashcard ${i + 1} needs front and back`);
      if (card?.front && fronts.has(card.front)) warnings.push(`${at}: duplicate flashcard front at ${i + 1}`);
      fronts.add(card?.front);
    });
  }

  // L. FAQs
  if (!Array.isArray(note.faqs) || note.faqs.length < 3) errors.push(`${at}: v2 needs at least 3 FAQs`);

  // M. Checklist
  if (!Array.isArray(note.checklist) || note.checklist.length < 5) {
    errors.push(`${at}: v2 needs at least 5 checklist items`);
  }

  // Word depth + read-time consistency
  const words = estimateWords(note);
  if (words < 800) errors.push(`${at}: thin v2 content (${words} words < 800)`);
  const declared = parseReadTime(note.readTime);
  if (declared === null) errors.push(`${at}: readTime must look like "18 min", got ${JSON.stringify(note.readTime)}`);
  if (!/\d{4}-\d{2}-\d{2}/.test(note.updatedAt || '')) errors.push(`${at}: updatedAt must be an ISO date`);

  // Duplicate detection for rapid revision & FAQs
  const dupCheck = (list, label, key = (x) => x) => {
    const seen = new Set();
    for (const item of list || []) {
      const k = String(key(item)).trim().toLowerCase();
      if (k && seen.has(k)) warnings.push(`${at}: duplicate ${label} entry "${String(key(item)).slice(0, 60)}"`);
      seen.add(k);
    }
  };
  dupCheck(note.rapidRevision, 'rapidRevision');
  dupCheck(note.quickSummary, 'quickSummary');
  dupCheck(note.faqs, 'FAQ question', (f) => f.question);
  dupCheck(note.checklist, 'checklist');

  // Subject-specific expectations
  const blockTypes = new Set();
  for (const s of note.conceptNotes || []) collectBlockTypes(s.blocks, blockTypes);
  for (const c of note.subjectComponents || []) collectBlockTypes(c.blocks, blockTypes);
  const subject = note.subjectSlug;
  const requireType = (type, reason) => {
    if (!blockTypes.has(type)) errors.push(`${at}: ${subject} chapter needs at least one "${type}" block (${reason})`);
  };
  if (subject === 'physics') {
    requireType('derivation', 'show at least one key derivation');
    requireType('diagram', 'include a labelled physics diagram');
  } else if (subject === 'chemistry') {
    if (!blockTypes.has('mechanism') && !blockTypes.has('equation')) {
      errors.push(`${at}: chemistry chapter needs at least one "mechanism" or "equation" block`);
    }
    if (!blockTypes.has('diagram') && !blockTypes.has('table')) {
      errors.push(`${at}: chemistry chapter needs a labelled diagram or comparison table`);
    }
  } else if (subject === 'mathematics') {
    requireType('derivation', 'show at least one derivation/proof');
    requireType('diagram', 'include at least one graph/geometry diagram');
  } else if (subject === 'biology') {
    if (!blockTypes.has('diagram') && !blockTypes.has('flow')) {
      errors.push(`${at}: biology chapter needs a labelled diagram or flowchart`);
    }
    if (!blockTypes.has('table')) {
      errors.push(`${at}: biology chapter needs at least one comparison/classification table`);
    }
  }

  // Read-time needs bank counts; returned to caller for a second pass.
  return { words, declared, tasks: { mcq: 0, iq: 0 } };
}

function validateQuestionBanks(errors, filterIds = null) {
  let checked = 0;
  let mcqErrors = 0;
  let iqErrors = 0;

  const mcqs = JSON.parse(fs.readFileSync(MCQS_PATH, 'utf8'));
  const iqs = JSON.parse(fs.readFileSync(IQS_PATH, 'utf8'));
  const mcqEntries = filterIds ? Object.entries(mcqs).filter(([id]) => filterIds.has(id)) : Object.entries(mcqs);
  const iqEntries = filterIds ? Object.entries(iqs).filter(([id]) => filterIds.has(id)) : Object.entries(iqs);

  for (const [id, arr] of mcqEntries) {
    if (!Array.isArray(arr) || arr.length < 3) {
      errors.push(`MCQ ${id}: expected at least 3 questions`);
      mcqErrors++;
    }
    for (let i = 0; i < (arr || []).length; i++) {
      const q = arr[i];
      checked++;
      const before = errors.length;
      if (!q.question?.trim()) errors.push(`MCQ ${id}[${i}]: missing question`);
      if (!Array.isArray(q.options) || q.options.length !== 4) errors.push(`MCQ ${id}[${i}]: needs 4 options`);
      if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= 4) {
        errors.push(`MCQ ${id}[${i}]: correctIndex out of range`);
      }
      if (!q.explanation?.trim()) errors.push(`MCQ ${id}[${i}]: missing explanation`);
      walkStrings(q, (s, p) => checkKatex(s, `MCQ ${id}[${i}].${p.join('.')}`, errors));
      if (errors.length > before) mcqErrors++;
    }
  }

  for (const [id, arr] of iqEntries) {
    if (!Array.isArray(arr) || arr.length < 4) {
      errors.push(`IQ ${id}: expected at least 4 questions`);
      iqErrors++;
    }
    for (let i = 0; i < (arr || []).length; i++) {
      const q = arr[i];
      checked++;
      const before = errors.length;
      if (!q.question?.trim()) errors.push(`IQ ${id}[${i}]: missing question`);
      if (!q.answer?.trim()) errors.push(`IQ ${id}[${i}]: missing answer`);
      if (!q.marks || q.marks < 1) errors.push(`IQ ${id}[${i}]: invalid marks`);
      if (!q.tag?.trim()) errors.push(`IQ ${id}[${i}]: missing tag`);
      walkStrings(q, (s, p) => checkKatex(s, `IQ ${id}[${i}].${p.join('.')}`, errors));
      if (errors.length > before) iqErrors++;
    }
  }

  return { checked, mcqErrors, iqErrors, mcqChapters: mcqEntries.length, iqChapters: iqEntries.length };
}

function main() {
  const args = process.argv.slice(2);
  const targetBundle = args.includes('--bundle') ? args[args.indexOf('--bundle') + 1] : '';
  const targetChapter = args.includes('--chapter') ? args[args.indexOf('--chapter') + 1] : '';
  const strictAll = args.includes('--strict-all');
  const requireV2 = args.includes('--require-v2');

  if (args.includes('--bundle') && !targetBundle) {
    console.error('--bundle needs a bundle key');
    process.exit(2);
  }
  if (args.includes('--chapter') && !targetChapter) {
    console.error('--chapter needs a chapter id');
    process.exit(2);
  }

  let mcqs = {};
  let iqs = {};
  if (fs.existsSync(MCQS_PATH)) mcqs = JSON.parse(fs.readFileSync(MCQS_PATH, 'utf8'));
  if (fs.existsSync(IQS_PATH)) iqs = JSON.parse(fs.readFileSync(IQS_PATH, 'utf8'));

  const bundles = targetBundle
    ? SUBJECT_BUNDLES.filter((b) => b.bundleKey === targetBundle)
    : SUBJECT_BUNDLES;
  if (targetBundle && bundles.length === 0) {
    console.error(`Unknown bundle: ${targetBundle}`);
    process.exit(2);
  }
  if (targetChapter && !bundles.some((b) => b.chapters.some((c) => c.id === targetChapter))) {
    console.error(`Unknown chapter${targetBundle ? ` in ${targetBundle}` : ''}: ${targetChapter}`);
    process.exit(2);
  }

  let totalManifest = 0;
  let totalValid = 0;
  let v1Count = 0;
  let v2Count = 0;
  const errors = [];
  const warnings = [];
  const selectedIds = new Set();

  for (const b of bundles) {
    const targets = targetChapter ? b.chapters.filter((c) => c.id === targetChapter) : b.chapters;
    if (targets.length === 0) continue;
    targets.forEach((c) => selectedIds.add(c.id));
    totalManifest += targets.length;
    const filePath = path.join(NOTES_DIR, `${b.bundleKey}.json`);
    if (!fs.existsSync(filePath)) {
      if (strictAll || targetBundle || targetChapter) errors.push(`Missing file: db/notes/${b.bundleKey}.json`);
      console.log(`- ${b.bundleKey}: 0/${targets.length} ready`);
      continue;
    }

    const items = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const byId = new Map(items.map((x) => [x.id, x]));
    const seenIds = new Set();
    for (const item of items) {
      if (seenIds.has(item.id)) errors.push(`${item.id}: duplicate chapter id in ${b.bundleKey}`);
      seenIds.add(item.id);
    }
    let bundleOk = 0;
    let bundleV2 = 0;

    for (const expected of targets) {
      const actual = byId.get(expected.id);
      if (!actual) {
        if (strictAll || targetBundle || targetChapter) errors.push(`Missing chapter: ${b.bundleKey} Ch.${expected.chapterNumber} (${expected.slug})`);
        continue;
      }
      const before = errors.length;
      const at = actual.id;
      const isV2 = actual.schemaVersion === 2 || Array.isArray(actual.conceptNotes);

      // Metadata consistency
      if (actual.slug !== expected.slug) errors.push(`${at}: slug mismatch (${actual.slug} vs ${expected.slug})`);
      if (actual.title !== expected.title) errors.push(`${at}: title mismatch (${actual.title} vs ${expected.title})`);
      if (actual.classGrade !== expected.classGrade) errors.push(`${at}: classGrade mismatch`);
      if (actual.subjectSlug !== expected.subjectSlug) errors.push(`${at}: subjectSlug mismatch`);
      if (!actual.excerpt?.trim()) errors.push(`${at}: excerpt is required`);
      if (!actual.keyTakeaway?.trim()) errors.push(`${at}: keyTakeaway is required`);
      if (parseReadTime(actual.readTime) === null) errors.push(`${at}: readTime format invalid (${JSON.stringify(actual.readTime)})`);

      // KaTeX + placeholder checks over every authored string
      walkStrings(actual, (s, p) => checkKatex(s, `${at}.${p.join('.')}`, errors));
      const allText = JSON.stringify(actual).replace(/\\n/g, ' ');
      if (/\bTODO\b|lorem ipsum|coming soon|placeholder text/i.test(allText)) {
        errors.push(`${at}: contains placeholder text`);
      }

      const words = estimateWords(actual);
      if (isV2) {
        const result = validateV2(actual, errors, warnings);
        const mcqCount = mcqs[at]?.length ?? 0;
        const iqCount = iqs[at]?.length ?? 0;
        const expectedMinutes = estimateReadMinutes({ ...actual, solvedExamples: actual.solvedExamples }, mcqCount, iqCount);
        if (result.declared !== null && Math.abs(result.declared - expectedMinutes) > 3) {
          errors.push(`${at}: readTime ${result.declared} min is off from content estimate ${expectedMinutes} min`);
        }
        bundleV2++;
        v2Count++;
      } else {
        v1Count++;
        if (requireV2) errors.push(`${at}: legacy v1 chapter found but --require-v2 is set`);
        const isIcseBundle =
          b.bundleKey.includes('icse') || b.bundleKey.startsWith('class-12-isc-') ||
          b.bundleKey.startsWith('class-10-up-') || b.bundleKey.startsWith('class-10-mh-');
        if ((actual.sections || []).length < 4) errors.push(`${at}: legacy chapter needs >=4 sections`);
        if (!isIcseBundle && !FORMULA_EXEMPT.includes(actual.subjectSlug) && (actual.formulas || []).length < 3) {
          errors.push(`${at}: legacy chapter needs >=3 formulas`);
        }
        if ((actual.rapidRevision || []).length < 5) errors.push(`${at}: legacy chapter needs >=5 rapidRevision items`);
        if ((actual.faqs || []).length < 3) errors.push(`${at}: legacy chapter needs >=3 FAQs`);
        if (words < 550) errors.push(`${at}: legacy thin content (${words} words < 550)`);
        for (const section of actual.sections || []) {
          if (section.table) checkTable(section.table, `${at}: section "${section.heading}"`, errors);
        }
      }

      // Bank availability for every published chapter
      if (!Array.isArray(mcqs[at]) || mcqs[at].length === 0) errors.push(`${at}: missing MCQs in db/chapter-mcqs.json`);
      if (!Array.isArray(iqs[at]) || iqs[at].length === 0) errors.push(`${at}: missing important questions in db/important-questions.json`);

      if (errors.length === before) {
        bundleOk++;
        totalValid++;
      }
    }

    console.log(`- ${b.bundleKey}: ${bundleOk}/${targets.length} valid (${bundleV2} v2)`);
  }

  console.log(`\nChapters valid: ${totalValid}/${totalManifest} (v2: ${v2Count}, legacy v1: ${v1Count})`);

  const isFullRun = !targetBundle && !targetChapter;
  const bankBefore = errors.length;
  const bankReport = validateQuestionBanks(errors, isFullRun ? null : selectedIds);
  const bankErrorCount = errors.length - bankBefore;
  console.log(
    `Question banks checked: ${bankReport.checked} items across ${bankReport.mcqChapters} MCQ chapters / ${bankReport.iqChapters} important-question chapters (${bankErrorCount} issues)`,
  );

  if (warnings.length > 0) {
    console.log(`\nWarnings (${warnings.length}):`);
    warnings.slice(0, 40).forEach((w) => console.warn(`  ! ${w}`));
    if (warnings.length > 40) console.warn(`  ! … ${warnings.length - 40} more warnings`);
  }

  if (errors.length > 0) {
    console.error(`\nValidation errors (${errors.length}):`);
    errors.slice(0, 80).forEach((e) => console.error(`  ✗ ${e}`));
    if (errors.length > 80) console.error(`  ✗ … ${errors.length - 80} more errors`);
    process.exit(1);
  }

  console.log('\n✓ All audited chapter notes passed the checks.');
}

main();
