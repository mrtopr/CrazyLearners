#!/usr/bin/env node
/**
 * Generates CBT full-shift paper files (public/sqp/*.json) for JEE Main 2020
 * from the verified PYQ dataset in data/*.json.
 *
 * Only MCQ questions are included: the dataset stores no answer key for
 * integer-type questions (the 2020 numerical-value questions), and mcqm
 * questions have multiple correct answers, so neither can be scored in
 * the CBT simulator. Generated papers are therefore labelled
 * "(MCQ Section)" in the catalog.
 * Run locally after scripts/export_pyqs.py; output files are committed.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SUBJECTS = ['physics', 'chemistry', 'mathematics'];
const YEAR = 2020;

function stripTags(html) {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function imgSrcs(html) {
  return [...String(html || '').matchAll(/<img[^>]+src="([^"]+)"/gi)].map((m) => m[1]);
}

function slugFor(paperTitle) {
  const m = paperTitle.match(/(\d+)(?:st|nd|rd|th)\s+(\w+).*?\b(Morning|Evening)\b/i);
  if (!m) return null;
  const months = { january: 'jan', february: 'feb', march: 'mar', april: 'apr', may: 'may', june: 'jun', july: 'jul', august: 'aug', september: 'sep', october: 'oct', november: 'nov', december: 'dec' };
  const mon = months[m[2].toLowerCase()] || m[2].toLowerCase().slice(0, 3);
  const shift = m[3].toLowerCase() === 'morning' ? 's1' : 's2';
  return { slug: `jm20-${m[1]}${mon}${shift}`, day: Number(m[1]), mon, shiftLabel: m[3] === 'Morning' ? 'Morning Shift' : 'Evening Shift' };
}

const byPaper = new Map();
for (const subject of SUBJECTS) {
  const questions = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${subject}.json`), 'utf8'));
  for (const q of questions) {
    if (q.year !== YEAR || q.type !== 'mcq') continue;
    if (!Array.isArray(q.options) || q.options.length < 2 || !q.correct?.length) continue;
    if (!byPaper.has(q.paperTitle)) byPaper.set(q.paperTitle, []);
    byPaper.get(q.paperTitle).push(q);
  }
}

const catalogLines = [];
const monthNames = { jan: 'Jan', feb: 'Feb', mar: 'Mar', apr: 'Apr', may: 'May', jun: 'Jun', jul: 'Jul', aug: 'Aug', sep: 'Sep', oct: 'Oct', nov: 'Nov', dec: 'Dec' };
const unparsedTitles = [];
const thinPapers = [];

for (const [paperTitle, qs] of [...byPaper.entries()].sort()) {
  const meta = slugFor(paperTitle);
  if (!meta) { console.warn('skip unparsed title:', paperTitle); unparsedTitles.push(paperTitle); continue; }
  const out = qs.map((q, i) => {
    const qImgs = imgSrcs(q.question);
    const options = {};
    q.options.forEach((o) => {
      const srcs = imgSrcs(o.content);
      const text = stripTags(o.content);
      options[o.id] = srcs.length ? { text: text || null, img_url: srcs[0] } : text;
    });
    const correctIdx = q.options.findIndex((o) => o.id === q.correct[0]);
    return {
      qid: q.id,
      question_number: i + 1,
      question_value: { text: stripTags(q.question), img_url: qImgs[0] || null },
      options,
      type: 'mcq',
      correct_answer: correctIdx,
    };
  });
  fs.writeFileSync(path.join(ROOT, 'public', 'sqp', `${meta.slug}.json`), JSON.stringify(out));
  const title = `JEE Main 2020 — ${meta.day} ${monthNames[meta.mon]} ${meta.shiftLabel.replace(' Shift', '')} (MCQ Section)`;
  catalogLines.push(`  { slug: '${meta.slug}', title: '${title}', exam: 'JEE Main 2020', shiftLabel: '${meta.shiftLabel}', durationMin: 120 },`);
  console.log(meta.slug, out.length, 'questions');
  if (out.length < 30) {
    console.warn(`thin paper (<30 MCQ questions, still generated): ${meta.slug} (${paperTitle}) — ${out.length} questions`);
    thinPapers.push(`${meta.slug} (${paperTitle}): ${out.length}`);
  }
}

fs.writeFileSync(path.join(ROOT, 'scripts', 'sqp-2020-catalog-lines.txt'), catalogLines.join('\n') + '\n');
console.log('papers:', catalogLines.length, '| catalog lines written to scripts/sqp-2020-catalog-lines.txt');
if (unparsedTitles.length) console.warn('unparsed titles skipped:', unparsedTitles.join(' | '));
if (thinPapers.length) console.warn('thin papers generated:', thinPapers.join(' | '));
