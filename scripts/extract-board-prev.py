#!/usr/bin/env python3
"""
Prototype extractor: CBSE Class X PREVIOUS-YEAR papers (Science / Maths
Standard) -> Section-A MCQs. Companion to scripts/extract-board-sqp.py and
docs/BOARD_PYQ_PIPELINE.md; see docs/BOARD_PREV_PAPER_PIPELINE.md.

Differences from the SQP prototype (previous-year ZIPs are messier):
  * Sources are per-subject ZIPs on www.cbse.gov.in (all regional sets
    bundled), NOT single SQP PDFs. The ZIP is downloaded to
    .cache/boardprev/, unpacked, and ONE text-layer set per subject is
    extracted (auto-picked, or --science-pdf / --maths-pdf). Every PDF in
    each ZIP is inventoried in the report (pages / text chars / images):
    series differ wildly -- some sets are scanned image-only (0 chars).
  * Sets are bilingual with Hindi and English versions interleaved page by
    page (Hindi page, then the same English page). Only English pages are
    kept (ASCII-letter ratio heuristic); Hindi pages are dropped before
    anchor-finding, otherwise question numbers repeat.
  * NO marking-scheme PDF exists inside these ZIPs (verified: every entry
    is a question paper). Answer keys are therefore NEVER guessed: if no
    official MS is found in the ZIP (or passed via --marking-scheme), every
    question gets correctIndex=None + code NO_MARKING_SCHEME_IN_ZIP and
    answerVerified=False. sample.json then holds text-clean stems/options
    only -- not yet usable practice items.

Quality gates (a gated-out question is excluded from sample.json when the
gate is a text gate; key gates are reported separately):
  OPTIONS_INVALID        not exactly A-D in order / empty stem or option
  DUPLICATE_OPTIONS      two options identical after cleaning (e.g. the
                         radical glyph in sqrt(5) was dropped -> A == B)
  FRACTION_SPLIT         >=2 CONSECUTIVE isolated short numeric/math lines,
                         >=6 isolated numerics (flattened pH scale), or a
                         numerator/denominator pair inside one option
                         ("(C) 1" / "2" -> "1 2"). A lone complete numeric
                         option ("1%") does NOT fire this.
  IMAGE_DEPENDENT        stem cues figure/diagram/picture/shown-in-option
                         AND an image sits on a block page
  TABLE_LAYOUT           stem says "table" + >=4 isolated numeric lines
  SUPERSCRIPT_FLATTENED  raised smaller span after a digit (2^2 -> "22")
  MISSING_GLYPH_GAP      >=6-space run between non-spaces in a stem line
  GARBLED_GLYPH          private-use / control glyphs, or the legacy-font
                         chars div/o/o/c/e/ae-garbled set, in the block
  GLYPH_SUBSTITUTED      "DABC"-style token (triangle glyph extracted as
                         the letter D) in a similarity/geometry option
  NO_MARKING_SCHEME_IN_ZIP / NO_ANSWER_KEY  (key gates, see above)

Outputs (defaults, all repo-relative):
  .cache/boardprev/sample.json            [{subject, questions:[...]}]
  .cache/boardprev/extraction-report.json (ZIP inventory + per-question)

Run:  py scripts/extract-board-prev.py [--subject science|maths|both]
        [--science-pdf PATH] [--maths-pdf PATH] [--marking-scheme PATH]
Requires: pymupdf (import pymupdf). Nothing is written outside .cache/.
"""
import argparse
import json
import re
import sys
import unicodedata
import urllib.request
import zipfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / ".cache" / "boardprev"
UNPACKED = CACHE / "unpacked"
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0 Safari/537.36"}

# URLs harvested from https://www.cbse.gov.in/cbsenew/question-paper.html
# (index probed 2026-12-10; filename drift by year -- never guess blindly).
SUBJECTS = [
    {
        "key": "science",
        "label": "Science",
        "zip_name": "086_Science_2025.zip",
        "url": "https://www.cbse.gov.in/cbsenew/question-paper/2025/X/086_Science.zip",
        "source_label": "Class X Science board paper 2025",
        "mcq_numbers": list(range(1, 21)),  # Section A Q1-20 (per paper's own instructions)
    },
    {
        "key": "maths",
        "label": "Mathematics Standard",
        "zip_name": "MATHEMATICS_STANDARD_2024.zip",
        "url": "https://www.cbse.gov.in/cbsenew/question-paper/2024/X/MATHEMATICS_STANDARD.zip",
        "source_label": "Class X Mathematics Standard board paper 2024",
        "mcq_numbers": list(range(1, 21)),  # Section A Q1-18 + Q19-20 A/R
    },
]
MS_NAME_RE = re.compile(r"marking|answer[_-]?key|solution", re.I)
VI_RE = re.compile(r"visually|\(B\)", re.I)


# ---------------------------------------------------------------- downloads
def ensure_zip(url: str, filename: str) -> Path:
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / filename
    if path.exists() and path.stat().st_size > 1_000_000:
        return path
    print(f"GET {url}")
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=300) as resp:
        data = resp.read()
    if not data.startswith(b"PK"):
        raise SystemExit(f"Not a ZIP (no PK header): {url}")
    path.write_bytes(data)
    return path


def inventory_pdf(pdf_path: Path) -> dict:
    import pymupdf

    doc = pymupdf.open(pdf_path)
    chars = images = 0
    for page in doc:
        chars += len(page.get_text())
        images += len(page.get_images(full=True))
    pages = len(doc)
    return {
        "name": pdf_path.name,
        "pages": pages,
        "text_chars": chars,
        "images": images,
        "text_bearing": pages > 0 and chars / pages >= 50,
    }


def prepare_subject(cfg: dict, override_pdf: str | None) -> dict:
    """Download/unpack the ZIP, inventory every PDF, pick the set to extract."""
    zip_path = ensure_zip(cfg["url"], cfg["zip_name"])
    with zipfile.ZipFile(zip_path) as zf:
        bad = zf.testzip()
        names = [n for n in zf.namelist() if n.lower().endswith(".pdf")]
        ms_names = [n for n in zf.namelist() if MS_NAME_RE.search(n)]
        zf.extractall(UNPACKED)
    if bad:
        raise SystemExit(f"Corrupt ZIP entry {bad} in {zip_path}")
    pdf_paths = sorted((UNPACKED / n) for n in names)
    inventory = []
    for p in pdf_paths:
        inv = inventory_pdf(p)
        inv["selected"] = False
        inv["excluded_reason"] = None
        if VI_RE.search(p.name):
            inv["excluded_reason"] = "visually-impaired variant set"
        elif not inv["text_bearing"]:
            inv["excluded_reason"] = "scanned/image-only (no text layer)"
        inventory.append(inv)

    chosen = None
    if override_pdf:
        op = Path(override_pdf)
        if not op.is_absolute():
            op = ROOT / op
        chosen = op
        for inv in inventory:
            if inv["name"] == op.name:
                inv["selected"] = True
                inv["excluded_reason"] = None
    else:
        for inv in inventory:
            if inv["excluded_reason"] is None:
                chosen = UNPACKED / inv["name"] if inv["name"] in names else None
                # resolve chosen against actual unpacked paths
                for p in pdf_paths:
                    if p.name == inv["name"]:
                        chosen = p
                        break
                inv["selected"] = True
                break
    if chosen is None or not Path(chosen).exists():
        raise SystemExit(f"No usable set found for {cfg['label']}")
    return {
        "zip_path": str(zip_path.relative_to(ROOT)),
        "zip_bytes": zip_path.stat().st_size,
        "url": cfg["url"],
        "pdf_entries": len(names),
        "marking_scheme_entries": ms_names,
        "inventory": inventory,
        "chosen_pdf": str(Path(chosen).relative_to(ROOT)),
        "chosen_name": Path(chosen).name,
    }


# ---------------------------------------------------------------- text layer
class Line:
    __slots__ = ("page", "text", "raised_flattened")

    def __init__(self, page, text, raised_flattened=False):
        self.page = page
        self.text = text
        self.raised_flattened = raised_flattened

    @property
    def stripped(self):
        return self.text.strip()


def _page_is_english(page_text: str) -> bool:
    """English pages: most letters ASCII. Hindi (Devanagari) pages fail on
    non-ASCII letters; legacy-font Hindi pages fail on private-use glyphs."""
    letters = chars = 0
    for ch in page_text:
        cat = unicodedata.category(ch)
        if cat.startswith("L") or cat == "Co":
            chars += 1
            if ord(ch) < 128:
                letters += 1
    if chars < 50:
        return False
    return letters / chars >= 0.75


def load_lines(pdf_path: Path):
    """(english lines, images_per_page, english_page_numbers)."""
    import pymupdf

    doc = pymupdf.open(pdf_path)
    lines: list[Line] = []
    images_per_page = {}
    english_pages = []
    for pi, page in enumerate(doc):
        images_per_page[pi] = len(page.get_images(full=True))
        if not _page_is_english(page.get_text()):
            continue
        english_pages.append(pi + 1)
        for block in page.get_text("dict")["blocks"]:
            for dline in block.get("lines", []):
                spans = dline.get("spans", [])
                if not spans:
                    continue
                text = "".join(s["text"] for s in spans)
                # \x01 is the inter-word space in the 2024 Maths font;
                # tabs/control chars act as separators too. Private-use
                # glyphs are KEPT so the garbled gate can see them.
                text = re.sub(r"[\x00-\x1f\x7f]", " ", text.replace("\x01", " "))
                if not text.strip():
                    continue
                raised = False
                max_y = max(s["origin"][1] for s in spans)
                max_size = max(s["size"] for s in spans)
                prev_text = ""
                for s in spans:
                    prev_char = next((c for c in reversed(prev_text) if not c.isspace()), "")
                    # Ordinal suffixes ("11th", "31st") are conventionally
                    # raised and read unambiguously -- not a flattening loss.
                    if s["text"].strip().lower() in {"st", "nd", "rd", "th"}:
                        prev_text += s["text"]
                        continue
                    if (
                        s["text"].strip()
                        and s["size"] < max_size - 1.5
                        and s["origin"][1] < max_y - 2.0
                        and prev_char.isdigit()
                    ):
                        raised = True
                    prev_text += s["text"]
                lines.append(Line(pi, text, raised))
    return lines, images_per_page, english_pages


BOILERPLATE_RES = [
    re.compile(r"^\*\d+/\d+/\d+\*$"),
    re.compile(r"^\d+\s+#$"),
    re.compile(r"^\[ P\.T\.O\. \]$"),
    re.compile(r"^\*ECNEICS\*$"),
    re.compile(r"^\d+/\d+/\d+/"),          # Maths 30/2/1/DA2AB/21 header
    re.compile(r"^Page\s+\d+$"),
    re.compile(r"^P\.T\.O\.$"),
    re.compile(r"^20\uf0b41=20$"),          # Science "20x1=20" instruction glyph line
    re.compile(r"^SET~\d+$"),
]


def strip_boilerplate(lines: list[Line]) -> list[Line]:
    out = []
    for ln in lines:
        s = ln.stripped
        if any(r.match(s) for r in BOILERPLATE_RES):
            continue
        out.append(ln)
    return out


# ------------------------------------------------------------------- blocks
SECTION_A_RE = re.compile(r"^SECTION\b.*\bA\s*$")
SECTION_ANY_RE = re.compile(r"^SECTION\b")
ANCHOR_RE = re.compile(r"^(\d{1,2})\.(?:\s+(.*)|\s*)$")


def find_section_start(lines):
    for i, ln in enumerate(lines):
        if SECTION_A_RE.match(ln.stripped):
            return i
    raise SystemExit("SECTION A start not found on English pages")


def find_anchors(lines, start):
    """Sequential dotted anchors 1..39 from Section A (both prev papers)."""
    anchors = []
    expected = 1
    i = start
    while i < len(lines) and expected <= 39:
        m = ANCHOR_RE.match(lines[i].stripped)
        if m and int(m.group(1)) == expected:
            anchors.append((expected, i, (m.group(2) or "").strip()))
            expected += 1
        i += 1
    return anchors


def is_ar_preamble(line_text: str) -> bool:
    t = line_text.lower()
    if t.lstrip().startswith("directions") and "assertion" in t:
        return True
    return ("assertion (a)" in t and "reason (r)" in t) and (
        "following" in t or "consist" in t or "given below" in t or "codes" in t
        or "select the correct" in t or "two statements" in t
    )


def find_ar_preamble(blines):
    for j, ln in enumerate(blines):
        window = ln.text + " " + (blines[j + 1].text if j + 1 < len(blines) else "")
        if is_ar_preamble(ln.text) or is_ar_preamble(window):
            return j
    return None


def ar_preamble_count(segment_lines, full_block_lines=None):
    txt = " ".join(l.stripped for l in (full_block_lines or segment_lines))
    m = re.search(r"(\d{1,2})\s*(?:to|and)\s*(\d{1,2})", txt)
    if m:
        lo, hi = int(m.group(1)), int(m.group(2))
        if 1 <= lo < hi <= 40:
            return hi - lo + 1
    if "two questions" in txt.lower():
        return 2
    return 1


def clean_text(text: str) -> str:
    t = unicodedata.normalize("NFKC", text)
    t = t.replace("\n", " ")
    t = re.sub(r"([A-Za-z])- ([a-z])", r"\1-\2", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def parse_options_paren_line_start(lines):
    """(A) at line start (alone or with text); sequential A-D only, so the
    "(A)" inside "Assertion (A)" and "(i)" sub-lists are not options."""
    options, letters, stem_lines, cur = [], [], [], None
    for ln in lines:
        m = re.match(r"^\(\s*([A-D])\s*\)\s*(.*)$", ln.stripped)
        if m and (not letters or m.group(1) == chr(ord(letters[-1]) + 1)):
            letters.append(m.group(1))
            cur = [m.group(2)] if m.group(2) else []
            options.append(cur)
        elif cur is not None:
            cur.append(ln.stripped)
        else:
            stem_lines.append(ln.stripped)
    return clean_text(" ".join(stem_lines)), [clean_text(" ".join(o)) for o in options], letters


# -------------------------------------------------------------------- gates
LIST_MARKER_RE = re.compile(r"^\(?[ivxIVX]{1,3}\)?\.?$")
GARBLED_CHARS = set("÷øöçèæÐ")  # legacy-font bracket/angle glyphs misread as Latin-1


def is_isolated_short_line(stripped: str) -> bool:
    s = stripped
    if not (1 <= len(s) <= 3):
        return False
    if LIST_MARKER_RE.match(s) or re.fullmatch(r"[A-D]\.?", s) or re.fullmatch(r"\([A-D]\)", s):
        return False
    if any(c.isdigit() for c in s):
        return True
    if s in {"√3", "π", "√"}:
        return True
    if len(s) == 1 and ord(s[0]) > 127:
        return True
    return False


def evaluate_gates(block_lines, stem_raw_lines, block_pages, images_per_page,
                   marks_idx, stem, options, letters):
    codes = []
    seq_ok = letters == ["A", "B", "C", "D"] and len(options) == 4 \
        and all(options) and bool(stem)
    if not seq_ok:
        codes.append("OPTIONS_INVALID")
    if len(options) == 4 and len(set(options)) < 4:
        codes.append("DUPLICATE_OPTIONS")

    content = [ln for j, ln in enumerate(block_lines) if j != marks_idx]
    flags = [is_isolated_short_line(ln.stripped) for ln in content]
    isolated_n = sum(flags)
    fraction_split = any(flags[i] and flags[i + 1] for i in range(len(flags) - 1)) \
        or isolated_n >= 6
    if not fraction_split:
        # Rule (b): a numerator/denominator pair inside ONE option --
        # "(C) 1" then "2" on the next line flattens to "1 2". A complete
        # lone numeric option ("(A)" / "1%") is a single fragment and passes.
        groups, cur = [], None
        for ln in content:
            m = re.match(r"^\(\s*([A-D])\s*\)\s*(.*)$", ln.stripped)
            if m:
                cur = [m.group(2)] if m.group(2) else []
                groups.append(cur)
            elif cur is not None and ln.stripped:
                cur.append(ln.stripped)
        for frags in groups:
            frags = [f for f in frags if f]
            if len(frags) >= 2 and any(is_isolated_short_line(f) for f in frags):
                fraction_split = True
                break
    if fraction_split:
        codes.append("FRACTION_SPLIT")

    stem_txt = " ".join(l.stripped for l in stem_raw_lines).lower()
    if re.search(r"\b(picture|figure|diagram|image)\b|shown in option", stem_txt) and \
            any(images_per_page.get(p, 0) > 0 for p in block_pages):
        codes.append("IMAGE_DEPENDENT")

    if "table" in stem_txt and isolated_n >= 4:
        codes.append("TABLE_LAYOUT")

    if any(ln.raised_flattened for ln in content):
        codes.append("SUPERSCRIPT_FLATTENED")

    for ln in stem_raw_lines:
        if re.search(r"\S {6,}\S", ln.text):
            codes.append("MISSING_GLYPH_GAP")
            break

    garbled = False
    for ln in content:
        for ch in ln.text:
            if 0xE000 <= ord(ch) <= 0xF8FF or ch in GARBLED_CHARS:
                garbled = True
                break
        if garbled:
            break
    if garbled:
        codes.append("GARBLED_GLYPH")

    joined = stem + " " + " ".join(options)
    if re.search(r"(?<![A-Z])D[A-Z]{3}(?![A-Z])", joined) and \
            ("~" in joined or "triangle" in stem_txt or "figure" in stem_txt):
        codes.append("GLYPH_SUBSTITUTED")

    return codes, isolated_n


# -------------------------------------------------------------- answer keys
def parse_marking_scheme(pdf_path: Path) -> dict:
    """Best-effort MS letter parser (SQP patterns). Only used when an
    official MS PDF is supplied/found -- never exercised by these ZIPs."""
    lines, _, _ = load_lines(pdf_path)
    txt = "\n".join(l.stripped for l in lines)
    key = {}
    for pat in (r"(?m)^(\d{1,2})\s*\n([A-D])\.\s*(.*)$",
                r"(?m)^(\d{1,2})\.\s*(?:\(([A-D])\)|([A-D])\))[ \t]*(.*)$"):
        for m in re.finditer(pat, txt):
            qno = int(m.group(1))
            if qno not in key:
                letter = m.group(2) or m.group(3)
                if letter:
                    key[qno] = letter
    return key


# ------------------------------------------------------------------- main
def process_subject(cfg, prep, override_ms: str | None):
    pdf_path = Path(prep["chosen_pdf"])
    if not pdf_path.is_absolute():
        pdf_path = ROOT / pdf_path
    lines, images_per_page, english_pages = load_lines(pdf_path)
    lines = strip_boilerplate(lines)
    if not lines:
        raise SystemExit(f"No English text lines in {pdf_path} (scanned set?)")
    start = find_section_start(lines)
    anchors = find_anchors(lines, start)
    print(f"  anchors found: {[a[0] for a in anchors]}")

    ms_in_zip = prep["marking_scheme_entries"]
    ms_path = None
    if override_ms:
        ms_path = Path(override_ms)
        if not ms_path.is_absolute():
            ms_path = ROOT / ms_path
    elif ms_in_zip:
        ms_path = UNPACKED / ms_in_zip[0]
    key = parse_marking_scheme(ms_path) if ms_path and ms_path.exists() else None

    blocks = {}
    ordered = sorted(anchors, key=lambda a: (a[0], a[1]))
    for pos, (qno, idx, rem) in enumerate(ordered):
        end = ordered[pos + 1][1] if pos + 1 < len(ordered) else len(lines)
        blines = list(lines[idx + 1:end])
        if rem:
            blines.insert(0, Line(lines[idx].page, rem, lines[idx].raised_flattened))
        blocks[qno] = blines

    results = []
    shared = None
    pending_shared = None
    for qno in sorted(blocks):
        if pending_shared is not None:
            shared, pending_shared = pending_shared, None
        blines = blocks[qno]

        preamble_at = find_ar_preamble(blines)
        if preamble_at is not None:
            segment = blines[preamble_at:]
            opt_start = 0
            for j, ln in enumerate(segment):
                if re.search(r"given below\s*:|codes \(A\)|select the correct option|correct option:",
                             ln.stripped, re.I):
                    opt_start = j + 1
            _, s_opts, s_letters = parse_options_paren_line_start(segment[opt_start:])
            if s_letters == ["A", "B", "C", "D"]:
                pending_shared = (s_opts, s_letters, ar_preamble_count(segment, blines))
            blines = blines[:preamble_at]

        cut = len(blines)
        for j, ln in enumerate(blines):
            if SECTION_ANY_RE.match(ln.stripped):
                cut = j
                break
        blines = blines[:cut]

        if qno not in cfg["mcq_numbers"]:
            continue

        # Marks line: a lone "1" (all Section-A MCQs are 1-mark) BEFORE the
        # first option marker -- Maths prints it between stem and options.
        # Searching the whole block misreads fraction denominators ("2",
        # "5") as marks and deletes them.
        boundary = len(blines)
        for j, ln in enumerate(blines):
            if re.match(r"^\(\s*A\s*\)", ln.stripped):
                boundary = j
                break
        marks, marks_idx = None, None
        for j in range(boundary - 1, -1, -1):
            if blines[j].stripped == "1":
                marks, marks_idx = 1, j
                break
        content = [ln for j, ln in enumerate(blines) if j != marks_idx]

        use_shared = bool(shared and shared[2] > 0 and
                          clean_text(" ".join(l.stripped for l in content)).startswith("Assertion"))
        if use_shared:
            options, letters = list(shared[0]), list(shared[1])
            stem = clean_text(" ".join(l.stripped for l in content))
            stem_raw = content
            shared = (shared[0], shared[1], shared[2] - 1)
        else:
            stem_raw = []
            for ln in content:
                if re.match(r"^\(\s*A\s*\)", ln.stripped):
                    break
                stem_raw.append(ln)
            stem, options, letters = parse_options_paren_line_start(content)

        block_pages = {ln.page for ln in blines}
        codes, isolated_n = evaluate_gates(
            blines, stem_raw, block_pages, images_per_page, marks_idx,
            stem, options, letters)

        text_codes = list(codes)
        if key is None:
            codes.append("NO_MARKING_SCHEME_IN_ZIP")
            letter = None
        else:
            letter = key.get(qno)
            if letter is None:
                codes.append("NO_ANSWER_KEY")

        text_clean = not text_codes
        # Sample inclusion: text-clean AND (no MS exists at all -> null key
        # prototype stems, or an official letter was found). Never guessed.
        included = text_clean and (key is None or letter is not None)
        rec = {
            "qno": qno,
            "marks_detected": marks,
            "isolated_lines": isolated_n,
            "fail_codes": codes,
            "text_clean": text_clean,
            "included_in_sample": included,
            "answer_letter": letter,
            "stem_preview": stem[:120],
        }
        if text_clean:
            rec["question"] = stem
            rec["options"] = options
            rec["correctIndex"] = "ABCD".index(letter) if letter else None
        results.append(rec)

    passed = [r for r in results if r["text_clean"]]
    included = [r for r in results if r["included_in_sample"]]
    verified = [r for r in included if r.get("correctIndex") is not None]
    failed = [r for r in results if not r["text_clean"]]
    print(f"[{cfg['label']}] set={prep['chosen_name']} english_pages={english_pages}")
    print(f"  MCQ candidates={len(results)} text_clean={len(passed)} "
          f"in_sample={len(included)} answer_verified={len(verified)} "
          f"text_failed={len(failed)} ms_in_zip={ms_in_zip or 'NONE'}")
    for r in failed:
        print(f"  FAIL Q{r['qno']}: {','.join(r['fail_codes'])} "
              f"(marks={r['marks_detected']}, isolated={r['isolated_lines']}) "
              f"{r['stem_preview'][:80]}")

    questions = [
        {
            "question": r["question"],
            "options": r["options"],
            "correctIndex": r["correctIndex"],
            "source": f"{cfg['source_label']} set {prep['chosen_name']} Q{r['qno']}",
            "answerVerified": r["correctIndex"] is not None,
        }
        for r in included
    ]
    detail = {
        "subject": cfg["label"],
        "zip": prep["zip_path"], "zip_bytes": prep["zip_bytes"], "url": prep["url"],
        "pdf_entries": prep["pdf_entries"],
        "marking_scheme_entries_in_zip": prep["marking_scheme_entries"],
        "chosen_pdf": prep["chosen_pdf"],
        "english_pages": english_pages,
        "candidates": len(results), "text_clean": len(passed),
        "in_sample": len(included), "answer_verified": len(verified),
        "text_failed": len(failed),
        "questions": results,
    }
    source_detail = {
        "subject": cfg["label"], "zip": prep["zip_path"],
        "zip_bytes": prep["zip_bytes"], "url": prep["url"],
        "pdf_entries": prep["pdf_entries"],
        "marking_scheme_entries": prep["marking_scheme_entries"],
        "inventory": prep["inventory"],
        "chosen_pdf": prep["chosen_pdf"],
    }
    return {"subject": cfg["label"], "questions": questions}, detail, source_detail


def main():
    ap = argparse.ArgumentParser(description="CBSE Class X previous-year MCQ extractor (prototype)")
    ap.add_argument("--subject", choices=["science", "maths", "both"], default="both")
    ap.add_argument("--science-zip", default=None, help="override Science ZIP filename under .cache/boardprev/")
    ap.add_argument("--maths-zip", default=None, help="override Maths ZIP filename under .cache/boardprev/")
    ap.add_argument("--science-pdf", default=None, help="explicit set PDF inside the Science ZIP")
    ap.add_argument("--maths-pdf", default=None, help="explicit set PDF inside the Maths ZIP")
    ap.add_argument("--marking-scheme", default=None, help="official MS PDF (per subject run in --subject mode)")
    ap.add_argument("--out", default=None, help="sample.json path (default .cache/boardprev/sample.json)")
    ap.add_argument("--report", default=None, help="report path (default .cache/boardprev/extraction-report.json)")
    args = ap.parse_args()

    CACHE.mkdir(parents=True, exist_ok=True)
    outputs, details, sources = [], [], []
    for cfg in SUBJECTS:
        if args.subject != "both" and args.subject != cfg["key"]:
            continue
        if cfg["key"] == "science":
            if args.science_zip:
                cfg = {**cfg, "zip_name": args.science_zip}
            override = args.science_pdf
        else:
            if args.maths_zip:
                cfg = {**cfg, "zip_name": args.maths_zip}
            override = args.maths_pdf
        prep = prepare_subject(cfg, override)
        out, detail, source_detail = process_subject(cfg, prep, args.marking_scheme)
        outputs.append(out)
        details.append(detail)
        sources.append(source_detail)

    sample_path = Path(args.out) if args.out else CACHE / "sample.json"
    report_path = Path(args.report) if args.report else CACHE / "extraction-report.json"
    sample_path.write_text(json.dumps(outputs, ensure_ascii=False, indent=2), encoding="utf-8")
    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "tool": "scripts/extract-board-prev.py (pymupdf)",
        "sources": sources,
        "subjects": details,
    }
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    total_clean = sum(d["text_clean"] for d in details)
    total_cand = sum(d["candidates"] for d in details)
    total_ver = sum(d["answer_verified"] for d in details)
    print(f"Wrote {sample_path}  ({total_clean}/{total_cand} text-clean, {total_ver} answer-verified)")
    print(f"Wrote {report_path}")


if __name__ == "__main__":
    main()
