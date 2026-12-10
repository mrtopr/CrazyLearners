# NCERT Chapter-PDF Code Audit — Moments / Hindi 9 / Sanskrit 9 / History 12 Part III

**Probed:** 2026-12-10 · **Scope:** research only (no `db/`, `lib/` or `app/` edits) ·
**Companion script:** `scripts/probe-ncert-codes.mjs`
(run: `node --use-system-ca scripts/probe-ncert-codes.mjs` — the flag is only needed where
Node's CA store lacks the local issuer certificate; the verdict logic is identical without it).

## Bottom line

| Bundle / book | Claimed code | Verdict | Patch action for maintainer |
|---|---|---|---|
| Class 9 English — *Moments* | `iemo1` | **Unresolved — no PDF.** `iemo101.pdf`–`iemo110.pdf` and zip `iemo1dd.zip` all soft-404 HTML. Dropdown entry is commented out in the catalogue. | Do **not** set `ncertBookCode='iemo1'`. Leave `null`. |
| Class 9 Hindi — *Sparsh* | `ihsp1` | **Unresolved — no PDF.** `ihsp101.pdf`–`ihsp111.pdf` and zip `ihsp1dd.zip` all soft-404 HTML. Dropdown entry commented out. | Do **not** set `ncertBookCode='ihsp1'`. Leave `null`. |
| Class 9 Hindi — *Sanchayan* | `ihsa1` | **Unresolved — no PDF.** `ihsa101.pdf`–`ihsa105.pdf` and zip `ihsa1dd.zip` all soft-404 HTML. Dropdown entry commented out. | Do **not** set `ncertBookCode='ihsa1'`. Leave `null`. |
| Class 9 Sanskrit — *Shemushi* (ours) | `ihsh1` | **Unresolved for Shemushi — `ihsh1` is a different book.** `ihsh1` = *Sharada* (16 new units, all PDFs verified, listed below §5b). Title extraction proves Sharada unit 1/2 ≠ our Shemushi ch.1/2. | Do **not** map our chapters to `ihsh1` by number. Leave `null` unless/until the bundle is rewritten to the Sharada syllabus. |
| Class 12 History Pt III, ch.5 *Independence and Partition* | `lehs305` | **Unresolved — no such file in the current book.** Current *Themes in Indian History-III* (`lehs3`) has 4 chapters (`lehs301`–`304` verified). `lehs305.pdf`, `lehs306.pdf`, Hindi `lhhs305.pdf` all soft-404 HTML. | Do **not** set `ncertChNum=5` on `lehs3`. Leave `null`; fix book-page link range `lehs3=1-5` → `lehs3=1-4`. |

## Method (exactly what was verified)

1. **Catalogue fetch (Mozilla UA)** of `https://ncert.nic.in/textbook.php?<code>=…` pages.
   These pages are a JS shell (~612,714 bytes for every code): the inline script contains
   (a) the class/subject/book dropdowns (`textbook.php?<code>=0-<N>` where *N* = chapter count,
   cover = `0`), (b) a title branch per code (`if(pm=="<code>") … <strong>Title</strong>`),
   (c) the chapter-list generator (`textbook.php?pm=<i>-<cha>`), and
   (d) the iframe rule `omyFrame.src = "../textbook/pdf/" + name + "01.pdf"` … `"16.pdf"`, etc.,
   plus a complete-book link `../textbook/pdf/<code>dd.zip` (“Download complete book”).
   So the “actual hrefs” are generated as `https://ncert.nic.in/textbook/pdf/<code><NN>.pdf`.
2. **Per-candidate GET verification** (full GET in the execute runtime, Range GET `bytes=0-2047`
   + first-chunk magic check in `scripts/probe-ncert-codes.mjs`; both agree):
   **VERIFIED = HTTP 200/206 AND `content-type: application/pdf` AND body starts `%PDF-`.**
   NCERT serves HTTP **200 `text/html`** (381,441-byte homepage, magic `<!DOCTYPE`) for missing
   files at the PDF path — that soft-404 signature is a hard **REJECT** even though status is 200.
   Zips verified analogously (`application/zip`, `PK\x03\x04` magic).
3. **Same-run controls** (see Calibration): `iebe101`, `lehs301`–`304`, `jhsk101`, `ihga101/102`,
   `jess301` all pass in the same runs where the rejected candidates fail — the HTML/PDF
   discrimination is calibrated, failures are per-file, not a client/network artefact.

### Calibration — including the requested `kess101` control

| Control URL | Result in this run | Reading |
|---|---|---|
| `https://ncert.nic.in/textbook/pdf/kess101.pdf` (+ `kess102.pdf`, `kess1cc.jpg`) | **REJECT** — 200 `text/html`, 381,441 bytes (cover 404) | `kess*` is **superseded**: current Class-10 Social Science dropdown uses `jess1=0-7 … jess3=0-5` etc.; there is no `kess1` title/dropdown branch in the catalogue. `kess101` passing in older notes is stale. |
| `https://ncert.nic.in/textbook/pdf/jess301.pdf` (current Class-10 History-II ch.1) | **PDF-OK** — 206, 5,649,051 bytes | Replacement control passes. |
| `https://ncert.nic.in/textbook/pdf/iebe101.pdf` (Class-9 English, now *Kaveri*) | **PDF-OK** — 4,828,926 bytes | Passes. |
| `https://ncert.nic.in/textbook/pdf/jhsk101.pdf` (Class-10 *Shemushi* ch.1) | **PDF-OK** — 1,077,442 bytes | Shemushi naming control passes (Class 10 only). |
| `https://ncert.nic.in/textbook/pdf/ihga101.pdf`, `ihga102.pdf`, `ihga112.pdf` (Class-9 Hindi *Ganga*) | **PDF-OK** — `ihga113.pdf` REJECT (boundary past `ihga1=0-12`) | New Class-9 Hindi book passes; boundary discipline works. |

`ihsh102.pdf` timed out once on a full GET in the execute runtime; on Range GET (206,
`%PDF-`, 15,170,715 bytes) and a later full download it verifies — transient server slowness,
counted as verified on the successful probes. One transient fetch error also occurred for
`iemo103.pdf` in the first Node-script run; the retry-enabled rerun returns the same HTML
soft-404 as every other `iemo1*` file.

## Catalogue evidence (exact URLs fetched)

Fetched in this audit (all return the same JS shell; the per-book evidence is the embedded
dropdown/title/iframe script extracted from them):

- `https://ncert.nic.in/textbook.php?ihsp1=1-11` and `?ihsp1=0-10`
- `https://ncert.nic.in/textbook.php?ihsa1=1-4` and `?ihsa1=0-4`
- `https://ncert.nic.in/textbook.php?ihsh1=1-16` and `?ihsh1=0-16`
- `https://ncert.nic.in/textbook.php?lehs3=1-5` and `?lehs3=0-13`
- `https://ncert.nic.in/textbook.php?kess1=1-5`, `https://ncert.nic.in/textbook.php?iebe1=1-9`

Extracted dropdown/title lines (verbatim from that shell; `//` = commented out of the live dropdown):

```
Class 9 English:   Kaveri              textbook.php?iebe1=0-8    (active)
                   Moments             textbook.php?iemo1=0-9    // COMMENTED OUT
Class 9 Hindi:     Ganga               textbook.php?ihga1=0-12   (active)
                   Kshitij             textbook.php?ihks1=0-13   // COMMENTED OUT
                   Sprash [sic]        textbook.php?ihsp1=0-10   // COMMENTED OUT
                   Kritika             textbook.php?ihkr1=0-3    // COMMENTED OUT
                   Sanchayan           textbook.php?ihsa1=0-4    // COMMENTED OUT
Class 9 Sanskrit:  Sharada             textbook.php?ihsh1=0-16   (active)
                   Risikulya(R2)       textbook.php?isanskritr21=0-10 (active)
Class 12 History:  Themes in Indian History-III        textbook.php?lehs3=0-4 (active)
                   Bharatiya Itihas ke kuchh Vishay-III textbook.php?lhhs3=0-4 (active)
Class 10 S.Sci.:   India and the Contemporary World-II textbook.php?jess3=0-5 (active; replaces kess3)
```

Titles confirmed from `pm=="<code>"` branches: `iemo1`=“Moments Supplementary Reader”,
`ihsp1`=“Sprash”, `ihsa1`=“Sanchayan”, `ihsh1`=**“Sharada”** (not Shemushi),
`lehs3`=“Themes in Indian History-III”.

## 1. Class 9 English — *Moments* (`iemo1`, 9 stories)

Catalogue: `https://ncert.nic.in/textbook.php?iemo1=0-9` (commented out in dropdown).
All candidates **REJECT** (200 `text/html`, soft-404). Complete-book zip `iemo1dd.zip` also REJECT
(contrast control `iebe1dd.zip` = ZIP-OK, 36,141,100 bytes). Cover `iemo1cc.jpg` = 404.
Alt path `https://ncert.nic.in/ncerts/l/iemo101.pdf` also REJECT.

| Unit (`additionalPdfs` target) | Story | Candidate tried | Verdict |
|---|---|---|---|
| 1 | The Lost Child | https://ncert.nic.in/textbook/pdf/iemo101.pdf | no per-chapter PDF exists (book zip/page only — zip also dead) |
| 2 | The Adventures of Toto | https://ncert.nic.in/textbook/pdf/iemo102.pdf | no per-chapter PDF exists |
| 3 | Iswaran the Storyteller | https://ncert.nic.in/textbook/pdf/iemo103.pdf | no per-chapter PDF exists |
| 4 | In the Kingdom of Fools | https://ncert.nic.in/textbook/pdf/iemo104.pdf | no per-chapter PDF exists |
| 5 | The Happy Prince | https://ncert.nic.in/textbook/pdf/iemo105.pdf | no per-chapter PDF exists |
| 6 | The Last Leaf | https://ncert.nic.in/textbook/pdf/iemo106.pdf | no per-chapter PDF exists |
| 7 | A House Is Not a Home | https://ncert.nic.in/textbook/pdf/iemo107.pdf | no per-chapter PDF exists |
| 8 | The Beggar | https://ncert.nic.in/textbook/pdf/iemo108.pdf | no per-chapter PDF exists |
| 9 | The Eyes Are Not Here | https://ncert.nic.in/textbook/pdf/iemo109.pdf | no per-chapter PDF exists |
| — (boundary) | — | https://ncert.nic.in/textbook/pdf/iemo110.pdf · https://ncert.nic.in/textbook/pdf/iemo1dd.zip | REJECT (HTML) |

**Patch:** keep `ncertBookCode=null, ncertChNum=null` for all 9 Moments entries.
Note: the manifest currently points Moments entries at `textbook.php?iebe1=1-8`
(*Kaveri*/*Beehive* page) — that is a different book; changing it to `iemo1=1-9` would
also be wrong (renders a chapter list whose PDFs are all dead). Safest: keep null with no
NCERT-PDF `externalUrl` (or the generic `/ncert` reader link only).

## 2. Class 9 Hindi — *Sparsh* (`ihsp1`) and *Sanchayan* (`ihsa1`)

Catalogue: `https://ncert.nic.in/textbook.php?ihsp1=0-10`, `?ihsa1=0-4` (both commented out).
All candidates **REJECT** (200 `text/html`, soft-404); zips `ihsp1dd.zip` / `ihsa1dd.zip` also
REJECT; `ihsp1cc.jpg` = 404. Older main book `ihks101.pdf` (*Kshitij*, also commented out) REJECT.
Sequential positions below are the by-number candidates a patch would use; the mapping itself is
moot because every file is dead. (Successor book *Ganga* `ihga1` 1–12 is live — `ihga101/102/112`
PDF-OK — but it is a different syllabus/book, not Sparsh, so it is **not** a patch for these entries.)

| Our ch. | Lesson | Candidate tried | Verdict |
|---|---|---|---|
| 1 | Dhool (Prose) | https://ncert.nic.in/textbook/pdf/ihsp101.pdf | no per-chapter PDF exists (book zip/page only — zip also dead) |
| 2 | Do Bachchon Ka Gehra Prem (Prose) | https://ncert.nic.in/textbook/pdf/ihsp102.pdf | no per-chapter PDF exists |
| 3 | Reed Ki Haddi (Prose) | https://ncert.nic.in/textbook/pdf/ihsp103.pdf | no per-chapter PDF exists |
| 4 | Tum Kab Aaoge Atithi (Prose) | https://ncert.nic.in/textbook/pdf/ihsp104.pdf | no per-chapter PDF exists |
| 5 | Naye Ilake Mein (Prose) | https://ncert.nic.in/textbook/pdf/ihsp105.pdf | no per-chapter PDF exists |
| 6 | Saakhi (Poem) | https://ncert.nic.in/textbook/pdf/ihsp106.pdf | no per-chapter PDF exists |
| 7 | Pad (Poem) | https://ncert.nic.in/textbook/pdf/ihsp107.pdf | no per-chapter PDF exists |
| 8 | Meri Maa (Poem) | https://ncert.nic.in/textbook/pdf/ihsp108.pdf | no per-chapter PDF exists |
| 9 | Ek Phool Ki Chah (Poem) | https://ncert.nic.in/textbook/pdf/ihsp109.pdf | no per-chapter PDF exists |
| 10 | Geet (Poem) | https://ncert.nic.in/textbook/pdf/ihsp110.pdf | no per-chapter PDF exists |
| 11 | Agnipath (Poem) | https://ncert.nic.in/textbook/pdf/ihsp111.pdf | no per-chapter PDF exists |
| 12 | Gillu (Sanchayan) | https://ncert.nic.in/textbook/pdf/ihsa101.pdf | no per-chapter PDF exists (book zip/page only — zip also dead) |
| 13 | Smriti (Sanchayan) | https://ncert.nic.in/textbook/pdf/ihsa102.pdf | no per-chapter PDF exists |
| 14 | Kallu Kumhar Ki Unakoti (Sanchayan) | https://ncert.nic.in/textbook/pdf/ihsa103.pdf | no per-chapter PDF exists |
| 15 | Mera Chhota Sa Niji Pustakalaya (Sanchayan) | https://ncert.nic.in/textbook/pdf/ihsa104.pdf | no per-chapter PDF exists |

(Boundary probes also REJECT: `ihsa105.pdf`, `ihsp1dd.zip`, `ihsa1dd.zip`, `ihks101.pdf`.)

**Patch:** keep `null/null` for all 15 Hindi-9 entries. The current book-page externalUrls
(`ihsp1=0-10`, `ihsa1=0-4`) lead to a catalogue page whose chapter PDFs are dead — prefer
dropping that externalUrl (keep only the `/ncert` reader href) over inventing a code.

## 3. Class 9 Sanskrit — ours (*Shemushi*) vs. catalogue `ihsh1` (*Sharada*)

Catalogue: `https://ncert.nic.in/textbook.php?ihsh1=0-16`. Title branch: `ihsh1` = **Sharada**.
There is no Class-9 *Shemushi* code in the catalogue (`ihsk101.pdf` REJECT; `kskt101.pdf` REJECT;
Class-10 *Shemushi* is `jhsk1=0-10`, `jhsk101.pdf` PDF-OK). *Sharada* is a different, newer book
(16 units). Proof by title extraction from the verified PDFs themselves (PyMuPDF, first pages):

- `ihsh101.pdf` p.1 header “शारदा कक्षा ९”, unit title **सत्यं शिवं सुन्दरं संस्कृतम्** —
  our Shemushi ch.1 is *Bharati Vasantagiti*. ≠
- `ihsh102.pdf` p.1 unit title **सुखस्य मूलं धर्मः धर्मस्य मूलम् अर्थः** —
  our Shemushi ch.2 is *Svarnakakah*. ≠

By-number patching Shemushi→`ihsh1` would therefore link the wrong lessons.

### 3a. Our 11 Shemushi chapters — no verified per-chapter PDF

| Our ch. | Chapter | By-number candidate tried | Verdict |
|---|---|---|---|
| 1 | Bharati Vasantagiti | https://ncert.nic.in/textbook/pdf/ihsh101.pdf | REJECT as Shemushi mapping — file exists but is *Sharada* u.1 (see above) |
| 2 | Svarnakakah | https://ncert.nic.in/textbook/pdf/ihsh102.pdf | REJECT as Shemushi mapping — *Sharada* u.2 (see above) |
| 3 | Godohanam | https://ncert.nic.in/textbook/pdf/ihsh103.pdf | no verified Shemushi PDF (candidate is *Sharada* u.3) |
| 4 | Kartavyaparayanah Munih | https://ncert.nic.in/textbook/pdf/ihsh104.pdf | no verified Shemushi PDF (*Sharada* u.4) |
| 5 | Nasti Tyagasamam Sukham | https://ncert.nic.in/textbook/pdf/ihsh105.pdf | no verified Shemushi PDF (*Sharada* u.5) |
| 6 | Kakabhasha | https://ncert.nic.in/textbook/pdf/ihsh106.pdf | no verified Shemushi PDF (*Sharada* u.6) |
| 7 | Dharmabuddhih | https://ncert.nic.in/textbook/pdf/ihsh107.pdf | no verified Shemushi PDF (*Sharada* u.7) |
| 8 | Kutajah | https://ncert.nic.in/textbook/pdf/ihsh108.pdf | no verified Shemushi PDF (*Sharada* u.8) |
| 9 | Bhramanam Vivadashcha | https://ncert.nic.in/textbook/pdf/ihsh109.pdf | no verified Shemushi PDF (*Sharada* u.9) |
| 10 | Sampattau Cha Vipattau Cha | https://ncert.nic.in/textbook/pdf/ihsh110.pdf | no verified Shemushi PDF (*Sharada* u.10) |
| 11 | Vidya Dadati Viniyam | https://ncert.nic.in/textbook/pdf/ihsh111.pdf | no verified Shemushi PDF (*Sharada* u.11) |

Alt-code candidates also REJECT: `ihsk101.pdf`, `kskt101.pdf`. (Titles of *Sharada* units 3–16 were
not extracted; units 1–2 alone prove the books differ. Third-party “Sharada TOC” pages were not relied on.)

### 3b. *Sharada* (`ihsh1`) units 1–16 — verified PDFs (for a future syllabus migration only)

| Unit | Verified PDF URL | Bytes |
|---|---|---|
| 1 सत्यं शिवं सुन्दरं संस्कृतम् | https://ncert.nic.in/textbook/pdf/ihsh101.pdf | 11,915,114 |
| 2 सुखस्य मूलं धर्मः धर्मस्य मूलम् अर्थः | https://ncert.nic.in/textbook/pdf/ihsh102.pdf | 15,170,715 |
| 3 | https://ncert.nic.in/textbook/pdf/ihsh103.pdf | 21,044,223 |
| 4 | https://ncert.nic.in/textbook/pdf/ihsh104.pdf | 21,152,224 |
| 5 | https://ncert.nic.in/textbook/pdf/ihsh105.pdf | 11,605,059 |
| 6 | https://ncert.nic.in/textbook/pdf/ihsh106.pdf | 20,513,082 |
| 7 | https://ncert.nic.in/textbook/pdf/ihsh107.pdf | 16,011,897 |
| 8 | https://ncert.nic.in/textbook/pdf/ihsh108.pdf | 14,269,375 |
| 9 | https://ncert.nic.in/textbook/pdf/ihsh109.pdf | 19,242,350 |
| 10 | https://ncert.nic.in/textbook/pdf/ihsh110.pdf | 15,997,042 |
| 11 | https://ncert.nic.in/textbook/pdf/ihsh111.pdf | 12,483,865 |
| 12 | https://ncert.nic.in/textbook/pdf/ihsh112.pdf | 6,495,817 |
| 13 | https://ncert.nic.in/textbook/pdf/ihsh113.pdf | 6,839,751 |
| 14 | https://ncert.nic.in/textbook/pdf/ihsh114.pdf | 6,469,063 |
| 15 | https://ncert.nic.in/textbook/pdf/ihsh115.pdf | 7,002,311 |
| 16 | https://ncert.nic.in/textbook/pdf/ihsh116.pdf | 9,280,585 |

Boundary `ihsh117.pdf` REJECT; `ihsh100.pdf`/`ihsh1pp.pdf`/`ihsh1pr.pdf` REJECT;
complete-book zip **verified**: https://ncert.nic.in/textbook/pdf/ihsh1dd.zip
(`application/zip`, `PK\x03\x04`, 215,168,189 bytes). Cover `ihsh1cc.jpg` also live.
Second new-code book *Risikulya(R2)* `isanskritr2101.pdf` PDF-OK (17,327,841 bytes) — likewise not Shemushi.

**Patch:** keep Shemushi entries `null/null`. Only if the bundle is rewritten to the *Sharada*
syllabus should `ncertBookCode='ihsh1'` with `ncertChNum=1..16` (URLs above) be used.

## 4. Class 12 History Part III — *Independence and Partition* (`lehs305`)

Catalogue: `https://ncert.nic.in/textbook.php?lehs3=0-4` — the current *Themes in Indian
History-III* has **4 chapters**. There is no chapter 5 in the current book (the old ch.5 was
removed in rationalisation); `lehs305.pdf` is a dead by-number guess, not a renamed file.

| Pt-III ch. | Chapter (manifest title) | PDF URL | Verdict |
|---|---|---|---|
| 1 | Colonialism and the Countryside | https://ncert.nic.in/textbook/pdf/lehs301.pdf | **VERIFIED PDF** (3,688,788 bytes) |
| 2 | Rebels and the Raj | https://ncert.nic.in/textbook/pdf/lehs302.pdf | **VERIFIED PDF** (3,510,317 bytes) |
| 3 | Colonial Cities | https://ncert.nic.in/textbook/pdf/lehs303.pdf | **VERIFIED PDF** (4,258,469 bytes) |
| 4 | Mahatma Gandhi and the Nationalist Movement | https://ncert.nic.in/textbook/pdf/lehs304.pdf | **VERIFIED PDF** (3,012,822 bytes) |
| 5 | Independence and Partition | https://ncert.nic.in/textbook/pdf/lehs305.pdf | **no per-chapter PDF exists** — REJECT (200 HTML soft-404) |
| — (boundary/alt) | — | `lehs306.pdf` · Hindi `lhhs305.pdf` (vs control `lhhs301.pdf` PDF-OK) | REJECT (HTML) |

Complete-book zip verified: https://ncert.nic.in/textbook/pdf/lehs3dd.zip
(`application/zip`, 15,820,340 bytes — contents are the 4 current chapters).

**Patch:** ch.5 stays `ncertBookCode=null, ncertChNum=null`. If keeping the book-page
externalUrl, correct its range from `https://ncert.nic.in/textbook.php?lehs3=1-5`
to `https://ncert.nic.in/textbook.php?lehs3=1-4` (the `1-5` page renders a dead
“Chapter 5” link). Do not point ch.5 at `lehs304.pdf` (Gandhi chapter ≠ Partition).

## Maintainer checklist (bundles + manifest)

- `iemo1`, `ihsp1`, `ihsa1`: **never patch in** — every chapter file and the `dd.zip` are dead
  soft-404s; the codes survive only as commented-out dropdown lines + title branches.
- `ihsh1`: verified codes found **for Sharada only** — `ncertBookCode='ihsh1'`, `ncertChNum=1..16`,
  URLs in §3b. Not usable for the current Shemushi-titled Sanskrit-9 chapters.
- `lehs3`: chapters 1–4 already correct (`lehs301`–`304`); ch.5 has **no** code — keep null.
- Re-run `scripts/probe-ncert-codes.mjs` before any future patch: NCERT delists codes without
  notice (class-10 `kess*`→`jess*` and the Class-9 *Kaveri*/*Ganga*/*Sharada* replacements in
  this audit are exactly that); treat any 200 `text/html` at a `.pdf` URL as failure.
