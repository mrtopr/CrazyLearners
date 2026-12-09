#!/usr/bin/env node
/**
 * Probe candidate OFFICIAL NTA URLs for NEET(UG) previous papers + answer keys.
 *
 * Prints one line per URL: status, content-type, size (bytes, when known),
 * final URL after redirects. HEAD first; falls back to a 1 KB Range GET
 * (body is cancelled immediately — PDF bodies are never bulk-downloaded).
 *
 * Usage (from repo root):
 *   node scripts/probe-neet-papers.mjs
 *   node scripts/probe-neet-papers.mjs https://example.url/extra   # extra probes
 *
 * Requires Node >= 18 (global fetch). No dependencies. Stdout only;
 * redirect it to a file if you want a record, e.g.:
 *   node scripts/probe-neet-papers.mjs > probe-out.txt
 *
 * CANDIDATES below were verified 2026-12-10 (see docs/NEET_PIPELINE.md).
 * NTA hosting is fragile: listings go stale, PDFs get orphaned on the CDN,
 * and some hosts sit behind bot protection — re-run this before any ingest
 * and pin files by SHA-256 at download time.
 */

const CANDIDATES = [
  // ---- Listing pages on the official NEET site (neet.nta.nic.in) ----
  { label: 'NEET site home', url: 'https://neet.nta.nic.in/', kind: 'page' },
  { label: 'Archive page (static list incl. QP 2020 + 2021/2022 final keys)', url: 'https://neet.nta.nic.in/archive/', kind: 'page' },
  { label: 'NEET(UG)-2025 landing page (menu only, no docs in body)', url: 'https://neet.nta.nic.in/neetug-2025/', kind: 'page' },
  { label: 'NEET(UG)-2025 Public Notices p1 (2025 final/provisional keys linked here)', url: 'https://neet.nta.nic.in/document-category/neetug-2025-public-notices/', kind: 'page' },
  { label: 'NEET(UG)-2025 Public Notices p2', url: 'https://neet.nta.nic.in/document-category/neetug-2025-public-notices/page/2/', kind: 'page' },
  { label: 'Public Notice 2023 category (only FAQ 2023 doc listed)', url: 'https://neet.nta.nic.in/document-category/public-notice-2023/', kind: 'page' },
  { label: 'Question Paper 2020 category (currently "No Documents found")', url: 'https://neet.nta.nic.in/document-category/question-paper-2020/', kind: 'page' },
  { label: 'Archive document-category p1', url: 'https://neet.nta.nic.in/document-category/archive/', kind: 'page' },
  { label: 'All documents listing p1', url: 'https://neet.nta.nic.in/documents/', kind: 'page' },
  { label: 'Document page: Final Answer Keys NEET(UG)-2025', url: 'https://neet.nta.nic.in/document/final-answer-keys-for-neetug-2025/', kind: 'page' },
  { label: 'Generic Public Notices (pagination page/N is ignored by this site)', url: 'https://neet.nta.nic.in/public-notices/', kind: 'page' },
  { label: 'Copyright Policy (licensing terms)', url: 'https://neet.nta.nic.in/copyright-policy/', kind: 'page' },
  { label: 'Terms and Conditions', url: 'https://neet.nta.nic.in/terms-and-conditions/', kind: 'page' },

  // ---- Legacy / other official NTA hosts ----
  { label: 'exams.nta.ac.in portal home', url: 'https://exams.nta.ac.in/', kind: 'page' },
  { label: 'exams.nta.ac.in/NEET/ (linked as "NEET" from portal home — DEAD 404)', url: 'https://exams.nta.ac.in/NEET/', kind: 'page' },
  { label: 'exams.nta.ac.in/NEET-UG/ (guessed variant — DEAD 404)', url: 'https://exams.nta.ac.in/NEET-UG/', kind: 'page' },
  { label: 'nta.ac.in main site', url: 'https://nta.ac.in/', kind: 'page' },
  { label: 'nta.ac.in/Downloads (FAQ pointer — redirects to home)', url: 'https://nta.ac.in/Downloads', kind: 'page' },
  { label: 'exams.ntaonline.in/NEET (2024 portal; Cloudflare 403 to bots)', url: 'https://exams.ntaonline.in/NEET', kind: 'page' },

  // ---- Question paper PDFs (the ONLY public set found: 2020, via Archive) ----
  { label: 'PAPER 2020 Eng & Hindi Set E1 (image-only scan, 44pp)', url: 'https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2022/02/2022021530.pdf', kind: 'paper' },
  { label: 'PAPER 2020 English Set E1 (Archive listing)', url: 'https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2022/02/2022021555.pdf', kind: 'paper' },

  // ---- Answer key PDFs: 2025 ----
  { label: 'KEY 2025 FINAL (booklets 45-48, exam 04.05.2025)', url: 'https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2025/06/2025061450.pdf', kind: 'answer-key' },
  { label: 'KEY 2025 PROVISIONAL (superseded by final)', url: 'https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2025/06/2025060369.pdf', kind: 'answer-key' },

  // ---- Answer key PDFs: 2024 (prefer REVISED final) ----
  { label: 'KEY 2024 FINAL REVISED 26.07.2024 (canonical; 48pp main + 4pp re-exam)', url: 'https://nta.ac.in/Download/Notice/Notice_20240726171027.pdf', kind: 'answer-key' },
  { label: 'KEY 2024 FINAL original 05.05.2024 (superseded by revised)', url: 'https://nta.ac.in/Download/ExamPaper/Paper_20240604120410.pdf', kind: 'answer-key' },
  { label: 'KEY 2024 RE-EXAM FINAL 23.06.2024 (also inside revised PDF — dedupe)', url: 'https://nta.ac.in/Download/Notice/Notice_20240630132856.pdf', kind: 'answer-key' },

  // ---- Answer key PDFs: 2023 (nta.ac.in and NEET CDN copies are byte-identical) ----
  { label: 'KEY 2023 FINAL (canonical copy on nta.ac.in; 07.05.2023 + 06.06.2023 sections)', url: 'https://nta.ac.in/Download/Notice/Notice_20230615172159.pdf', kind: 'answer-key' },
  { label: 'KEY 2023 FINAL (duplicate copy on NEET CDN — same bytes)', url: 'https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2023/06/2023061524.pdf', kind: 'answer-key' },
  { label: 'KEY 2023 PROVISIONAL (canonical copy on nta.ac.in)', url: 'https://nta.ac.in/Download/Notice/Notice_20230611222122.pdf', kind: 'answer-key' },
  { label: 'KEY 2023 PROVISIONAL (duplicate copy on NEET CDN — same bytes)', url: 'https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2023/06/2023061134.pdf', kind: 'answer-key' },

  // ---- Answer key PDFs: 2022 / 2021 (linked from Archive page) ----
  { label: 'KEY 2022 FINAL (Archive page)', url: 'https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2022/09/2022090743.pdf', kind: 'answer-key' },
  { label: 'KEY 2021 FINAL (Archive page)', url: 'https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2022/02/2022021699.pdf', kind: 'answer-key' },

  // ---- Current-cycle pattern reference (not a PYQ ingest target yet) ----
  { label: 'KEY 2026 Re-Exam FINAL (homepage pattern reference)', url: 'https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/07/20260716131467523.pdf', kind: 'answer-key' },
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
