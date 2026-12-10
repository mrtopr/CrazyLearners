#!/usr/bin/env node
/**
 * Probe candidate OFFICIAL JEE (Advanced) URLs for previous papers,
 * answer keys / with-key solution PDFs, syllabus and reports.
 *
 * Prints one line per URL: status, probe method, content-type, size
 * (bytes, when known), final URL after redirects. HEAD first; falls
 * back to a 1 KB Range GET (body is cancelled immediately — paper
 * bodies are never bulk-downloaded by this script).
 *
 * Usage (from repo root):
 *   node scripts/probe-jeeadv-papers.mjs
 *   node scripts/probe-jeeadv-papers.mjs https://example.url/extra
 *
 * Requires Node >= 18 (global fetch). No dependencies. Stdout only;
 * redirect it to a file if you want a record, e.g.:
 *   node scripts/probe-jeeadv-papers.mjs > probe-out.txt
 *
 * CANDIDATES below were verified 2026-12-10 (see
 * docs/JEE_ADVANCED_PIPELINE.md). jeeadv.ac.in is re-issued each year
 * by that year's organising IIT, so `documents/...` paths from a
 * previous cycle rotate away when the next cycle's site takes over
 * the domain — re-run this before any ingest and pin files by
 * SHA-256 at download time.
 */

const CANDIDATES = [
  // ---- Listing pages on the current official site (jeeadv.ac.in = JEE Adv 2027, IIT Delhi) ----
  { label: 'Site home (2027, IIT Delhi)', url: 'https://jeeadv.ac.in/', kind: 'page' },
  { label: 'Home (explicit index.html)', url: 'https://jeeadv.ac.in/index.html', kind: 'page' },
  { label: 'Archive: Past Question Papers 2007-2026 + AAT (THE listing page)', url: 'https://jeeadv.ac.in/archive.html', kind: 'page' },
  { label: 'Navbar fragment (site menu links)', url: 'https://jeeadv.ac.in/navbar.html', kind: 'page' },
  { label: 'syllabus.html (body is scribe-services text, stale 2026 copy — NOT a subject syllabus)', url: 'https://jeeadv.ac.in/syllabus.html', kind: 'page' },
  { label: 'Information Brochure page (currently "Coming soon")', url: 'https://jeeadv.ac.in/information_brochure.html', kind: 'page' },
  { label: 'Important Dates page (body still carries 2026 dates — mixed/stale)', url: 'https://jeeadv.ac.in/imp_dates.html', kind: 'page' },
  { label: 'Eligibility criteria page', url: 'https://jeeadv.ac.in/eligibility.html', kind: 'page' },
  { label: 'FAQ page', url: 'https://jeeadv.ac.in/faq.html', kind: 'page' },
  { label: 'Reports listing page (JIC reports 2011-2026)', url: 'https://jeeadv.ac.in/reports.html', kind: 'page' },
  { label: 'Resources page (2026 practice tests)', url: 'https://jeeadv.ac.in/resources.html', kind: 'page' },

  // ---- Syllabus + JIC committee reports ----
  { label: 'SYLLABUS 2026 PDF ("remains the same as JEE Advanced 2025")', url: 'https://jeeadv.ac.in/documents/jee-advanced-2026-syllabus.pdf', kind: 'syllabus' },
  { label: 'Information Brochure 2026 PDF linked from syllabus.html (now 404 on this host)', url: 'https://jeeadv.ac.in/documents/IBEnglish_2026.pdf', kind: 'syllabus' },
  { label: 'Guessed 2027 syllabus PDF (404 — not published under this name)', url: 'https://jeeadv.ac.in/documents/jee-advanced-2027-syllabus.pdf', kind: 'syllabus' },
  { label: 'JIC Report 2023 (public Vol-I; brochure/syllabus/papers are in confidential Vol-II)', url: 'https://jeeadv.ac.in/reports/2023.pdf', kind: 'report' },
  { label: 'JIC Report 2024 (public Vol-I)', url: 'https://jeeadv.ac.in/reports/2024.pdf', kind: 'report' },
  { label: 'JIC Report 2025 (public Vol-I, IIT Kanpur)', url: 'https://jeeadv.ac.in/reports/2025.pdf', kind: 'report' },

  // ---- Question papers 2023 (past_qps/, linked from archive.html) ----
  { label: 'PAPER 2023 Paper1 English', url: 'https://jeeadv.ac.in/past_qps/2023_1_English.pdf', kind: 'paper' },
  { label: 'PAPER 2023 Paper2 English', url: 'https://jeeadv.ac.in/past_qps/2023_2_English.pdf', kind: 'paper' },
  { label: 'PAPER 2023 Paper1 Hindi', url: 'https://jeeadv.ac.in/past_qps/2023_1_Hindi.pdf', kind: 'paper' },
  { label: 'PAPER 2023 Paper2 Hindi', url: 'https://jeeadv.ac.in/past_qps/2023_2_Hindi.pdf', kind: 'paper' },

  // ---- Question papers 2024 (past_qps/, linked from archive.html) ----
  { label: 'PAPER 2024 Paper1 English', url: 'https://jeeadv.ac.in/past_qps/2024_1_English.pdf', kind: 'paper' },
  { label: 'PAPER 2024 Paper2 English', url: 'https://jeeadv.ac.in/past_qps/2024_2_English.pdf', kind: 'paper' },
  { label: 'PAPER 2024 Paper1 Hindi', url: 'https://jeeadv.ac.in/past_qps/2024_1_Hindi.pdf', kind: 'paper' },
  { label: 'PAPER 2024 Paper2 Hindi', url: 'https://jeeadv.ac.in/past_qps/2024_2_Hindi.pdf', kind: 'paper' },

  // ---- Question papers 2025 (past_qps/, linked from archive.html; 2025_1_English verified text-based + inline Answer: lines — see pipeline doc §4) ----
  { label: 'PAPER 2025 Paper1 English (SAMPLE-PROBED: born-digital text, 48 inline Answer: entries)', url: 'https://jeeadv.ac.in/past_qps/2025_1_English.pdf', kind: 'paper' },
  { label: 'PAPER 2025 Paper2 English', url: 'https://jeeadv.ac.in/past_qps/2025_2_English.pdf', kind: 'paper' },
  { label: 'PAPER 2025 Paper1 Hindi', url: 'https://jeeadv.ac.in/past_qps/2025_1_Hindi.pdf', kind: 'paper' },
  { label: 'PAPER 2025 Paper2 Hindi', url: 'https://jeeadv.ac.in/past_qps/2025_2_Hindi.pdf', kind: 'paper' },

  // ---- Answer keys / with-key solution PDFs ----
  // Current host documents/ now serves the 2026 cycle (IIT Roorkee): size-identical to past_qps/2026_*_English.
  { label: 'KEY 2026 Paper1 FINAL with-key solutions (current cycle; size == past_qps/2026_1_English)', url: 'https://jeeadv.ac.in/documents/p1_solutions_final.pdf', kind: 'answer-key' },
  { label: 'KEY 2026 Paper2 FINAL with-key solutions (current cycle; size == past_qps/2026_2_English)', url: 'https://jeeadv.ac.in/documents/p2_solutions_final.pdf', kind: 'answer-key' },
  { label: 'KEY 2025-era p1_solutions.pdf (IIT Kanpur site path — rotated away, 404 now)', url: 'https://jeeadv.ac.in/documents/p1_solutions.pdf', kind: 'answer-key' },
  { label: 'KEY 2025-era p2_solutions.pdf (rotated away, 404 now)', url: 'https://jeeadv.ac.in/documents/p2_solutions.pdf', kind: 'answer-key' },
  { label: 'KEY 2024 Paper1 English With Keys (IIT Madras era path — rotated away, 404 now)', url: 'https://jeeadv.ac.in/documents/Paper1_English_2024_With_Keys.pdf', kind: 'answer-key' },
  { label: 'KEY 2024 Paper2 English With Keys (rotated away, 404 now)', url: 'https://jeeadv.ac.in/documents/Paper2_English_2024_With_Keys.pdf', kind: 'answer-key' },
  { label: 'DOC 2026 Paper1 English (current-cycle documents/ paper; contents/size differ from past_qps copy — verify before use)', url: 'https://jeeadv.ac.in/documents/p1_english.pdf', kind: 'paper' },
  { label: 'DOC 2026 Paper2 English (current-cycle documents/ paper)', url: 'https://jeeadv.ac.in/documents/p2_english.pdf', kind: 'paper' },
  { label: 'PAPER 2026 Paper1 English (past_qps copy; size == documents/p1_solutions_final.pdf)', url: 'https://jeeadv.ac.in/past_qps/2026_1_English.pdf', kind: 'paper' },
  { label: 'PAPER 2026 Paper2 English (past_qps copy; size == documents/p2_solutions_final.pdf)', url: 'https://jeeadv.ac.in/past_qps/2026_2_English.pdf', kind: 'paper' },

  // ---- Dead / misleading hosts and paths (verified 2026-12-10) ----
  { label: 'www.jeeadv.ac.in (2025-era host in search index; DNS ENOTFOUND from probe environment)', url: 'https://www.jeeadv.ac.in/', kind: 'page' },
  { label: 'Guessed 2025 organising-IIT subdomain jeeadv.iitkanpur.ac.in (DNS ENOTFOUND)', url: 'https://jeeadv.iitkanpur.ac.in/documents/p1_solutions_final.pdf', kind: 'answer-key' },
  { label: 'Guessed 2024 organising-IIT subdomain jeeadv.iitmadras.ac.in (DNS ENOTFOUND)', url: 'https://jeeadv.iitmadras.ac.in/documents/Paper1_English_2024_With_Keys.pdf', kind: 'answer-key' },
  { label: 'Guessed 2023 organising-IIT subdomain jeeadv.iitg.ac.in (host resolves; document paths 404)', url: 'https://jeeadv.iitg.ac.in/documents/p1_solutions.pdf', kind: 'answer-key' },
  { label: 'Guessed terms page (404 — no terms page found)', url: 'https://jeeadv.ac.in/terms.html', kind: 'page' },
  { label: 'Guessed copyright page (404 — footer carries "All Rights Reserved" only)', url: 'https://jeeadv.ac.in/copyright.html', kind: 'page' },
];

const UA = {
  'user-agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36',
  accept: 'text/html,application/pdf,*/*',
};
const TIMEOUT_MS = 25000;

async function probeOnce(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    let res = await fetch(url, { method: 'HEAD', headers: UA, redirect: 'follow', signal: ctrl.signal });
    let via = 'HEAD';
    if (res.status === 405 || res.status === 501) {
      res = await fetch(url, {
        headers: { ...UA, range: 'bytes=0-1023' },
        redirect: 'follow',
        signal: ctrl.signal,
      });
      via = 'GET+Range';
    }
    const contentRange = res.headers.get('content-range') || '';
    const rangeTotal = contentRange.match(/\/(\d+)\s*$/)?.[1];
    const size = rangeTotal || res.headers.get('content-length') || '-';
    const out = {
      status: res.status,
      via,
      contentType: res.headers.get('content-type') || '-',
      size,
      finalUrl: res.url,
    };
    if (via === 'GET+Range' && res.body) {
      try { await res.body.cancel(); } catch { /* already closed */ }
    }
    return out;
  } finally {
    clearTimeout(timer);
  }
}

async function probe(url) {
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await probeOnce(url);
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  return { status: 'ERR', via: '-', contentType: '-', size: '-', finalUrl: `${lastErr?.cause?.code || lastErr?.message || 'failed'}` };
}

const extras = process.argv.slice(2).map((url) => ({ label: 'CLI extra', url, kind: 'extra' }));
const all = [...CANDIDATES, ...extras];

let ok = 0;
let okPdf = 0;
let okHtml = 0;
for (const c of all) {
  const r = await probe(c.url);
  const isOk = typeof r.status === 'number' && r.status >= 200 && r.status < 300;
  if (isOk) ok++;
  if (isOk && /pdf/i.test(r.contentType)) okPdf++;
  if (isOk && /html/i.test(r.contentType)) okHtml++;
  console.log(
    `${String(r.status).padEnd(4)} ${r.via.padEnd(9)} ct=${r.contentType.padEnd(28)} size=${String(r.size).padEnd(9)} [${c.kind}] ${c.label}\n     ${r.finalUrl} <- ${c.url}`,
  );
}
console.log(`\nSummary: ${all.length} probed | ${ok} HTTP 2xx (${okPdf} pdf, ${okHtml} html) | ${all.length - ok} non-2xx/ERR`);
