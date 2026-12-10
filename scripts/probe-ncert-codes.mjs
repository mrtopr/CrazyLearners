#!/usr/bin/env node
// Probe NCERT textbook.php catalogue codes + chapter PDFs (research only; see docs/PDF_CODE_AUDIT.md).
// Run: node --use-system-ca scripts/probe-ncert-codes.mjs  (flag only needed where Node's CA store lacks the local issuer)
// Catalogue pages are a JS shell: the dropdown (code=0-N), per-book title branches (pm=="code")
// and the iframe rule (../textbook/pdf/<code><NN>.pdf, plus <code>dd.zip) are all in the inline script.
// A candidate PDF is VERIFIED only on GET with content-type application/pdf AND %PDF magic
// (NCERT soft-404s missing files as HTTP 200 text/html).
const UA = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
  Accept: 'application/pdf,text/html,*/*',
};
const CATALOGUE = 'https://ncert.nic.in/textbook.php?ihsp1=1-11';
const CODES = ['iemo1', 'ihsp1', 'ihsa1', 'ihsh1', 'lehs3', 'lhhs3', 'ihga1', 'iebe1', 'jess3'];

async function catalogueEvidence() {
  const res = await fetch(CATALOGUE, { headers: UA, redirect: 'follow' });
  const txt = await res.text();
  console.log(`# Catalogue shell: ${CATALOGUE} -> ${res.status} ${res.headers.get('content-type')} (${txt.length} bytes)`);
  for (const code of CODES) {
    const title = txt.match(new RegExp(`pm=="${code}"[\\s\\S]{0,300}?<strong>([^<]+)</strong>`));
    const drops = txt
      .split(/\r?\n/)
      .filter((line) => line.includes(`textbook.php?${code}=0-`))
      .map((line) => ({ line: line.trim().slice(0, 110), commentedOut: line.trim().startsWith('//') }));
    console.log(
      `- ${code}: title=${title ? title[1].trim() : '(none)'} dropdownLines=${JSON.stringify(drops)}`,
    );
  }
  const iframe = txt.includes('name+ "01.pdf"') || txt.includes('name+"01.pdf"');
  const zip = txt.includes('dd.zip') && txt.includes('Download complete book');
  console.log(`# iframe rule <code>NN.pdf present: ${Boolean(iframe)}; complete-book zip rule <code>dd.zip present: ${Boolean(zip)}`);
}

async function probe(url, attempt = 1) {
  try {
    const res = await fetch(url, {
      headers: { ...UA, Range: 'bytes=0-2047' },
      redirect: 'follow',
    });
    const ct = res.headers.get('content-type') || '';
    let magic = '';
    try {
      const reader = res.body.getReader();
      const { value } = await reader.read();
      if (value) magic = new TextDecoder().decode(value.slice(0, 5));
      await reader.cancel();
    } catch {
      /* headers already captured */
    }
    const verdict = magic.startsWith('%PDF') && ct.includes('application/pdf')
      ? 'PDF-OK'
      : magic.startsWith('PK') && ct.includes('zip')
        ? 'ZIP-OK'
        : 'REJECT(html/other)';
    console.log(
      `${verdict}\t${res.status}\t${ct}\t${res.headers.get('content-range') || ''}\t${url}`,
    );
  } catch (err) {
    if (attempt < 3) return probe(url, attempt + 1); // NCERT/server hiccups are common; retry before calling it an error
    console.log(`ERROR\t${String(err).slice(0, 120)}\t${url}`);
  }
}

const pad = (n) => String(n).padStart(2, '0');
const pdf = (code) => `https://ncert.nic.in/textbook/pdf/${code}.pdf`;
const candidates = [];
// Controls (same run): current codes that must pass, plus the superseded kess101 control.
candidates.push(pdf('iebe101'), pdf('lehs301'), pdf('jess301'), pdf('kess101'), pdf('jhsk101'));
// Books under audit (+ one boundary number past each catalogue range).
for (let i = 1; i <= 10; i++) candidates.push(pdf(`iemo1${pad(i)}`)); // Moments 1-9 (+boundary)
for (let i = 1; i <= 11; i++) candidates.push(pdf(`ihsp1${pad(i)}`)); // Sparsh (catalogue 0-10)
for (let i = 1; i <= 5; i++) candidates.push(pdf(`ihsa1${pad(i)}`)); // Sanchayan 1-4 (+boundary)
for (let i = 1; i <= 17; i++) candidates.push(pdf(`ihsh1${pad(i)}`)); // Sharada 1-16 (+boundary 17)
for (let i = 1; i <= 6; i++) candidates.push(pdf(`lehs3${pad(i)}`)); // Themes III 1-4 (+5,6)
candidates.push(pdf('lhhs305'), pdf('ihsk101'), pdf('kskt101')); // alt-code candidates
for (const code of ['iebe1', 'iemo1', 'ihsp1', 'ihsa1', 'ihsh1', 'lehs3']) {
  candidates.push(`https://ncert.nic.in/textbook/pdf/${code}dd.zip`); // complete-book zips
}

await catalogueEvidence();
console.log('# Candidate probes (Range GET, %PDF/PK magic + content-type):');
for (const url of candidates) await probe(url);
