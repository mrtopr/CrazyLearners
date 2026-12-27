#!/usr/bin/env node
/**
 * CrazyLearners Automated Daily Study Blog Generator
 * Primary AI: NVIDIA NIM API (https://integrate.api.nvidia.com/v1/chat/completions)
 * Fallbacks: OpenRouter (:free live-discovered models) -> Groq free tier
 * Writes validated structured articles to db/generated-blogs.json.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Resolve paths from this script's location (repo root = parent of scripts/),
// not process.cwd(): invoking from a subfolder or a parent monorepo dir must
// not silently read/write the wrong db/generated-blogs.json.
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function loadLocalEnv() {
  for (const filename of ['.env.local', '.env']) {
    const envPath = path.join(REPO_ROOT, filename);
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

// Long-form generation (6000 tokens) routinely takes over a minute on free
// NIM/OpenRouter/Groq tiers, so chat calls get a generous timeout. The
// GitHub Actions job timeout (20m) still bounds the worst case.
const CHAT_TIMEOUT_MS = 240000;

const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY?.trim();
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY?.trim();
const GROQ_API_KEY = process.env.GROQ_API_KEY?.trim();

const BLOG_STORE_PATH = path.join(REPO_ROOT, 'db', 'generated-blogs.json');
const CATALOG_PATH = path.join(REPO_ROOT, 'lib', 'catalog.ts');
const BLOG_DATA_PATH = path.join(REPO_ROOT, 'lib', 'blog-posts-data.ts');

const FALLBACK_TOPICS = [
  { topic: 'High-Yield Electrochemistry & Nernst Equation Shortcuts for JEE Main & NEET', category: 'JEE Main' },
  { topic: 'How to Master NCERT Biology Diagrams & Scientists Boxes for NEET UG', category: 'NEET' },
  { topic: 'Class 12 Calculus: Definite Integration & Area Under Curves Revision Plan', category: 'Study Plans' },
  { topic: 'Organic Chemistry Named Reactions Cheat Sheet for JEE & Boards', category: 'Resources' },
  { topic: 'Rotational Motion & Moment of Inertia: Avoiding Sign & Axis Mistakes', category: 'JEE Advanced' },
  { topic: 'Class 10 Science Board Exam Strategy: Electricity, Optics & Carbon Compounds', category: 'Study Plans' },
  { topic: 'NEET Physics 140+ Strategy: Formula Retention & Unit Conversion Drills', category: 'NEET' },
  { topic: 'Coordination Compounds & Crystal Field Theory High-Yield PYQ Patterns', category: 'JEE Main' },
  { topic: 'How to Analyze CBT Mock Tests Without Burnout: The 3-Bucket Error Log', category: 'Study Plans' },
  { topic: 'Class 9 Foundation Roadmap: Building Algebra & Motion Intuition Early', category: 'Resources' },
];

function decodeXmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function toSlug(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 72);
}

function readExistingSlugs() {
  const slugs = new Set();
  if (fs.existsSync(BLOG_STORE_PATH)) {
    try {
      const data = JSON.parse(fs.readFileSync(BLOG_STORE_PATH, 'utf8'));
      if (Array.isArray(data)) {
        data.forEach((p) => p?.slug && slugs.add(p.slug));
      }
    } catch {
      // ignore malformed file
    }
  }
  for (const filePath of [CATALOG_PATH, BLOG_DATA_PATH]) {
    if (fs.existsSync(filePath)) {
      const src = fs.readFileSync(filePath, 'utf8');
      for (const m of src.matchAll(/slug:\s*'([^']+)'/g)) {
        slugs.add(m[1]);
      }
    }
  }
  return slugs;
}

/**
 * Guard against corrupting the store: if db/generated-blogs.json exists but
 * is unparseable or not a JSON array, refuse to run (and never overwrite it).
 * Previously a parse failure was swallowed and the file was rewritten with
 * only the new article, silently discarding all published posts.
 */
function assertExistingStoreValid() {
  if (!fs.existsSync(BLOG_STORE_PATH)) return [];
  const raw = fs.readFileSync(BLOG_STORE_PATH, 'utf8');
  if (!raw.trim()) {
    throw new Error(`${BLOG_STORE_PATH} exists but is empty — refusing to overwrite. Restore it or delete it intentionally.`);
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`${BLOG_STORE_PATH} is not valid JSON (${err.message}) — refusing to overwrite. Fix or restore the file, then re-run.`);
  }
  if (!Array.isArray(parsed)) {
    throw new Error(`${BLOG_STORE_PATH} must contain a JSON array (lib/blog-store.ts expects ExtendedBlogPost[]) — refusing to overwrite.`);
  }
  return parsed;
}

async function fetchTrendingTopic(existingSlugs) {
  const rssUrls = [
    'https://news.google.com/rss/search?q=JEE+Main+OR+NEET+UG+OR+CBSE+exam+syllabus&hl=en-IN&gl=IN&ceid=IN:en',
    'https://news.google.com/rss/search?q=NCERT+exam+preparation+India+students&hl=en-IN&gl=IN&ceid=IN:en',
  ];

  for (const url of rssUrls) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(url, {
        headers: { 'User-Agent': 'CrazyLearners-BlogBot/1.0' },
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!res.ok) continue;
      const xml = await res.text();
      const titles = [...xml.matchAll(/<item>[\s\S]*?<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/g)]
        .map((m) => decodeXmlEntities(m[1]).replace(/\s+-\s+[^-]+$/, '').trim())
        .filter((t) => t.length > 20 && t.length < 140);

      for (const title of titles) {
        const candidateSlug = toSlug(title);
        if (!existingSlugs.has(candidateSlug)) {
          const lower = title.toLowerCase();
          const category = lower.includes('neet')
            ? 'NEET'
            : lower.includes('advanced')
            ? 'JEE Advanced'
            : lower.includes('jee')
            ? 'JEE Main'
            : 'Study Plans';
          return { topic: title, category, sourceTrend: 'Google News India RSS' };
        }
      }
    } catch {
      // fall through to curated fallback topics
    }
  }

  for (const item of FALLBACK_TOPICS) {
    if (!existingSlugs.has(toSlug(item.topic))) {
      return { ...item, sourceTrend: 'CrazyLearners Editorial Queue' };
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  return {
    topic: `Daily JEE & NEET High-Yield Revision Checklist (${today})`,
    category: 'Study Plans',
    sourceTrend: 'Daily Study Queue',
  };
}

const SYSTEM_PROMPT =
  'You are an expert Indian JEE, NEET, and CBSE Class 9-12 educator writing authoritative, long-form, SEO- and LLM-answer-engine-optimized study guides. Use clean plain text and Unicode symbols (like →, ≥, ≤, ×) rather than raw LaTeX $...$ or markdown asterisks. Return ONLY valid JSON matching the requested schema.';

async function callNvidiaNIM(prompt) {
  const candidateModels = [
    process.env.NVIDIA_MODEL?.trim(),
    'nvidia/nemotron-3.5-bolt-e4b',
    'nvidia/nemotron-3.5-lightning-30b-a3b',
    'nvidia/nemotron-3.5-super-vl-120b-a12b',
  ].filter(Boolean);

  for (const model of [...new Set(candidateModels)]) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);

        console.log(`Trying NVIDIA NIM model: ${model} (attempt ${attempt})`);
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
            temperature: 0.4,
            max_tokens: 6000,
          }),
          signal: controller.signal,
        });

        clearTimeout(timer);

        if (res.status === 429 || res.status >= 500) {
          const errBody = await res.text().catch(() => '');
          console.warn(`NVIDIA ${model} returned ${res.status}: ${errBody.slice(0, 140)}`);
          await new Promise((r) => setTimeout(r, 2500 * attempt));
          continue;
        }

        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          console.warn(`NVIDIA ${model} error ${res.status}: ${errText.slice(0, 180)}`);
          break;
        }

        const json = await res.json();
        const content = json?.choices?.[0]?.message?.content;
        if (content && content.trim().length > 100) {
          return { content, model: `nvidia-nim/${model}` };
        }
        console.warn(`NVIDIA ${model} returned empty/short content (length=${content?.length || 0})`);
      } catch (err) {
        console.warn(`NVIDIA ${model} failed: ${err.message}`);
      }
    }
  }
  return null;
}

async function discoverOpenRouterFreeModels() {
  const preferredDefaults = [
    'google/gemma-4-31b-it:free',
    'google/gemma-4-26b-a4b-it:free',
    'nvidia/nemotron-3-ultra-550b-a55b:free',
    'nvidia/nemotron-3.5-lightning:free',
    'openrouter/free',
  ];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch('https://openrouter.ai/api/v1/models', { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      const liveFree = (json?.data || [])
        .filter((m) => {
          const id = String(m?.id || '');
          const isFree = id.endsWith(':free') || (m?.pricing?.prompt === '0' && m?.pricing?.completion === '0');
          const notMediaOnly =
            !id.includes('lyria') &&
            !id.includes('whisper') &&
            !id.includes('toolcall') &&
            !id.includes('tinsel') &&
            !id.startsWith('~');
          return isFree && notMediaOnly && id !== 'openrouter/free';
        })
        .map((m) => m.id);
      const ordered = [...new Set([...preferredDefaults.filter((id) => liveFree.includes(id) || id === 'openrouter/free'), ...liveFree])];
      if (ordered.length > 0) return ordered.slice(0, 8);
    }
  } catch {
    // use defaults
  }
  return preferredDefaults;
}

async function callOpenRouter(prompt) {
  const models = await discoverOpenRouterFreeModels();
  for (const model of models) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);
      console.log(`Trying OpenRouter fallback model: ${model}`);
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'https://crazy-learners.pages.dev',
          'X-Title': 'CrazyLearners Auto Blog',
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: prompt },
          ],
          temperature: 0.4,
          max_tokens: 2600,
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) continue;
      const json = await res.json();
      const content = json?.choices?.[0]?.message?.content;
      if (content && content.trim().length > 100) {
        return { content, model: `openrouter/${model}` };
      }
    } catch {
      // try next
    }
  }
  return null;
}

async function callGroq(prompt) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);
  try {
    console.log('Trying Groq fallback (llama-3.3-70b-versatile)...');
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt },
        ],
        temperature: 0.4,
        max_tokens: 2600,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json();
    const content = json?.choices?.[0]?.message?.content;
    if (content && content.trim().length > 100) {
      return { content, model: 'groq/llama-3.3-70b-versatile' };
    }
  } catch {
    // ignore
  } finally {
    clearTimeout(timer);
  }
  return null;
}

async function generateWithProviders(prompt) {
  if (NVIDIA_API_KEY) {
    const res = await callNvidiaNIM(prompt);
    if (res) return res;
  }
  if (OPENROUTER_API_KEY) {
    const res = await callOpenRouter(prompt);
    if (res) return res;
  }
  if (GROQ_API_KEY) {
    const res = await callGroq(prompt);
    if (res) return res;
  }
  throw new Error('All configured AI providers failed or returned unusable output. Check the keys/quotas for NVIDIA_API_KEY, OPENROUTER_API_KEY, GROQ_API_KEY (GitHub Secrets in CI, .env.local locally). Nothing was written.');
}

function cleanPlainText(str) {
  return String(str || '')
    .replace(/\$\\rightarrow\$/g, '→')
    .replace(/\\rightarrow/g, '→')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .trim();
}

function parseAndValidateArticle(rawText, fallbackCategory, sourceTrend) {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const jsonStart = cleaned.indexOf('{');
  const jsonEnd = cleaned.lastIndexOf('}');
  if (jsonStart === -1 || jsonEnd === -1) {
    throw new Error('Model response did not contain a JSON object.');
  }

  const parsed = JSON.parse(cleaned.slice(jsonStart, jsonEnd + 1));

  if (!parsed.title || typeof parsed.title !== 'string') {
    throw new Error('Missing article title');
  }
  if (!Array.isArray(parsed.sections) || parsed.sections.length < 3) {
    throw new Error('Article must contain at least 3 structured sections');
  }

  // Must match the BlogPost['category'] union consumed by lib/blog-store.ts.
  const validCategories = ['JEE Main', 'NEET', 'JEE Advanced', 'Resources', 'Study Plans', 'Board Exams', 'Study Habits', 'Mindset & Future'];
  const category = validCategories.includes(parsed.category)
    ? parsed.category
    : validCategories.includes(fallbackCategory)
      ? fallbackCategory
      : 'Study Plans';

  const today = new Date().toISOString().slice(0, 10);
  const slugBase = toSlug(parsed.slug || parsed.title);
  if (!slugBase) {
    throw new Error('Article title/slug produced an empty slug');
  }
  const slug = slugBase + '-' + today.slice(2, 7);

  const title = cleanPlainText(parsed.title);
  const excerpt = cleanPlainText(parsed.excerpt || parsed.keyTakeaway || parsed.title).slice(0, 220);
  if (!title || !excerpt) {
    throw new Error('Article title/excerpt must be non-empty');
  }

  const sections = parsed.sections
    .map((s) => ({
      heading: cleanPlainText(s?.heading || 'Key Strategy'),
      paragraphs: (Array.isArray(s?.paragraphs) ? s.paragraphs.map(cleanPlainText) : [cleanPlainText(s?.paragraphs || '')]).filter(Boolean),
      ...(Array.isArray(s?.bullets) && s.bullets.length > 0 ? { bullets: s.bullets.map(cleanPlainText).filter(Boolean) } : {}),
      ...(s?.table && Array.isArray(s.table.headers) && Array.isArray(s.table.rows)
        ? {
            table: {
              ...(s.table.caption ? { caption: cleanPlainText(s.table.caption) } : {}),
              headers: s.table.headers.map(cleanPlainText),
              rows: s.table.rows.map((r) => (Array.isArray(r) ? r.map(cleanPlainText) : [cleanPlainText(r)])),
            },
          }
        : {}),
    }))
    .filter((s) => s.heading && s.paragraphs.length > 0);
  if (sections.length < 3) {
    throw new Error('Article must contain at least 3 sections with non-empty paragraphs');
  }

  const tags = (Array.isArray(parsed.tags) && parsed.tags.length > 0
    ? parsed.tags.slice(0, 5).map(cleanPlainText).filter(Boolean)
    : [category, 'NCERT', 'Strategy']);

  return {
    slug,
    title,
    excerpt,
    date: today,
    readTime: String(parsed.readTime || '9 min'),
    category,
    tags: tags.length > 0 ? tags : [category, 'NCERT', 'Strategy'],
    featured: false,
    keyTakeaway: cleanPlainText(parsed.keyTakeaway || parsed.excerpt || ''),
    sourceTrend,
    sections,
    faqs: Array.isArray(parsed.faqs)
      ? parsed.faqs
          .slice(0, 5)
          .map((f) => ({
            question: cleanPlainText(f.question || ''),
            answer: cleanPlainText(f.answer || ''),
          }))
          .filter((f) => f.question && f.answer)
      : [],
  };
}

async function main() {
  // Fail fast, before any network call or file write, so a misconfigured
  // workflow run goes red with an actionable log and commits nothing.
  const configured = [
    ['NVIDIA_API_KEY', NVIDIA_API_KEY],
    ['OPENROUTER_API_KEY', OPENROUTER_API_KEY],
    ['GROQ_API_KEY', GROQ_API_KEY],
  ].filter(([, v]) => v).map(([k]) => k);
  if (configured.length === 0) {
    console.error('::error::No AI provider key configured — nothing was written and no commit should follow.');
    console.error('Set at least one GitHub Actions secret (Settings → Secrets and variables → Actions):');
    console.error('  NVIDIA_API_KEY     (recommended, primary — https://build.nvidia.com)');
    console.error('  OPENROUTER_API_KEY (fallback, free models — https://openrouter.ai/keys)');
    console.error('  GROQ_API_KEY       (fallback — https://console.groq.com/keys)');
    console.error('Locally, put the same names in .env.local at the repo root. See docs/DAILY_BLOG_SETUP.md.');
    process.exit(1);
  }
  console.log(`Configured AI provider(s): ${configured.join(', ')} (values redacted)`);

  // Validate the existing store before spending API quota; abort (no write)
  // if it is corrupt rather than overwriting published posts.
  const current = assertExistingStoreValid();

  const existingSlugs = readExistingSlugs();
  const { topic, category, sourceTrend } = await fetchTrendingTopic(existingSlugs);
  console.log(`Selected topic (${sourceTrend}): "${topic}" [${category}]`);

  const prompt = `Write a comprehensive, long-form, SEO- and LLM-search-optimized Indian academic study guide inspired by this trending topic:
"${topic}"

Target audience: Indian students in Classes 9-12 preparing for JEE Main, JEE Advanced, NEET UG, or CBSE Board exams.
Do NOT invent fake exam dates or unverified official notices; focus on deep concept clarity, NCERT alignment, PYQ weightage, numeric benchmarks, common exam traps, and actionable methodology.

Return ONLY valid JSON with this exact structure:
{
  "title": "Clear search-intent SEO title (max 75 chars)",
  "slug": "kebab-case-url-slug",
  "excerpt": "Descriptive 1-2 sentence meta summary (max 180 chars)",
  "readTime": "9 min",
  "category": "${category}",
  "tags": ["Tag1", "Tag2", "Tag3", "Tag4"],
  "keyTakeaway": "Direct 2-sentence executive summary answer suitable for search snippets & AI citations",
  "sections": [
    {
      "heading": "1. Question-Style or Entity-Rich Heading",
      "paragraphs": ["Thorough paragraph 1 (80+ words)...", "Thorough paragraph 2 (80+ words)..."],
      "bullets": ["Concrete step or formula 1", "Concrete step or formula 2"],
      "table": {
        "caption": "Optional structured comparison or weightage table title",
        "headers": ["Column 1", "Column 2", "Column 3"],
        "rows": [["Val 1", "Val 2", "Val 3"]]
      }
    }
  ],
  "faqs": [
    {
      "question": "High-intent student question matching Google/AI searches?",
      "answer": "Clear, factual, direct answer."
    }
  ]
}
Include 5 detailed sections (include a helpful structured table in at least 1-2 sections) and 4 FAQs totaling 900-1,300 words.`;

  const { content, model } = await generateWithProviders(prompt);
  const article = parseAndValidateArticle(content, category, sourceTrend);

  if (existingSlugs.has(article.slug)) {
    article.slug = `${article.slug}-${Date.now().toString().slice(-4)}`;
  }

  const updated = [article, ...current].slice(0, 120);
  // Atomic write: a killed run must never leave a truncated store behind
  // for the workflow to commit. Write to a sibling temp file, then rename.
  fs.mkdirSync(path.dirname(BLOG_STORE_PATH), { recursive: true });
  const tmpPath = `${BLOG_STORE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(updated, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpPath, BLOG_STORE_PATH);
  console.log(`Published new article via ${model}: /blog/${article.slug}`);
  console.log('::notice::Wrote 1 new post to db/generated-blogs.json');
}

main().catch((err) => {
  console.error('Daily blog generation failed:', err);
  process.exit(1);
});
