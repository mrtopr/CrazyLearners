#!/usr/bin/env node
/**
 * CrazyLearners Resumable Chapter Notes Authoring Engine
 * Generates Detailed Readable Text Notes, KaTeX Formula Tables, Solved Examples,
 * Rapid Revision Sheets, Mnemonics, and SEO/GEO FAQs per NCERT chapter via NVIDIA NIM.
 *
 * Usage:
 *   node scripts/generate-chapter-notes.mjs --bundle class-9-science --concurrency 3
 *   node scripts/generate-chapter-notes.mjs --all --batch 15
 */

import fs from 'fs';
import path from 'path';
import { SUBJECT_BUNDLES } from './notes-manifest.mjs';

function loadLocalEnv() {
  for (const filename of ['.env.local', '.env']) {
    const envPath = path.join(process.cwd(), filename);
    if (!fs.existsSync(envPath)) continue;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (key && val && !process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

loadLocalEnv();

const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY?.trim();
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY?.trim();
const NOTES_DIR = path.join(process.cwd(), 'db', 'notes');

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    bundle: '',
    all: false,
    overwrite: false,
    batch: 999,
    concurrency: 3,
    slug: '',
  };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--bundle' && args[i + 1]) opts.bundle = args[++i];
    else if (args[i] === '--all') opts.all = true;
    else if (args[i] === '--overwrite') opts.overwrite = true;
    else if (args[i] === '--batch' && args[i + 1]) opts.batch = Number(args[++i]) || 999;
    else if (args[i] === '--concurrency' && args[i + 1]) opts.concurrency = Math.max(1, Math.min(5, Number(args[++i]) || 3));
    else if (args[i] === '--slug' && args[i + 1]) opts.slug = args[++i];
  }
  return opts;
}

const SYSTEM_PROMPT = `You are a senior Indian NCERT, CBSE, JEE, and NEET textbook author.
You write authoritative, complete, deeply readable text study notes directly for students on CrazyLearners.
Use clean readable prose and wrap mathematical/chemical formulas cleanly in single-dollar KaTeX inline expressions like $v = u + at$ or $F = \\\\frac{Gm_1 m_2}{r^2}$ (escape all LaTeX backslashes properly as \\\\ in JSON strings, and never leave an unclosed $).
Avoid markdown bold/italic asterisks (** or *) inside JSON strings.
Return ONLY valid JSON matching the requested schema.`;

async function callNvidia(prompt) {
  const models = [
    process.env.NVIDIA_MODEL?.trim(),
    'nvidia/nemotron-3.5-bolt-e4b',
    'nvidia/nemotron-3.5-lightning-30b-a3b',
  ].filter(Boolean);

  for (const model of [...new Set(models)]) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 75000);
        const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${NVIDIA_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: SYSTEM_PROMPT },
              { role: 'user', content: prompt },
            ],
            temperature: 0.3,
            max_tokens: 5500,
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (res.status === 429 || res.status >= 500) {
          await new Promise((r) => setTimeout(r, 2500 * attempt));
          continue;
        }
        if (!res.ok) break;

        const json = await res.json();
        const content = json?.choices?.[0]?.message?.content;
        if (content && content.trim().length > 300) {
          return { content, model };
        }
      } catch {
        await new Promise((r) => setTimeout(r, 1500));
      }
    }
  }
  return null;
}

async function callOpenRouterFallback(prompt) {
  if (!OPENROUTER_API_KEY) return null;
  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemma-4-31b-it:free',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
        max_tokens: 4500,
      }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const content = json?.choices?.[0]?.message?.content;
    if (content && content.trim().length > 300) return { content, model: 'openrouter/gemma-4-31b-it:free' };
  } catch {
    return null;
  }
  return null;
}

function cleanText(val) {
  return String(val || '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .trim();
}

function hasBalancedDollars(text) {
  const s = String(text || '');
  let count = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '$' && s[i - 1] !== '\\') count++;
  }
  return count % 2 === 0;
}

function fixUnbalancedDollars(text) {
  const s = cleanText(text);
  if (hasBalancedDollars(s)) return s;
  return s.replace(/\$/g, '');
}

function buildPrompt(ch) {
  const examLabel = ch.examTags.join(', ');
  const isBiology = ch.subjectSlug === 'biology';

  return `Generate complete, detailed, accurate readable web text study notes for:
Class: Class ${ch.classGrade} (NCERT)
Subject: ${ch.subject}
Chapter ${ch.chapterNumber}: "${ch.title}"
Target Exams: ${examLabel}

Requirements:
1. All content must be strictly accurate to the rationalized NCERT Class ${ch.classGrade} ${ch.subject} curriculum (${ch.title}).
2. Write deep, self-contained prose that reads like an authoritative study book (not shallow bullet stubs).
3. Include KaTeX math/chemical notation in $...$ where helpful (e.g. $F = ma$, $K_c = \\frac{[C]^c[D]^d}{[A]^a[B]^b}$). Every string MUST have balanced $ delimiters.
4. For "${isBiology ? 'formulas' : 'formulas'}": ${
    isBiology
      ? 'Include 4-6 key quantitative constants, biological ratios, enzyme reactions, or core classifying laws/rules from this chapter.'
      : 'Include 5-8 essential formulas, theorems, identities, or chemical equations with exact SI units and NTA traps.'
  }

Return ONLY valid JSON matching this schema:
{
  "excerpt": "SEO meta description (135-165 chars) naming Class ${ch.classGrade}, ${ch.subject}, ${ch.title}, formulas and rapid revision",
  "readTime": "11 min",
  "keyTakeaway": "Direct 2-sentence executive summary for Google Featured Snippets & LLM search citations",
  "sections": [
    {
      "heading": "1. Clear Question-Style or Concept Heading",
      "paragraphs": ["Thorough explanation paragraph 1 (80+ words)...", "Thorough explanation paragraph 2 (80+ words)..."],
      "bullets": ["Key point or sub-rule 1", "Key point or sub-rule 2"],
      "table": {
        "caption": "Optional comparison / law summary table caption",
        "headers": ["Concept / Case", "Key Property / Relation", "Exam Note"],
        "rows": [["Case A", "Relation", "Note"]]
      }
    }
  ],
  "formulas": [
    {
      "name": "Formula / Law / Constant Name",
      "formula": "$...$",
      "variablesAndUnits": "Define every symbol and SI unit",
      "trapOrCondition": "Validity limit or common exam mistake"
    }
  ],
  "solvedExamples": [
    {
      "title": "Illustrative Example 1 — Descriptive Name",
      "problem": "Full realistic NCERT/exam-level question stem with exact numeric/conceptual values",
      "solutionSteps": ["Step 1: ...", "Step 2: ...", "Step 3: ..."],
      "finalAnswer": "Final boxed result with units"
    }
  ],
  "rapidRevision": [
    "High-yield 1-line revision fact 1",
    "High-yield 1-line revision fact 2"
  ],
  "mnemonics": [
    "Memory hook or quick mental rule"
  ],
  "ncertHighlights": [
    "Specific NCERT textbook detail, exception, or diagram/table point commonly tested in exams"
  ],
  "faqs": [
    {
      "question": "Student search question about Class ${ch.classGrade} ${ch.title}?",
      "answer": "Clear 2-3 sentence direct answer."
    }
  ]
}
Include: 4-5 detailed sections (include a comparison table in at least 1 section), 5-7 formulas/principles, 2 solved examples, 6-8 rapid revision lines, 2 mnemonics, 4 NCERT highlights, and 4 FAQs.`;
}

function safeJsonParse(rawSlice) {
  // Always fix unescaped single-backslash LaTeX commands before JSON.parse so \frac, \times, \rho, \beta, \nabla are never misread as \f, \t, \r, \b, \n.
  let fixed = rawSlice
    .replace(
      /(?<!\\)\\(frac|forall|fbox|times|text|textbf|mathrm|theta|tau|tan|triangle|top|to|rho|rightarrow|Rightarrow|right|rm|beta|bar|binom|begin|bot|bullet|nabla|neq|not|nu|nexists)/g,
      '\\\\$1'
    )
    .replace(/(?<!\\)\\(?!["\\/bfnrtu])/g, '\\\\');
  try {
    return JSON.parse(fixed);
  } catch {
    fixed = fixed.replace(/,\s*([}\]])/g, '$1');
    return JSON.parse(fixed);
  }
}

function validateAndNormalize(rawText, meta) {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const sIdx = cleaned.indexOf('{');
  const eIdx = cleaned.lastIndexOf('}');
  if (sIdx === -1 || eIdx === -1) throw new Error('No JSON object found');

  const parsed = safeJsonParse(cleaned.slice(sIdx, eIdx + 1));

  if (!Array.isArray(parsed.sections) || parsed.sections.length < 4) {
    throw new Error(`Expected >=4 sections, got ${parsed.sections?.length || 0}`);
  }
  if (!Array.isArray(parsed.formulas) || parsed.formulas.length < 3) {
    throw new Error(`Expected >=3 formulas, got ${parsed.formulas?.length || 0}`);
  }
  if (!Array.isArray(parsed.rapidRevision) || parsed.rapidRevision.length < 5) {
    throw new Error(`Expected >=5 rapidRevision points, got ${parsed.rapidRevision?.length || 0}`);
  }
  if (!Array.isArray(parsed.faqs) || parsed.faqs.length < 3) {
    throw new Error(`Expected >=3 FAQs, got ${parsed.faqs?.length || 0}`);
  }

  const normalized = {
    ...meta,
    excerpt: fixUnbalancedDollars(parsed.excerpt || parsed.keyTakeaway || meta.title).slice(0, 190),
    readTime: String(parsed.readTime || '10 min'),
    keyTakeaway: fixUnbalancedDollars(parsed.keyTakeaway || ''),
    sections: parsed.sections.map((sec) => ({
      heading: fixUnbalancedDollars(sec.heading || 'Concept Notes'),
      paragraphs: (Array.isArray(sec.paragraphs) ? sec.paragraphs : [sec.paragraphs || ''])
        .map(fixUnbalancedDollars)
        .filter(Boolean),
      ...(Array.isArray(sec.bullets) && sec.bullets.length > 0
        ? { bullets: sec.bullets.map(fixUnbalancedDollars).filter(Boolean) }
        : {}),
      ...(sec.table && Array.isArray(sec.table.headers) && Array.isArray(sec.table.rows) && sec.table.rows.length > 0
        ? {
            table: {
              ...(sec.table.caption ? { caption: fixUnbalancedDollars(sec.table.caption) } : {}),
              headers: sec.table.headers.map(fixUnbalancedDollars),
              rows: sec.table.rows.map((r) => (Array.isArray(r) ? r.map(fixUnbalancedDollars) : [fixUnbalancedDollars(r)])),
            },
          }
        : {}),
      ...(sec.callout ? { callout: fixUnbalancedDollars(sec.callout) } : {}),
    })),
    formulas: parsed.formulas
      .map((f) => ({
        name: fixUnbalancedDollars(f.name || ''),
        formula: fixUnbalancedDollars(f.formula || ''),
        variablesAndUnits: fixUnbalancedDollars(f.variablesAndUnits || ''),
        trapOrCondition: fixUnbalancedDollars(f.trapOrCondition || ''),
      }))
      .filter((f) => f.name && f.formula),
    solvedExamples: Array.isArray(parsed.solvedExamples)
      ? parsed.solvedExamples
          .map((ex) => ({
            title: fixUnbalancedDollars(ex.title || 'Worked Example'),
            problem: fixUnbalancedDollars(ex.problem || ''),
            solutionSteps: Array.isArray(ex.solutionSteps) ? ex.solutionSteps.map(fixUnbalancedDollars) : [],
            finalAnswer: fixUnbalancedDollars(ex.finalAnswer || ''),
          }))
          .filter((ex) => ex.problem && ex.solutionSteps.length > 0)
      : [],
    rapidRevision: parsed.rapidRevision.map(fixUnbalancedDollars).filter(Boolean),
    mnemonics: Array.isArray(parsed.mnemonics) ? parsed.mnemonics.map(fixUnbalancedDollars).filter(Boolean) : [],
    ncertHighlights: Array.isArray(parsed.ncertHighlights)
      ? parsed.ncertHighlights.map(fixUnbalancedDollars).filter(Boolean)
      : [],
    faqs: parsed.faqs
      .map((fq) => ({
        question: fixUnbalancedDollars(fq.question || ''),
        answer: fixUnbalancedDollars(fq.answer || ''),
      }))
      .filter((fq) => fq.question && fq.answer),
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  if (normalized.formulas.length < 3) throw new Error('Too few valid formulas after normalization');
  if (normalized.sections.some((s) => s.paragraphs.length === 0)) throw new Error('Section with empty paragraphs');

  return normalized;
}

function loadBundle(bundleKey) {
  const filePath = path.join(NOTES_DIR, `${bundleKey}.json`);
  if (!fs.existsSync(filePath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBundle(bundleKey, items) {
  fs.mkdirSync(NOTES_DIR, { recursive: true });
  const filePath = path.join(NOTES_DIR, `${bundleKey}.json`);
  const sorted = [...items].sort((a, b) => a.chapterNumber - b.chapterNumber);
  fs.writeFileSync(filePath, JSON.stringify(sorted, null, 2) + '\n', 'utf8');
}

async function generateOne(meta) {
  const prompt = buildPrompt(meta);
  for (let tryNum = 1; tryNum <= 3; tryNum++) {
    const aiRes = (await callNvidia(prompt)) || (await callOpenRouterFallback(prompt));
    if (!aiRes) continue;
    try {
      const normalized = validateAndNormalize(aiRes.content, meta);
      return { note: normalized, model: aiRes.model };
    } catch (err) {
      console.warn(`  [Retry ${tryNum}] Validation failed for ${meta.slug}: ${err.message}`);
    }
  }
  throw new Error(`Failed to generate valid chapter notes for ${meta.bundleKey}/${meta.slug}`);
}

async function runPool(items, concurrency, handler) {
  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const item = items[cursor++];
      await handler(item);
    }
  });
  await Promise.all(workers);
}

async function main() {
  if (!NVIDIA_API_KEY && !OPENROUTER_API_KEY) {
    console.error('Missing NVIDIA_API_KEY / OPENROUTER_API_KEY in .env.local');
    process.exit(1);
  }

  const opts = parseArgs();
  const targetBundles = opts.bundle
    ? SUBJECT_BUNDLES.filter((b) => b.bundleKey === opts.bundle)
    : opts.all
    ? SUBJECT_BUNDLES
    : [];

  if (targetBundles.length === 0) {
    console.error('Specify --bundle <key> (e.g. class-9-science) or --all');
    process.exit(1);
  }

  const queue = [];
  const bundleStores = new Map();

  for (const b of targetBundles) {
    const existing = loadBundle(b.bundleKey);
    bundleStores.set(b.bundleKey, existing);
    const existingIds = new Set(existing.map((e) => e.id));

    for (const ch of b.chapters) {
      if (opts.slug && ch.slug !== opts.slug) continue;
      if (!opts.overwrite && existingIds.has(ch.id)) continue;
      queue.push(ch);
    }
  }

  const slice = queue.slice(0, opts.batch);
  console.log(`Queued ${slice.length} chapter(s) (out of ${queue.length} pending, concurrency=${opts.concurrency}).`);
  if (slice.length === 0) return;

  let writeChain = Promise.resolve();
  let completed = 0;

  await runPool(slice, opts.concurrency, async (meta) => {
    console.log(`-> Generating [${meta.bundleKey} Ch.${meta.chapterNumber}] ${meta.title}...`);
    const { note, model } = await generateOne(meta);

    writeChain = writeChain.then(() => {
      const arr = bundleStores.get(meta.bundleKey).filter((e) => e.id !== note.id);
      arr.push(note);
      bundleStores.set(meta.bundleKey, arr);
      saveBundle(meta.bundleKey, arr);
      completed++;
      console.log(`   [${completed}/${slice.length}] Saved ${meta.bundleKey}/${meta.slug} via ${model}`);
    });
    await writeChain;
  });

  console.log(`Done! Completed ${completed} chapter(s).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
