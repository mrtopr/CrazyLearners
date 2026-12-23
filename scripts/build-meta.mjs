// Rebuilds the metadata files used by Practice (PYQs):
//   public/pyq-data/meta.json      — all subjects, both exams
//   public/pyq-data/meta-jee.json  — JEE-only question bank (Physics, Chemistry, Mathematics)
//   public/pyq-data/meta-neet.json — NEET-only question bank (Physics, Chemistry, Biology)
//
// The base question banks are generated into `data/` by
// `python scripts/export_pyqs.py`; NEET add-on banks live committed under
// `public/pyq-data/*.neet-addon.json`. The merge + dedupe mirrors
// `mergeUnique` in lib/dataset.ts so metadata counts match /api/questions.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SUBJECTS = [
  { id: 'physics', name: 'Physics' },
  { id: 'chemistry', name: 'Chemistry' },
  { id: 'mathematics', name: 'Mathematics' },
  { id: 'biology', name: 'Biology' },
];

const SUBJECTS_BY_EXAM = {
  all: ['physics', 'chemistry', 'mathematics', 'biology'],
  jee: ['physics', 'chemistry', 'mathematics'],
  neet: ['physics', 'chemistry', 'biology'],
};

const ADDON_SUFFIXES = ['.addon.json', '.neet-addon.json'];

function normalizeText(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function fingerprint(question) {
  const opts = (question.options || []).map((option) => normalizeText(option.content)).join('|');
  return `${normalizeText(question.question)}__${opts}__${(question.correct || []).join(',').toUpperCase()}`;
}

function mergeUnique(base, extra) {
  const seen = new Set();
  const out = [];
  for (const question of [...base, ...extra]) {
    if (!question || !question.question) continue;
    const id = String(question.id || '').trim();
    // Mirror lib/dataset.ts: keep questions that share an id across chapters.
    const key = id ? `id:${id}::${fingerprint(question)}` : `fp:${fingerprint(question)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(question);
  }
  return out;
}

function matchesExamTrack(examValue, track) {
  const value = String(examValue || '').trim().toLowerCase();
  if (!value) return false;
  if (track === 'jee') {
    return value === 'jee' || value.startsWith('jee-') || value.startsWith('jee ');
  }
  return value === 'neet' || value.startsWith('neet-') || value.startsWith('neet ');
}

function prettyName(slug) {
  return String(slug || 'Uncategorised')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function firstExisting(paths) {
  return paths.find((candidate) => fs.existsSync(candidate)) || null;
}

/** Loads a bank the same way lib/dataset.ts `getQuestions` does: base + add-ons, deduped. */
function loadQuestions(root, subjectId) {
  let questions = [];
  const basePath = firstExisting([
    path.join(root, 'data', `${subjectId}.json`),
    path.join(root, 'public', 'pyq-data', `${subjectId}.json`),
  ]);
  if (basePath) {
    const parsed = JSON.parse(fs.readFileSync(basePath, 'utf8'));
    if (Array.isArray(parsed)) questions = parsed;
  }

  const addons = [];
  for (const suffix of ADDON_SUFFIXES) {
    const addonPath = firstExisting([
      path.join(root, 'data', `${subjectId}${suffix}`),
      path.join(root, 'public', 'pyq-data', `${subjectId}${suffix}`),
    ]);
    if (!addonPath) continue;
    const parsed = JSON.parse(fs.readFileSync(addonPath, 'utf8'));
    if (Array.isArray(parsed)) addons.push(...parsed);
  }

  return addons.length > 0 ? mergeUnique(questions, addons) : questions;
}

function buildMeta(root, banks, track) {
  const subjectIds = SUBJECTS_BY_EXAM[track];
  const subjects = [];
  const allQuestions = [];

  for (const subjectId of subjectIds) {
    const subject = SUBJECTS.find((item) => item.id === subjectId);
    const source = banks[subjectId].filter((question) =>
      track === 'all' ? true : matchesExamTrack(question.exam, track),
    );
    if (source.length === 0) continue;
    allQuestions.push(...source);

    const chapterMap = new Map();
    const topicCounts = new Map();
    for (const question of source) {
      const chapterId = question.chapter || 'uncategorised';
      let chapter = chapterMap.get(chapterId);
      if (!chapter) {
        chapter = { id: chapterId, name: prettyName(chapterId), count: 0, topics: new Set() };
        chapterMap.set(chapterId, chapter);
      }
      chapter.count += 1;
      if (question.topic) {
        chapter.topics.add(question.topic);
        topicCounts.set(question.topic, (topicCounts.get(question.topic) || 0) + 1);
      }
    }

    const chapters = [...chapterMap.values()]
      .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id))
      .map((chapter) => ({
        id: chapter.id,
        name: chapter.name,
        count: chapter.count,
        topics: [...chapter.topics].sort((a, b) => a.localeCompare(b)),
      }));

    subjects.push({
      id: subject.id,
      name: subject.name,
      count: source.length,
      chapters,
      topicCounts: Object.fromEntries(
        [...topicCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
      ),
    });
  }

  const years = [
    ...new Set(
      allQuestions
        .map((question) => Number(question.year))
        .filter((year) => Number.isFinite(year) && year > 0),
    ),
  ].sort((a, b) => a - b);
  const difficulties = [...new Set(allQuestions.map((question) => question.difficulty).filter(Boolean))].sort();
  const types = [...new Set(allQuestions.map((question) => question.type).filter(Boolean))].sort();

  return {
    generatedAt: new Date().toISOString(),
    source: 'CrazyLearners combined PYQ dataset (JEE Main + NEET)',
    sourceUrl: 'https://github.com/HostServer001/jee_mains_pyqs_data_base',
    total: allQuestions.length,
    years,
    difficulties,
    types,
    subjects,
  };
}

export function buildMetaFiles(root = ROOT) {
  const banks = {};
  for (const subject of SUBJECTS) {
    banks[subject.id] = loadQuestions(root, subject.id);
  }

  const targetDir = path.join(root, 'public', 'pyq-data');
  fs.mkdirSync(targetDir, { recursive: true });

  const outputs = {
    'meta.json': buildMeta(root, banks, 'all'),
    'meta-jee.json': buildMeta(root, banks, 'jee'),
    'meta-neet.json': buildMeta(root, banks, 'neet'),
  };

  for (const [name, meta] of Object.entries(outputs)) {
    fs.writeFileSync(path.join(targetDir, name), JSON.stringify(meta), 'utf8');
  }

  return outputs;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const outputs = buildMetaFiles();
  for (const [name, meta] of Object.entries(outputs)) {
    console.log(
      `[build-meta] ${name}: ${meta.total} questions · ` +
        meta.subjects.map((subject) => `${subject.id}:${subject.count}`).join(', '),
    );
  }
}
