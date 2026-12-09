#!/usr/bin/env node
/**
 * audit-pyq-images.mjs — bounded CDN audit for externally-hosted PYQ images.
 *
 * Scans data/physics.json + data/chemistry.json + data/mathematics.json for
 * external (http/https) image URLs, counts them per host, and sample-checks
 * a small number of URLs (default 30) with HEAD — falling back to a
 * 1-byte Range GET only if HEAD is rejected. It NEVER downloads full
 * images, and it never writes to data/*.json.
 *
 * Usage:
 *   node scripts/audit-pyq-images.mjs [--sample=30] [--timeout=10000]
 *                                     [--out=docs/CDN_AUDIT.md]
 *
 * Paths are resolved relative to this script (repo root), not process.cwd(),
 * so the script works from any working directory / repo subfolder.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');

const FILES = ['physics.json', 'chemistry.json', 'mathematics.json'];
const IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|svg|avif|bmp|tiff?|ico|heic)(\?.*)?$/i;
const IMG_SRC_RE = /<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi;
const URL_RE = /https?:\/\/[^\s"'<>\\)\]]+/g;
const IMAGE_KEY_RE = /(image|img|diagram|figure|photo|thumbnail|picture)/i;

function parseArgs(argv) {
  const opts = { sample: 30, timeout: 10000, out: null };
  for (const a of argv) {
    const m = a.match(/^--(sample|timeout)=(.+)$/);
    if (m) {
      const n = Number(m[2]);
      if (Number.isFinite(n) && n >= 0) opts[m[1]] = Math.floor(n);
    } else if (a.startsWith('--out=')) {
      opts.out = a.slice('--out='.length);
    } else if (a === '--help' || a === '-h') {
      console.log('Usage: node scripts/audit-pyq-images.mjs [--sample=30] [--timeout=10000] [--out=docs/CDN_AUDIT.md]');
      process.exit(0);
    }
  }
  // Hard bound: sample checks only, never a bulk download.
  opts.sample = Math.min(opts.sample, 100);
  return opts;
}

function cleanUrl(raw) {
  // Strip trailing punctuation that commonly follows a URL in prose/HTML.
  return raw.replace(/[.,;:!?]+$/, '').replace(/&amp;/g, '&');
}

function isImageUrl(urlStr, keyHint) {
  try {
    const u = new URL(urlStr);
    if (IMAGE_EXT_RE.test(u.pathname)) return true;
  } catch {
    return false;
  }
  return Boolean(keyHint && IMAGE_KEY_RE.test(keyHint));
}

/** Recursively walk parsed JSON, collecting every http(s) URL string. */
function collectUrls(node, keyHint, out) {
  if (typeof node === 'string') {
    for (const m of node.matchAll(IMG_SRC_RE)) {
      const u = cleanUrl(m[1]);
      if (/^https?:\/\//i.test(u)) out.push({ url: u, image: true });
    }
    for (const m of node.matchAll(URL_RE)) {
      const u = cleanUrl(m[0]);
      out.push({ url: u, image: isImageUrl(u, keyHint) });
    }
    return;
  }
  if (Array.isArray(node)) {
    for (const v of node) collectUrls(v, keyHint, out);
    return;
  }
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) collectUrls(v, k, out);
  }
}

/** Deterministic, evenly-spread sample: stride across the sorted unique list. */
function strideSample(sortedUnique, n) {
  if (n <= 0 || sortedUnique.length === 0) return [];
  if (n >= sortedUnique.length) return [...sortedUnique];
  const step = sortedUnique.length / n;
  const picked = [];
  for (let i = 0; i < n; i++) picked.push(sortedUnique[Math.floor(i * step)]);
  return [...new Set(picked)];
}

async function checkUrl(url, timeoutMs) {
  const result = { url, status: null, contentType: null, contentLength: null, finalHost: null, method: null, error: null };
  const parseLength = (clientRes) => {
    const cl = clientRes.headers.get('content-length');
    const cr = clientRes.headers.get('content-range'); // e.g. bytes 0-0/12345
    if (cr) {
      const total = cr.split('/')[1];
      if (total && total !== '*') return Number(total);
    }
    return cl ? Number(cl) : null;
  };

  const tryRequest = async (method, extraHeaders = {}) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method,
        redirect: 'follow',
        headers: { 'User-Agent': 'CrazyLearners-CDN-Audit/1.0', ...extraHeaders },
        signal: controller.signal,
      });
      result.status = res.status;
      result.contentType = res.headers.get('content-type');
      result.contentLength = parseLength(res);
      try { result.finalHost = new URL(res.url).hostname; } catch { /* keep null */ }
      result.method = method;
      // Consume/cancel body without downloading: HEAD has none; Range GET is 1 byte.
      if (res.body) { try { await res.body.cancel(); } catch { /* ignore */ } }
      return res;
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    const headRes = await tryRequest('HEAD');
    // Some CDNs reject HEAD (405/403 with no length). One bounded 1-byte probe.
    if ((headRes.status === 405 || headRes.status === 501) || (result.contentLength == null && headRes.status >= 400)) {
      await tryRequest('GET', { Range: 'bytes=0-0' });
    }
  } catch (err) {
    result.error = err.name === 'AbortError' ? `timeout after ${timeoutMs}ms` : String(err.message || err).slice(0, 160);
  }
  return result;
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return results;
}

function fmtBytes(n) {
  if (n == null || !Number.isFinite(n)) return 'unknown';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KiB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MiB`;
}
const fmtNum = (n) => n.toLocaleString('en-IN');
const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : 'n/a');

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const started = new Date().toISOString();

  const perFile = [];
  const occurrences = []; // {url, image, file}
  for (const name of FILES) {
    const filePath = path.join(REPO_ROOT, 'data', name);
    if (!fs.existsSync(filePath)) {
      console.error(`Missing ${filePath} — skipping.`);
      perFile.push({ file: name, bytes: 0, rows: 0, urls: 0, imageUrls: 0 });
      continue;
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      console.error(`Cannot parse data/${name}: ${err.message}`);
      perFile.push({ file: name, bytes: Buffer.byteLength(raw), rows: 0, urls: 0, imageUrls: 0 });
      continue;
    }
    const found = [];
    collectUrls(parsed, '', found);
    for (const f of found) occurrences.push({ ...f, file: name });
    perFile.push({
      file: name,
      bytes: Buffer.byteLength(raw),
      rows: Array.isArray(parsed) ? parsed.length : 1,
      urls: found.length,
      imageUrls: found.filter((f) => f.image).length,
    });
  }

  const imageOccurrences = occurrences.filter((o) => o.image);
  const uniqueImages = [...new Set(imageOccurrences.map((o) => o.url))].sort();
  const uniqueAll = [...new Set(occurrences.map((o) => o.url))];

  const byHost = new Map();
  for (const o of occurrences) {
    let host = '(unparsable)';
    try { host = new URL(o.url).hostname; } catch { /* keep */ }
    const e = byHost.get(host) || { host, all: 0, images: 0, uniqueImages: new Set() };
    e.all += 1;
    if (o.image) { e.images += 1; e.uniqueImages.add(o.url); }
    byHost.set(host, e);
  }
  const hostRows = [...byHost.values()]
    .map((e) => ({ ...e, uniqueImages: e.uniqueImages.size }))
    .sort((a, b) => b.images - a.images || b.all - a.all);

  const sample = strideSample(uniqueImages, opts.sample);
  console.log(`Scanning data/{${FILES.join(',')}} …`);
  console.log(`Image URL occurrences: ${fmtNum(imageOccurrences.length)} | unique image URLs: ${fmtNum(uniqueImages.length)}`);
  console.log(`Sampling ${sample.length} unique URLs (bounded HEAD / 1-byte Range only; no full downloads)…`);
  const checks = sample.length ? await mapLimit(sample, 5, (u) => checkUrl(u, opts.timeout)) : [];

  const ok = checks.filter((c) => c.status && c.status >= 200 && c.status < 300);
  const sized = checks.filter((c) => c.contentLength != null && Number.isFinite(c.contentLength));
  const sizedBytes = sized.map((c) => c.contentLength).sort((a, b) => a - b);
  const sampleBytes = sizedBytes.reduce((a, b) => a + b, 0);
  const meanBytes = sizedBytes.length ? sampleBytes / sizedBytes.length : null;
  const medianBytes = sizedBytes.length ? sizedBytes[Math.floor(sizedBytes.length / 2)] : null;
  // Extrapolate the *unique* set (each distinct image stored once if rehosted).
  const estUniqueBytes = meanBytes != null ? Math.round(meanBytes * uniqueImages.length) : null;
  const estUniqueMedianBytes = medianBytes != null ? Math.round(medianBytes * uniqueImages.length) : null;

  const statuses = {};
  const types = {};
  for (const c of checks) {
    const s = c.error ? 'error/timeout' : String(c.status ?? 'none');
    statuses[s] = (statuses[s] || 0) + 1;
    const t = (c.contentType || 'unknown').split(';')[0].trim();
    types[t] = (types[t] || 0) + 1;
  }

  const dataBytes = perFile.reduce((a, f) => a + f.bytes, 0);
  const failedSample = checks.filter((c) => !(c.status && c.status >= 200 && c.status < 300));

  const lines = [];
  lines.push(`# CDN image audit — PYQ external images`);
  lines.push(``);
  lines.push(`Generated by \`scripts/audit-pyq-images.mjs\` on ${started}. ` +
    `Bounded sample only: HEAD (fallback 1-byte \`Range\` GET) on ${checks.length} of ${fmtNum(uniqueImages.length)} unique image URLs — no full downloads, no edits to \`data/*.json\`.`);
  lines.push(``);
  lines.push(`## Source files`);
  lines.push(``);
  lines.push(`| File | Rows | On-disk size | URL occurrences | Image-URL occurrences |`);
  lines.push(`| --- | ---: | ---: | ---: | ---: |`);
  for (const f of perFile) {
    lines.push(`| \`data/${f.file}\` | ${fmtNum(f.rows)} | ${fmtBytes(f.bytes)} | ${fmtNum(f.urls)} | ${fmtNum(f.imageUrls)} |`);
  }
  lines.push(`| **Total** | **${fmtNum(perFile.reduce((a, f) => a + f.rows, 0))}** | **${fmtBytes(dataBytes)}** | **${fmtNum(occurrences.length)}** | **${fmtNum(imageOccurrences.length)}** |`);
  lines.push(``);
  lines.push(`Unique URLs overall: ${fmtNum(uniqueAll.length)} · unique image URLs: **${fmtNum(uniqueImages.length)}** · ` +
    `image occurrences / unique: ${uniqueImages.length ? (imageOccurrences.length / uniqueImages.length).toFixed(2) : 'n/a'}× ` +
    `(>1 means the same hosted image is referenced by several questions, so rehosting storage = unique set, not occurrences).`);
  lines.push(``);
  lines.push(`A URL counts as an *image* URL if its path ends in an image extension (png/jpg/webp/svg/gif/avif/…), ` +
    `it appears in an \`<img src>\`, or its JSON field name suggests an image. Non-image external URLs (e.g. source links) are counted in the host table's "all URLs" column but excluded from the image totals.`);
  lines.push(``);
  lines.push(`## URLs per host`);
  lines.push(``);
  lines.push(`| Host | All URL occurrences | Image occurrences | Unique image URLs |`);
  lines.push(`| --- | ---: | ---: | ---: |`);
  for (const h of hostRows) lines.push(`| \`${h.host}\` | ${fmtNum(h.all)} | ${fmtNum(h.images)} | ${fmtNum(h.uniqueImages)} |`);
  lines.push(``);
  lines.push(`## Sample check (${checks.length} URLs, stride-sampled across the sorted unique set)`);
  lines.push(``);
  lines.push(`- OK (2xx): ${ok.length}/${checks.length} (${pct(ok.length, checks.length)})`);
  lines.push(`- Status distribution: ${Object.entries(statuses).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}×${v}`).join(', ') || 'none'}`);
  lines.push(`- Content-Type distribution: ${Object.entries(types).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}×${v}`).join(', ') || 'none'}`);
  lines.push(`- Content-Length reported: ${sized.length}/${checks.length} (${pct(sized.length, checks.length)})`);
  if (sizedBytes.length) {
    lines.push(`- Sampled sizes: min ${fmtBytes(sizedBytes[0])}, median ${fmtBytes(medianBytes)}, mean ${fmtBytes(Math.round(meanBytes))}, max ${fmtBytes(sizedBytes[sizedBytes.length - 1])}; sampled set total ${fmtBytes(sampleBytes)}`);
  }
  lines.push(``);
  lines.push(`### Estimated size of the full unique image set (if rehosted)`);
  lines.push(``);
  if (estUniqueBytes != null) {
    lines.push(`- Mean-based estimate: ${fmtBytes(estUniqueBytes)} (${fmtNum(uniqueImages.length)} unique × mean ${fmtBytes(Math.round(meanBytes))})`);
    lines.push(`- Median-based estimate: ${fmtBytes(estUniqueMedianBytes)} (${fmtNum(uniqueImages.length)} unique × median ${fmtBytes(medianBytes)})`);
    lines.push(`- Confidence: ${sized.length >= 20 ? 'moderate — content-length was present on most sampled URLs; the mean can still be skewed by a few large diagrams, so treat the median figure as the conservative planning number.' : 'low — few sampled URLs reported a length; re-run with a larger --sample before budgeting.'}`);
  } else {
    lines.push(`- No sampled URL reported a Content-Length, so no size estimate is possible from headers alone. Do not block on this: use a slightly larger bounded sample, or estimate from the host's average object size in its dashboard.`);
  }
  lines.push(``);
  lines.push(`### Sample failures / non-2xx`);
  lines.push(``);
  if (failedSample.length === 0) {
    lines.push(`None in this sample.`);
  } else {
    lines.push(`| URL | Method | Status | Content-Type | Error |`);
    lines.push(`| --- | --- | --- | --- | --- |`);
    for (const c of failedSample) {
      lines.push(`| \`${c.url.length > 90 ? c.url.slice(0, 87) + '…' : c.url}\` | ${c.method || '—'} | ${c.status ?? '—'} | ${c.contentType || '—'} | ${c.error || '—'} |`);
    }
  }
  lines.push(``);
  lines.push(`### Every sampled URL`);
  lines.push(``);
  lines.push(`| URL | Status | Content-Type | Content-Length | Via | Final host |`);
  lines.push(`| --- | --- | --- | ---: | --- | --- |`);
  for (const c of checks) {
    lines.push(`| \`${c.url.length > 90 ? c.url.slice(0, 87) + '…' : c.url}\` | ${c.status ?? (c.error ? 'error' : '—')} | ${c.contentType || '—'} | ${c.contentLength != null ? fmtBytes(c.contentLength) : '—'} | ${c.method || '—'} | ${c.finalHost || '—'} |`);
  }
  lines.push(``);
  lines.push(`## Recommendation`);
  lines.push(``);
  // Data-driven recommendation: keep hotlinking while the host is reliable and
  // the rehosted set is large/single-purpose; rehost when failures or a tiny
  // host with no SLA dominates.
  const topHost = hostRows.find((h) => h.images > 0);
  const failRate = checks.length ? failedSample.length / checks.length : 0;
  const estMiB = estUniqueBytes != null ? estUniqueBytes / (1024 * 1024) : null;
  if (uniqueImages.length === 0) {
    lines.push(`No external image URLs were found in the three PYQ datasets, so there is nothing to rehost or hotlink. No action needed; re-run this audit after the next PYQ data import.`);
  } else if (failRate > 0.2) {
    lines.push(`**Rehost.** ${fmtNum(failedSample.length)}/${checks.length} sampled URLs failed or returned non-2xx — hotlinking is already costing broken figures in student questions. ` +
      `The unique set is estimated at ${estUniqueBytes != null ? fmtBytes(estUniqueBytes) : 'unknown size'} (median-based ${estUniqueMedianBytes != null ? fmtBytes(estUniqueMedianBytes) : 'n/a'}), which is small enough to mirror into \`public/\` (or object storage) in one bounded pass, rewrite \`data/*.json\` URLs to local paths, and keep this audit as a regression check.`);
  } else if (estMiB != null && estMiB < 200) {
    lines.push(`**Keep hotlinking for now — do not commit these images to git.** The dominant host${topHost ? ` (\`${topHost.host}\`, ${fmtNum(topHost.uniqueImages)} unique images)` : ''} answered ${pct(ok.length, checks.length)} of sampled checks, and the full unique set is only an estimated ${fmtBytes(estUniqueBytes)} (median-based ${estUniqueMedianBytes != null ? fmtBytes(estUniqueMedianBytes) : 'n/a'}). ` +
      `At ~100 MiB that fits a deployment easily, but it is a poor fit for git history (every clone pays for it forever), and hotlinks remain exposed to host ToS/rate-limit/hotlink-protection changes outside our control. Recommendation: keep hotlinking now; if/when independence matters, mirror the unique set once to object storage (e.g. Supabase Storage or R2 — not \`public/\` in git), rewrite URLs to that host, and keep the origin URLs in a manifest for provenance. Interim hardening regardless: (1) add an \`<img onError>\` fallback in the PYQ renderer so one dead figure cannot break a question, (2) allowlist these hosts if \`next/image\` \`remotePatterns\` is ever adopted, (3) re-run this audit after each PYQ import and alert if the sample failure rate exceeds ~10%.`);
  } else {
    lines.push(`**Keep hotlinking, with monitoring.** The dominant host${topHost ? ` (\`${topHost.host}\`)` : ''} answered ${pct(ok.length, checks.length)} of sampled checks, and the unique set is estimated at ${estUniqueBytes != null ? fmtBytes(estUniqueBytes) : 'unknown size'} — large enough that committing binaries to git would slow clones, CI cache, and every deploy upload for a read-only asset. Prefer keeping the CDN hotlinks, add a rendered-image error fallback, allowlist the hosts in \`next.config\` \`images.remotePatterns\` if/when \`next/image\` is adopted, and re-run this audit quarterly (or after each PYQ import) plus alert on sample failure rate >10%. Revisit rehosting to object storage (not git) if the host's reliability or terms change.`);
  }
  lines.push(``);
  lines.push(`Size-impact note (applies either way): the three \`data/*.json\` files already total ${fmtBytes(dataBytes)} and are traced into the \`/pyqs\` + \`/api/questions\` serverless bundles (see \`next.config.ts\` \`outputFileTracingIncludes\`). ` +
    `Rehosting adds roughly the unique-set estimate above on top of that — ${estUniqueBytes != null ? fmtBytes(estUniqueBytes) : 'unknown'} of static assets. ` +
    `As git-tracked files under \`public/\` they would be served from the CDN edge (not function bundles) but would permanently inflate clone/CI-cache size; in object storage they cost nothing at deploy time and can be re-CDN'd. ` +
    `The binding constraints are therefore git history/clone size and deploy upload time, not per-request cost. Never rehost by downloading at build/runtime; mirror once, deliberately, and serve statically.`);
  lines.push(``);
  lines.push(`_Re-run: \`node scripts/audit-pyq-images.mjs --sample=30 --out=docs/CDN_AUDIT.md\` (bounded; HEAD/1-byte probes only)._`);
  lines.push(``);

  const report = lines.join('\n');
  console.log('\n' + report);

  if (opts.out) {
    const outPath = path.isAbsolute(opts.out) ? opts.out : path.join(REPO_ROOT, opts.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, report, 'utf8');
    console.log(`\nWrote ${path.relative(REPO_ROOT, outPath)}`);
  }
}

main().catch((err) => {
  console.error('CDN audit failed:', err);
  process.exit(1);
});
