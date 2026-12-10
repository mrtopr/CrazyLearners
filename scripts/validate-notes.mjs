#!/usr/bin/env node
/**
 * Audits all db/notes/*.json chapter bundles against scripts/notes-manifest.mjs.
 * Verifies completeness, word depth, KaTeX $ delimiter parity, formulas, rapid revision, and FAQs.
 */

import fs from 'fs';
import path from 'path';
import { SUBJECT_BUNDLES } from './notes-manifest.mjs';

const NOTES_DIR = path.join(process.cwd(), 'db', 'notes');

function countDollars(text) {
  const s = String(text || '');
  let c = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '$' && s[i - 1] !== '\\') c++;
  }
  return c;
}

function estimateWords(note) {
  const chunks = [
    note.title,
    note.excerpt,
    note.keyTakeaway,
    ...(note.sections || []).flatMap((s) => [s.heading, ...(s.paragraphs || []), ...(s.bullets || [])]),
    ...(note.formulas || []).flatMap((f) => [f.name, f.variablesAndUnits, f.trapOrCondition]),
    ...(note.rapidRevision || []),
    ...(note.ncertHighlights || []),
    ...(note.faqs || []).flatMap((q) => [q.question, q.answer]),
  ];
  return chunks.join(' ').trim().split(/\s+/).length;
}

function main() {
  const args = process.argv.slice(2);
  const targetBundle = args.includes('--bundle') ? args[args.indexOf('--bundle') + 1] : '';
  const strictAll = args.includes('--strict-all');

  const bundles = targetBundle
    ? SUBJECT_BUNDLES.filter((b) => b.bundleKey === targetBundle)
    : SUBJECT_BUNDLES;

  let totalManifest = 0;
  let totalValid = 0;
  let errors = [];

  for (const b of bundles) {
    totalManifest += b.chapters.length;
    const filePath = path.join(NOTES_DIR, `${b.bundleKey}.json`);
    if (!fs.existsSync(filePath)) {
      if (strictAll || targetBundle) errors.push(`Missing file: db/notes/${b.bundleKey}.json`);
      console.log(`- ${b.bundleKey}: 0/${b.chapters.length} ready`);
      continue;
    }

    const items = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const byId = new Map(items.map((x) => [x.id, x]));
    let bundleOk = 0;

    for (const expected of b.chapters) {
      const actual = byId.get(expected.id);
      if (!actual) {
        if (strictAll || targetBundle) errors.push(`Missing chapter: ${b.bundleKey} Ch.${expected.chapterNumber} (${expected.slug})`);
        continue;
      }

      const words = estimateWords(actual);
      if ((actual.sections || []).length < 4) errors.push(`${actual.id}: <4 sections`);
      // Humanities/English chapters legitimately carry few/no formulas
      // (key terms live in sections/rapid-revision instead).
      const FORMULA_EXEMPT = ['socialscience', 'english', 'history', 'politicalscience', 'geography', 'economics', 'psychology', 'sociology', 'accountancy', 'businessstudies', 'hindi', 'sanskrit'];
      const isIcseBundle = b.bundleKey.includes('icse') || b.bundleKey.startsWith('class-12-isc-') || b.bundleKey.startsWith('class-10-up-') || b.bundleKey.startsWith('class-10-mh-');
      if (!isIcseBundle && !FORMULA_EXEMPT.includes(actual.subjectSlug) && (actual.formulas || []).length < 3) errors.push(`${actual.id}: <3 formulas`);
      if ((actual.rapidRevision || []).length < 5) errors.push(`${actual.id}: <5 rapidRevision items`);
      if ((actual.faqs || []).length < 3) errors.push(`${actual.id}: <3 FAQs`);
      if (words < 550) errors.push(`${actual.id}: thin content (${words} words < 550)`);

      const allText = JSON.stringify(actual);
      if (/\bTODO\b|lorem ipsum|coming soon/i.test(allText)) {
        errors.push(`${actual.id}: contains placeholder text`);
      }

      for (const f of actual.formulas || []) {
        if (countDollars(f.formula) % 2 !== 0) {
          errors.push(`${actual.id}: unbalanced $ in formula ${f.name}`);
        }
      }

      bundleOk++;
      totalValid++;
    }

    console.log(`- ${b.bundleKey}: ${bundleOk}/${b.chapters.length} verified`);
  }

  console.log(`\nTotal Verified: ${totalValid}/${totalManifest}`);
  if (errors.length > 0) {
    console.error('\nValidation errors:');
    errors.forEach((e) => console.error('  ✗ ' + e));
    process.exit(1);
  }
  console.log('✓ All audited chapter notes passed schema, KaTeX, and depth checks!');
}

main();
