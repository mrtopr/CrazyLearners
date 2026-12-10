#!/usr/bin/env node
/**
 * Probe candidate OFFICIAL NTA URLs for NEET(UG) previous papers + answer keys.
 * Deep-attempt revision of scripts/probe-neet-papers.mjs (see
 * docs/NEET_PIPELINE_UPDATE.md for the 2026-12-10 run and findings).
 *
 * Default mode: one line per URL — status, content-type, size (when known),
 * final URL after redirects. HEAD first; falls back to a 1 KB Range GET
 * (body is cancelled immediately — PDF bodies are never bulk-downloaded).
 *
 * Optional `--links` mode: fetches each kind=page candidate's HTML with a
 * Mozilla UA and prints deduped anchor hrefs whose href or text matches
 * paper|question|archive|pdf|download|notice|key (href :: text). This is the
 * extraction that produced the anchor-title classification in the update doc
 * (e.g. the full NEET(UG)-2025 category enumeration). PDF candidates are
 * skipped in --links mode.
 *
 * Usage (from repo root):
 *   node scripts/probe-neet-papers2.mjs                  # HEAD probes (88 candidates)
 *   node scripts/probe-neet-papers2.mjs --links          # HTML link dump for pages
 *   node scripts/probe-neet-papers2.mjs <url>…           # plus ad-hoc URLs
 *   node scripts/probe-neet-papers2.mjs --links <url>…   # link dump incl. ad-hoc
 *
 * Requires Node >= 18 (global fetch). No dependencies. Stdout only.
 *
 * Sections A–C are the original 33 candidates (verified 2026-12-10 in
 * docs/NEET_PIPELINE.md). Sections D–F are NEW from the deep attempt:
 * D = pages/PDFs discovered by dumping official HTML anchors (incl. the
 *     previously unprobed https://nta.ac.in/medicalexam landing page and the
 *     /score-card-for-neet-ug-2026/ + 2026 re-examination key document page),
 * E = every PDF linked from the NEET(UG)-2025 public-notices category
 *     (pages 1–2, classified by anchor title + first-page extraction — none
 *     is a question paper; the only "Question Paper"-titled doc is the
 *     pattern clarification),
 * F = guessed URL patterns (year landings, question-paper categories,
 *     exams.nta.ac.in variants) probed to close off naming variants.
 * NTA hosting is fragile: re-run before any ingest and pin files by SHA-256.
 */

const CDN = 'https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061';
// NOTE: CDN host above is not itself an nta.ac.in domain; every CDN URL here
// was taken verbatim from an href on neet.nta.nic.in (official-site-linked).

const CANDIDATES = [
  // ---- A. Listing pages on the official NEET site (from probe-neet-papers.mjs) ----
  { label: 'NEET site home', url: 'https://neet.nta.nic.in/', kind: 'page' },
  { label: 'Archive page (static list: 75x QP 2020 + 2021/2022 keys + notices)', url: 'https://neet.nta.nic.in/archive/', kind: 'page' },
  { label: 'NEET(UG)-2025 landing page (menu only, no docs in body)', url: 'https://neet.nta.nic.in/neetug-2025/', kind: 'page' },
  { label: 'NEET(UG)-2025 Public Notices p1', url: 'https://neet.nta.nic.in/document-category/neetug-2025-public-notices/', kind: 'page' },
  { label: 'NEET(UG)-2025 Public Notices p2', url: 'https://neet.nta.nic.in/document-category/neetug-2025-public-notices/page/2/', kind: 'page' },
  { label: 'Public Notice 2023 category (only FAQ 2023 doc listed)', url: 'https://neet.nta.nic.in/document-category/public-notice-2023/', kind: 'page' },
  { label: 'Question Paper 2020 category (currently "No Documents found")', url: 'https://neet.nta.nic.in/document-category/question-paper-2020/', kind: 'page' },
  { label: 'Archive document-category p1', url: 'https://neet.nta.nic.in/document-category/archive/', kind: 'page' },
  { label: 'All documents listing p1', url: 'https://neet.nta.nic.in/documents/', kind: 'page' },
  { label: 'Document page: Final Answer Keys NEET(UG)-2025', url: 'https://neet.nta.nic.in/document/final-answer-keys-for-neetug-2025/', kind: 'page' },
  { label: 'Generic Public Notices (pagination page/N is ignored by this site)', url: 'https://neet.nta.nic.in/public-notices/', kind: 'page' },
  { label: 'Copyright Policy (licensing terms)', url: 'https://neet.nta.nic.in/copyright-policy/', kind: 'page' },
  { label: 'Terms and Conditions', url: 'https://neet.nta.nic.in/terms-and-conditions/', kind: 'page' },

  // ---- B. Legacy / other official NTA hosts (from probe-neet-papers.mjs) ----
  { label: 'exams.nta.ac.in portal home (NEET -> /NEET/ only)', url: 'https://exams.nta.ac.in/', kind: 'page' },
  { label: 'exams.nta.ac.in/NEET/ (linked as "NEET" from portal home — DEAD 404)', url: 'https://exams.nta.ac.in/NEET/', kind: 'page' },
  { label: 'exams.nta.ac.in/NEET-UG/ (guessed variant — DEAD 404)', url: 'https://exams.nta.ac.in/NEET-UG/', kind: 'page' },
  { label: 'nta.ac.in main site', url: 'https://nta.ac.in/', kind: 'page' },
  { label: 'nta.ac.in/Downloads (FAQ pointer — redirects to home)', url: 'https://nta.ac.in/Downloads', kind: 'page' },
  { label: 'exams.ntaonline.in/NEET (2024 portal; Cloudflare 403 to bots — legacy control)', url: 'https://exams.ntaonline.in/NEET', kind: 'page' },

  // ---- C. PDFs from probe-neet-papers.mjs (2020 papers + 2021–2026 keys) ----
  { label: 'PAPER 2020 Eng & Hindi Set E1 (image-only scan, 44pp)', url: `${CDN}/uploads/2022/02/2022021530.pdf`, kind: 'paper' },
  { label: 'PAPER 2020 English Set E1 (image-only scan)', url: `${CDN}/uploads/2022/02/2022021555.pdf`, kind: 'paper' },
  { label: 'KEY 2025 FINAL (booklets 45-48, exam 04.05.2025)', url: `${CDN}/uploads/2025/06/2025061450.pdf`, kind: 'answer-key' },
  { label: 'KEY 2025 PROVISIONAL (superseded by final)', url: `${CDN}/uploads/2025/06/2025060369.pdf`, kind: 'answer-key' },
  { label: 'KEY 2024 FINAL REVISED 26.07.2024 (canonical; 48pp main + 4pp re-exam)', url: 'https://nta.ac.in/Download/Notice/Notice_20240726171027.pdf', kind: 'answer-key' },
  { label: 'KEY 2024 FINAL original 05.05.2024 (superseded by revised)', url: 'https://nta.ac.in/Download/ExamPaper/Paper_20240604120410.pdf', kind: 'answer-key' },
  { label: 'KEY 2024 RE-EXAM FINAL 23.06.2024 (also inside revised PDF — dedupe)', url: 'https://nta.ac.in/Download/Notice/Notice_20240630132856.pdf', kind: 'answer-key' },
  { label: 'KEY 2023 FINAL (canonical copy on nta.ac.in; 07.05.2023 + 06.06.2023 sections)', url: 'https://nta.ac.in/Download/Notice/Notice_20230615172159.pdf', kind: 'answer-key' },
  { label: 'KEY 2023 FINAL (duplicate copy on NEET CDN — same bytes)', url: `${CDN}/uploads/2023/06/2023061524.pdf`, kind: 'answer-key' },
  { label: 'KEY 2023 PROVISIONAL (canonical copy on nta.ac.in)', url: 'https://nta.ac.in/Download/Notice/Notice_20230611222122.pdf', kind: 'answer-key' },
  { label: 'KEY 2023 PROVISIONAL (duplicate copy on NEET CDN — same bytes)', url: `${CDN}/uploads/2023/06/2023061134.pdf`, kind: 'answer-key' },
  { label: 'KEY 2022 FINAL (Archive page)', url: `${CDN}/uploads/2022/09/2022090743.pdf`, kind: 'answer-key' },
  { label: 'KEY 2021 FINAL (Archive page)', url: `${CDN}/uploads/2022/02/2022021699.pdf`, kind: 'answer-key' },
  { label: 'KEY 2026 Re-Exam FINAL (homepage pattern reference)', url: `${CDN}/uploads/2026/07/20260716131467523.pdf`, kind: 'answer-key' },

  // ---- D. NEW: pages/endpoints discovered by dumping official HTML (deep attempt) ----
  { label: 'NEW NEET(UG)-2025 Public Notices p3 (exhaustiveness control — expect 404)', url: 'https://neet.nta.nic.in/document-category/neetug-2025-public-notices/page/3/', kind: 'page' },
  { label: 'NEW Document page: Final Answer Keys NEET(UG) 2026 Re-Examination (home link)', url: 'https://neet.nta.nic.in/final-answer-keys-for-neet-ug-2026-re-examination/', kind: 'page' },
  { label: 'NEW Document page: Score Card for NEET (UG) 2026 (home link)', url: 'https://neet.nta.nic.in/score-card-for-neet-ug-2026/', kind: 'page' },
  { label: 'NEW NEET(UG)-2025 Public Notices RSS feed (href found in category HTML)', url: 'https://neet.nta.nic.in/document-category/neetug-2025-public-notices/feed/', kind: 'page' },
  { label: 'NEW Question Paper 2020 category RSS feed (pattern from above)', url: 'https://neet.nta.nic.in/document-category/question-paper-2020/feed/', kind: 'page' },
  { label: 'NEW nta.ac.in NEET landing (/medicalexam; NEET anchors -> neet.nta.nic.in only)', url: 'https://nta.ac.in/medicalexam', kind: 'page' },
  { label: 'NEW nta.ac.in ExamPaper directory (expect 403; listing denied)', url: 'https://nta.ac.in/Download/ExamPaper/', kind: 'page' },
  { label: 'NEW neet.nta.ac.in guess (jeemain.nta.ac.in-style subdomain — expect ENOTFOUND)', url: 'https://neet.nta.ac.in/', kind: 'page' },
  { label: 'NEW robots.txt (67 B; only /wp-admin/ disallowed)', url: 'https://neet.nta.nic.in/robots.txt', kind: 'page' },
  { label: 'NEW wp-sitemap.xml (expect 404 error page)', url: 'https://neet.nta.nic.in/wp-sitemap.xml', kind: 'page' },
  { label: 'NEW sitemap_index.xml (expect 404 error page)', url: 'https://neet.nta.nic.in/sitemap_index.xml', kind: 'page' },
  { label: 'NEW sitemap.xml (expect 404 error page)', url: 'https://neet.nta.nic.in/sitemap.xml', kind: 'page' },
  { label: 'NEW Site search: Question Paper 2025 (finds pattern notice only)', url: 'https://neet.nta.nic.in/?s=Question+Paper+2025', kind: 'search' },
  { label: 'NEW Site search: Question Paper 2024 (finds nothing)', url: 'https://neet.nta.nic.in/?s=Question+Paper+2024', kind: 'search' },
  { label: 'NEW Site search: Answer Key 2024 (finds nothing on this host)', url: 'https://neet.nta.nic.in/?s=Answer+Key+2024', kind: 'search' },
  { label: 'NEW Site search: Question Paper (generic; re-verify)', url: 'https://neet.nta.nic.in/?s=Question+Paper', kind: 'search' },
  { label: 'NEW Site search: Answer Key 2025 (re-verify)', url: 'https://neet.nta.nic.in/?s=Answer+Key+2025', kind: 'search' },
  { label: 'NEW Site search: Final Answer Keys 2024 (re-verify)', url: 'https://neet.nta.nic.in/?s=Final+Answer+Keys+2024', kind: 'search' },
  { label: 'NEW WP REST search endpoint (re-verify "REST API is disabled")', url: 'https://neet.nta.nic.in/wp-json/wp/v2/search?search=question%20paper&per_page=100', kind: 'page' },

  // ---- E. NEW: every PDF linked from NEET(UG)-2025 category p1+p2 (anchor titles) ----
  // None is labelled a paper. The challenge notice (2025060317) is the key
  // evidence file: OCR shows the 2025 key/OMR flow is login+captcha-gated.
  { label: 'NEW 2025 Declaration of Result (MP HC order) — 1p scan', url: `${CDN}/uploads/2025/07/2025071435.pdf`, kind: 'notice-2025' },
  { label: 'NEW 2025 Result/Scores/Rank press release 14.06.2025 — 16p scan', url: `${CDN}/uploads/2025/06/2025061472.pdf`, kind: 'notice-2025' },
  { label: 'NEW 2025 Challenge of Provisional Key / OMR / Recorded Response 03.06.2025 — 4p scan, login-gated flow', url: `${CDN}/uploads/2025/06/2025060317.pdf`, kind: 'notice-2025' },
  { label: 'NEW 2025 Release of Admit Cards notice — 1p scan', url: `${CDN}/uploads/2025/04/2025043096.pdf`, kind: 'notice-2025' },
  { label: 'NEW 2025 Reporting of Suspicious Claims notice — 1p scan', url: `${CDN}/uploads/2025/04/2025042661.pdf`, kind: 'notice-2025' },
  { label: 'NEW 2025 Advance Intimation of Examination City — 1p scan', url: `${CDN}/uploads/2025/04/2025042330.pdf`, kind: 'notice-2025' },
  { label: 'NEW 2025 Correction in Particulars notice — 2p scan', url: `${CDN}/uploads/2025/03/2025030619.pdf`, kind: 'notice-2025' },
  { label: 'NEW 2025 Reminder for Registration — 1p scan', url: `${CDN}/uploads/2025/03/2025030596.pdf`, kind: 'notice-2025' },
  { label: 'NEW 2025 Registration Advisory — 1p scan', url: `${CDN}/uploads/2025/03/2025030179.pdf`, kind: 'notice-2025' },
  { label: 'NEW 2025 Online Application Form notice — 2p scan', url: `${CDN}/uploads/2025/02/2025020745.pdf`, kind: 'notice-2025' },
  { label: 'NEW 2025 Clarification on Question Paper PATTERN + duration — 1p scan (pattern only, NOT a paper)', url: `${CDN}/uploads/2025/01/20250125100.pdf`, kind: 'notice-2025' },
  { label: 'NEW 2025 Conduct notice (APAAR ID clarification) 24.01.2025 — 29p scan', url: `${CDN}/uploads/2025/01/2025012456.pdf`, kind: 'notice-2025' },
  { label: 'NEW 2025 Conduct notice 17.01.2025 — 1p, partial text layer', url: `${CDN}/uploads/2025/01/2025011718.pdf`, kind: 'notice-2025' },
  { label: 'NEW 2025 Conduct notice 16.01.2025 — 1p, partial text layer', url: `${CDN}/uploads/2025/01/2025011678.pdf`, kind: 'notice-2025' },
  { label: 'NEW 2025 Updating Aadhaar details notice — 1p scan', url: `${CDN}/uploads/2025/01/2025011491.pdf`, kind: 'notice-2025' },
  { label: 'NEW Syllabus for NEET (UG) 2025 (uploaded 2024/12) — 18p scan', url: `${CDN}/uploads/2024/12/2024123021.pdf`, kind: 'notice-2025' },
  { label: 'NEW Information Bulletin NEET(UG)-2025 (header-global link) — 159p scan', url: `${CDN}/uploads/2025/02/2025020754.pdf`, kind: 'notice-2025' },
  { label: 'NEW KEY 2026 Re-Exam PROVISIONAL (home link; pattern reference)', url: `${CDN}/uploads/2026/06/20260625208933797.pdf`, kind: 'answer-key' },

  // ---- F. NEW: guessed URL patterns (HEAD only; close off naming variants) ----
  { label: 'NEW GUESS NEET landing 2026', url: 'https://neet.nta.nic.in/neetug-2026/', kind: 'guess-page' },
  { label: 'NEW GUESS NEET landing 2024 (expect 404)', url: 'https://neet.nta.nic.in/neetug-2024/', kind: 'guess-page' },
  { label: 'NEW GUESS NEET landing 2023 (expect 404)', url: 'https://neet.nta.nic.in/neetug-2023/', kind: 'guess-page' },
  { label: 'NEW GUESS /question-paper/', url: 'https://neet.nta.nic.in/question-paper/', kind: 'guess-page' },
  { label: 'NEW GUESS /question-papers/', url: 'https://neet.nta.nic.in/question-papers/', kind: 'guess-page' },
  { label: 'NEW GUESS /downloads/', url: 'https://neet.nta.nic.in/downloads/', kind: 'guess-page' },
  { label: 'NEW GUESS category question-paper-2024 (expect 404)', url: 'https://neet.nta.nic.in/document-category/question-paper-2024/', kind: 'guess-page' },
  { label: 'NEW GUESS category question-paper-2025 (expect 404)', url: 'https://neet.nta.nic.in/document-category/question-paper-2025/', kind: 'guess-page' },
  { label: 'NEW GUESS category neetug-2024-public-notices (expect 404)', url: 'https://neet.nta.nic.in/document-category/neetug-2024-public-notices/', kind: 'guess-page' },
  { label: 'NEW GUESS category neetug-2025-question-papers (expect 404)', url: 'https://neet.nta.nic.in/document-category/neetug-2025-question-papers/', kind: 'guess-page' },
  { label: 'NEW GUESS category public-notice-2024 (expect 404)', url: 'https://neet.nta.nic.in/document-category/public-notice-2024/', kind: 'guess-page' },
  { label: 'NEW GUESS category public-notice-2025 (expect 404)', url: 'https://neet.nta.nic.in/document-category/public-notice-2025/', kind: 'guess-page' },
  { label: 'NEW GUESS category neetug-2026-public-notices', url: 'https://neet.nta.nic.in/document-category/neetug-2026-public-notices/', kind: 'guess-page' },
  { label: 'NEW GUESS exams.nta.ac.in/NEET (no trailing slash)', url: 'https://exams.nta.ac.in/NEET', kind: 'guess-page' },
  { label: 'NEW GUESS exams.nta.ac.in/NEETUG/', url: 'https://exams.nta.ac.in/NEETUG/', kind: 'guess-page' },
  { label: 'NEW GUESS exams.nta.ac.in/NEETUG2025/', url: 'https://exams.nta.ac.in/NEETUG2025/', kind: 'guess-page' },
  { label: 'NEW GUESS nta.ac.in/Downloads/ (trailing-slash variant)', url: 'https://nta.ac.in/Downloads/', kind: 'page' },
  { label: 'NEW GUESS nta.ac.in/Download/ExamPaper (no trailing slash)', url: 'https://nta.ac.in/Download/ExamPaper', kind: 'page' },
];

const UA = {
  'user-agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36',
  accept: 'text/html,application/pdf,*/*',
};
const TIMEOUT_MS = 20000;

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

// ---- --links mode: HTML anchor dump (href :: text), pages only ----
function decodeEntities(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ').replace(/&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"').replace(/&ndash;|&mdash;/g, '-');
}
function stripTags(s) {
  return decodeEntities(
    s.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' '),
  ).replace(/\s+/g, ' ').trim();
}
async function dumpLinks(c) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  try {
    const res = await fetch(c.url, { headers: UA, redirect: 'follow', signal: ctrl.signal });
    const html = await res.text();
    const seen = new Set();
    const rows = [];
    const re = /<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let m;
    while ((m = re.exec(html)) !== null) {
      let href = m[1].trim();
      try { href = new URL(href, res.url).href; } catch { continue; }
      const text = stripTags(m[2] || '').slice(0, 300);
      if (!(/\.pdf($|\?)/i.test(href) || /paper|question|archive|pdf|download|notice|key/i.test(text) || /paper|question|archive/i.test(href))) continue;
      const key = href + '|' + text;
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push(`${href} :: ${text}`);
    }
    console.log(`\n### ${res.status} [${c.kind}] ${c.label}\n${c.url} (final: ${res.url}, ${rows.length} matching anchors)`);
    for (const r of rows) console.log(r);
    return rows.length;
  } catch (err) {
    console.log(`\n### ERR [${c.kind}] ${c.label}\n${c.url} (${err?.cause?.code || err?.message || err})`);
    return 0;
  } finally {
    clearTimeout(timer);
  }
}

const argv = process.argv.slice(2);
const linksMode = argv.includes('--links');
const extras = argv
  .filter((a) => a !== '--links')
  .map((url) => ({ label: 'CLI extra', url, kind: 'extra' }));
const all = [...CANDIDATES, ...extras];

if (linksMode) {
  let total = 0;
  for (const c of all) {
    if (c.kind === 'paper' || c.kind === 'answer-key' || c.kind === 'notice-2025') continue;
    total += await dumpLinks(c);
  }
  console.log(`\n--links summary: ${all.length} candidates (${extras.length} CLI extra) | ${total} matching anchor rows`);
} else {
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
}
