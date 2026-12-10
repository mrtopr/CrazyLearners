#!/usr/bin/env python3
"""
Prototype extractor: CBSE Class X 2025-26 Sample Question Papers (SQP) -> MCQs.

Downloads (if missing) the official SQP + Marking Scheme (MS) PDFs from
cbseacademic.nic.in into .cache/board/, extracts Section 1-mark MCQs from the
SQP text layer with PyMuPDF (pymupdf / fitz), cross-references the correct
option letter from the MS answer key, and writes:
  .cache/board/sample.json            [{subject, questions:[{question, options,
                                        correctIndex, source}]}]  (clean passes only)
  .cache/board/extraction-report.json (per-question pass/fail + reason codes)

Quality gates: a question is counted as FAILED (not guessed) if any hold:
  OPTIONS_INVALID        not exactly 4 options A-D in order / empty stem or option
  FRACTION_SPLIT         >=2 isolated short numeric/math-glyph lines (numerator or
                         denominator on its own line -> flattening is ambiguous)
  IMAGE_DEPENDENT        stem cues picture/figure/diagram/image AND the block's
                         pages contain an embedded image
  TABLE_LAYOUT           table header (Sample / colour in ...) flattened to lines
  SUPERSCRIPT_FLATTENED  superscript span (smaller, raised origin) immediately
                         after a digit in the raw line (e.g. 2^2 -> "22", 90^deg -> "90o")
  MISSING_GLYPH_GAP      >=6-space run between non-space chars in a stem line
                         (a glyph such as a reaction arrow was not extracted)
  NO_ANSWER_KEY          marking scheme gives no letter for this question

Run:  py scripts/extract-board-sqp.py     (from repo root; requires pymupdf)
"""
import json
import re
import sys
import unicodedata
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / ".cache" / "board"
BASE = "https://cbseacademic.nic.in/web_material/SQP/ClassX_2025_26"
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0 Safari/537.36"}

# Expected 1-mark MCQ numbers, from each SQP's own structure:
#  Science: 1-mark questions in Sections A (Q1-9), B (Q17-24), C (Q30-32).
#  Maths Standard: instruction 3 states Section A Q1-18 MCQs + Q19-20 A/R.
SUBJECTS = [
    {
        "label": "Science",
        "source_label": "Class X Science SQP 2025-26",
        "sqp": "Science-SQP.pdf",
        "ms": "Science-MS.pdf",
        "anchor": "lone",          # question number alone on its own line
        "opt_style": "letter_dot", # A. ... B. ... on separate lines
        "mcq_numbers": list(range(1, 10)) + list(range(17, 25)) + [30, 31, 32],
    },
    {
        "label": "Mathematics Standard",
        "source_label": "Class X Mathematics Standard SQP 2025-26",
        "sqp": "MathsStandard-SQP.pdf",
        "ms": "MathsStandard-MS.pdf",
        "anchor": "dotted",        # "1." at line start
        "opt_style": "paren",      # (A) ... (B) ... inline
        "mcq_numbers": list(range(1, 21)),
    },
]


def ensure_pdf(filename: str) -> Path:
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / filename
    if path.exists() and path.stat().st_size > 0:
        return path
    url = f"{BASE}/{filename}"
    print(f"GET {url}")
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = resp.read()
    if not data.startswith(b"%PDF"):
        raise SystemExit(f"Not a PDF (no %PDF header): {url}")
    path.write_bytes(data)
    return path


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


def load_lines(pdf_path: Path):
    """Return (lines, images_per_page) using pymupdf dict spans (aligned)."""
    import pymupdf

    doc = pymupdf.open(pdf_path)
    lines: list[Line] = []
    images_per_page = {}
    for pi, page in enumerate(doc):
        images_per_page[pi] = len(page.get_images(full=True))
        for block in page.get_text("dict")["blocks"]:
            for dline in block.get("lines", []):
                spans = dline.get("spans", [])
                if not spans:
                    continue
                text = "".join(s["text"] for s in spans)
                if not text.strip():
                    continue
                # Superscript-flattened detection: a smaller span raised well
                # above the line baseline (>=2pt) immediately after a digit.
                raised = False
                max_y = max(s["origin"][1] for s in spans)
                max_size = max(s["size"] for s in spans)
                prev_text = ""
                for s in spans:
                    # Whitespace spans inherit neighbouring superscript metrics;
                    # only flag real glyphs, judged by last non-space char before.
                    prev_char = next((c for c in reversed(prev_text) if not c.isspace()), "")
                    if (
                        s["text"].strip()
                        and s["size"] < max_size - 1.5
                        and s["origin"][1] < max_y - 2.0
                        and prev_char.isdigit()
                    ):
                        raised = True
                    prev_text += s["text"]
                lines.append(Line(pi, text, raised))
    return lines, images_per_page


def strip_boilerplate(lines: list[Line]) -> list[Line]:
    out = []
    prev_stripped = ""
    for ln in lines:
        s = ln.stripped
        if re.fullmatch(r"Page \d+ of \d+", s):
            continue
        if s.startswith("*Please note that the assessment scheme"):
            prev_stripped = s
            continue
        if s == "i.e. 2025-26." and prev_stripped.startswith("*Please note"):
            prev_stripped = s
            continue
        out.append(ln)
        prev_stripped = s
    return out


# ------------------------------------------------------------------ blocks
SECTION_RE = re.compile(r"^\(?Section\s*[-–]\s*[A-E]\)?\.?$|^\(Section\s*[A-E]\)$")


def find_section_start(lines, style):
    for i, ln in enumerate(lines):
        s = ln.stripped
        if style == "lone" and re.match(r"^Section\s*[-–]\s*A\b", s):
            return i
        if style == "dotted" and (s == "(Section A)" or re.match(r"^Section A consists", s)):
            return i
    raise SystemExit("Section A start not found")


def find_anchors(lines, start, style):
    """Sequential expected-number anchors: (qno, line_idx, remainder_text)."""
    anchors = []
    expected = 1
    i = start
    while i < len(lines):
        s = lines[i].stripped
        matched = None
        if style == "lone":
            if s == str(expected):
                # next non-empty line must not itself be a lone digit (marks/next Q)
                nxt = lines[i + 1].stripped if i + 1 < len(lines) else ""
                if nxt and not re.fullmatch(r"\d{1,2}", nxt):
                    matched = (expected, i, "")
        else:  # dotted
            m = re.match(r"^(\d{1,2})\.(\s.*|\(.*|)$", s)
            if m and int(m.group(1)) == expected:
                matched = (expected, i, s[m.end(1) + 1:].strip())
        if matched:
            anchors.append(matched)
            expected += 1
            i += 1
        else:
            i += 1
    return anchors


def is_ar_preamble(line_text: str) -> bool:
    t = line_text.lower()
    return ("assertion (a)" in t and "reason (r)" in t) and (
        "following" in t or "consist" in t or "directions" in t
    )


def find_ar_preamble(blines):
    """Index of the A/R preamble start. A question's own Assertion/Reason stem
    must not trigger this: require preamble wording on one line, or a
    DIRECTIONS line mentioning Assertion (Maths wraps it over two lines)."""
    for j, ln in enumerate(blines):
        if is_ar_preamble(ln.text):
            return j
        t = ln.text.lower()
        if t.lstrip().startswith("directions") and "assertion" in t:
            return j
    return None


def ar_preamble_count(segment_lines):
    txt = " ".join(l.stripped for l in segment_lines).lower()
    if "two questions" in txt or re.search(r"question numbers? \d+ and \d+", txt) \
            or re.search(r"in the question number \d+ and \d+", txt):
        return 2
    return 1


def clean_text(text: str) -> str:
    t = unicodedata.normalize("NFKC", text)
    t = t.replace("\n", " ")
    t = re.sub(r"([A-Za-z])- ([a-z])", r"\1-\2", t)  # keep line-break hyphen (non-biodegradable)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def parse_options_letter_dot(lines):
    options = []
    letters = []
    stem_lines = []
    cur = None
    for ln in lines:
        m = re.match(r"^([A-D])\.\s+(.*)$", ln.stripped)
        if m and (not letters or m.group(1) == chr(ord(letters[-1]) + 1)):
            letters.append(m.group(1))
            cur = [m.group(2)]
            options.append(cur)
        elif cur is not None:
            cur.append(ln.stripped)
        else:
            stem_lines.append(ln.stripped)
    opts = [clean_text(" ".join(o)) for o in options]
    return clean_text(" ".join(stem_lines)), opts, letters


def parse_options_paren(lines):
    txt = "\n".join(l.text for l in lines)
    matches = list(re.finditer(r"\(\s*([A-D])\s*\)", txt))
    if not matches:
        return clean_text(txt), [], []
    stem = txt[: matches[0].start()]
    letters = [m.group(1) for m in matches]
    opts = []
    for j, m in enumerate(matches):
        end = matches[j + 1].start() if j + 1 < len(matches) else len(txt)
        opts.append(clean_text(txt[m.end():end]))
    return clean_text(stem), opts, letters


def parse_options_paren_line_start(lines):
    """Shared A/R options (Maths): each option begins its own line, and the
    option text itself contains '(A)'/'(R)' mentions, so only line-start
    markers count."""
    options, letters, stem_lines, cur = [], [], [], None
    for ln in lines:
        m = re.match(r"^\(\s*([A-D])\s*\)\s*(.*)$", ln.stripped)
        if m and (not letters or m.group(1) == chr(ord(letters[-1]) + 1)):
            letters.append(m.group(1))
            cur = [m.group(2)]
            options.append(cur)
        elif cur is not None:
            cur.append(ln.stripped)
        else:
            stem_lines.append(ln.stripped)
    return clean_text(" ".join(stem_lines)), [clean_text(" ".join(o)) for o in options], letters


def parse_options(lines, style):
    if style == "letter_dot":
        return parse_options_letter_dot(lines)
    return parse_options_paren(lines)


# ------------------------------------------------------------------- gates
LIST_MARKER_RE = re.compile(r"^\(?[ivxIVX]{1,3}\)?\.?$")


def is_isolated_fraction_line(stripped: str) -> bool:
    s = stripped
    if not (1 <= len(s) <= 3):
        return False
    if LIST_MARKER_RE.match(s) or re.fullmatch(r"[A-D]\.?", s):
        return False
    if any(c.isdigit() for c in s):
        return True
    if s in {"√3", "𝜋", "π", "√"}:
        return True
    if len(s) == 1 and ord(s[0]) > 127:  # single math glyph, e.g. 𝑥 / 𝜋
        return True
    return False


def evaluate_gates(block_lines, stem_raw_lines, block_pages, images_per_page,
                   marks_idx, stem, options, letters):
    codes = []
    seq_ok = letters == ["A", "B", "C", "D"] and len(options) == 4 \
        and all(options) and bool(stem)
    if not seq_ok:
        codes.append("OPTIONS_INVALID")

    content = [ln for j, ln in enumerate(block_lines) if j != marks_idx]
    isolated = sum(1 for ln in content if is_isolated_fraction_line(ln.stripped))
    if isolated >= 2:
        codes.append("FRACTION_SPLIT")

    stem_txt = " ".join(l.stripped for l in stem_raw_lines).lower()
    if re.search(r"\b(picture|figure|diagram|image)\b", stem_txt) and \
            any(images_per_page.get(p, 0) > 0 for p in block_pages):
        codes.append("IMAGE_DEPENDENT")

    stripped_lines = [ln.stripped for ln in block_lines]
    for j, s in enumerate(stripped_lines):
        if s == "Sample" and any(x.lower().startswith("colour")
                                  for x in stripped_lines[j + 1:j + 5]):
            codes.append("TABLE_LAYOUT")
            break

    if any(ln.raised_flattened for ln in content):
        codes.append("SUPERSCRIPT_FLATTENED")

    for ln in stem_raw_lines:
        if re.search(r"\S {6,}\S", ln.text):
            codes.append("MISSING_GLYPH_GAP")
            break

    return codes, isolated


# -------------------------------------------------------------- answer keys
def science_answer_key(lines):
    txt = "\n".join(l.stripped for l in lines)
    key = {}
    for m in re.finditer(r"(?m)^(\d{1,2})\s*\n([A-D])\.\s*(.*)$", txt):
        qno = int(m.group(1))
        if qno not in key:
            key[qno] = (m.group(2), m.group(3))
    return key


def maths_answer_key(lines):
    txt = "\n".join(l.stripped for l in lines)
    key = {}
    for m in re.finditer(r"(?m)^(\d{1,2})\.\s*(?:\(([A-D])\)|([A-D])\))[ \t]*(.*)$", txt):
        qno = int(m.group(1))
        if qno not in key:
            key[qno] = (m.group(2) or m.group(3), m.group(4))
    return key


def crosscheck(option_texts, letter):
    """Light sanity check used only for warnings, not as a gate."""
    return "ABCD".index(letter)


# ------------------------------------------------------------------- main
def process_subject(cfg):
    sqp_path = ensure_pdf(cfg["sqp"])
    ms_path = ensure_pdf(cfg["ms"])
    lines, images_per_page = load_lines(sqp_path)
    lines = strip_boilerplate(lines)
    start = find_section_start(lines, cfg["anchor"])
    anchors = find_anchors(lines, start, cfg["anchor"])
    anchor_by_qno = {q: (idx, rem) for q, idx, rem in anchors}

    ms_lines, _ = load_lines(ms_path)
    ms_lines = strip_boilerplate(ms_lines)
    key = science_answer_key(ms_lines) if cfg["anchor"] == "lone" else maths_answer_key(ms_lines)

    # Build raw blocks (anchor line -> next anchor line), in order.
    blocks = {}
    ordered = sorted(anchors, key=lambda a: a[0])
    for pos, (qno, idx, rem) in enumerate(ordered):
        end = ordered[pos + 1][1] if pos + 1 < len(ordered) else len(lines)
        # Drop the anchor line itself; for dotted style its remainder (if any)
        # is the first stem line.
        blines = list(lines[idx + 1:end])
        if rem:
            blines.insert(0, Line(lines[idx].page, rem, lines[idx].raised_flattened))
        blocks[qno] = blines

    results = []
    shared = None          # active shared A/R options (options, letters, remaining)
    pending_shared = None  # harvested from current block; activates NEXT block
    for qno in sorted(blocks):
        if pending_shared is not None:
            shared, pending_shared = pending_shared, None
        blines = blocks[qno]

        # A/R preamble inside this block's tail: truncate, harvest shared opts
        # (they belong to the following question(s), not to this block).
        preamble_at = find_ar_preamble(blines)
        if preamble_at is not None:
            segment = blines[preamble_at:]
            # Options follow the preamble header ("...given below:" /
            # "Choose the correct option:"); parse only what follows it, so
            # "(A)" inside "Assertion (A)" is not mistaken for option A.
            opt_start = 0
            for j, ln in enumerate(segment):
                if re.search(r"given below\s*:|choose the correct option", ln.stripped, re.I):
                    opt_start = j + 1
            if cfg["opt_style"] == "paren":
                _, s_opts, s_letters = parse_options_paren_line_start(segment[opt_start:])
            else:
                _, s_opts, s_letters = parse_options(segment[opt_start:], cfg["opt_style"])
            if s_letters == ["A", "B", "C", "D"]:
                pending_shared = (s_opts, s_letters, ar_preamble_count(segment))
            blines = blines[:preamble_at]

        # Truncate at visually-impaired variant / next section header.
        cut = len(blines)
        for j, ln in enumerate(blines):
            s = ln.stripped
            if "visually impaired" in s.lower() or SECTION_RE.match(s):
                cut = j
                break
        blines = blines[:cut]

        if qno not in cfg["mcq_numbers"]:
            continue

        # Marks = last lone-digit line (1-5) in the truncated block.
        marks, marks_idx = None, None
        for j in range(len(blines) - 1, -1, -1):
            if re.fullmatch(r"[1-5]", blines[j].stripped):
                marks, marks_idx = int(blines[j].stripped), j
                break
        content = [ln for j, ln in enumerate(blines) if j != marks_idx]

        first_text = clean_text(" ".join(l.stripped for l in content))
        use_shared = (
            shared is not None and shared[2] > 0
            and first_text.startswith("Assertion")
        )
        if use_shared:
            options, letters = list(shared[0]), list(shared[1])
            stem = clean_text(" ".join(l.stripped for l in content))
            stem_raw = content
            shared = (shared[0], shared[1], shared[2] - 1)
        else:
            stem_raw = []
            # stem region = lines before first option for gap/image gates
            if cfg["opt_style"] == "letter_dot":
                for ln in content:
                    if re.match(r"^([A-D])\.\s+", ln.stripped):
                        break
                    stem_raw.append(ln)
            else:
                for ln in content:
                    if re.search(r"\(\s*A\s*\)", ln.text):
                        break
                    stem_raw.append(ln)
            stem, options, letters = parse_options(content, cfg["opt_style"])

        block_pages = {ln.page for ln in blines}
        codes, isolated_n = evaluate_gates(
            blines, stem_raw, block_pages, images_per_page, marks_idx,
            stem, options, letters)

        entry_key = key.get(qno)
        if entry_key is None:
            codes.append("NO_ANSWER_KEY")
            letter, ms_text = None, ""
        else:
            letter, ms_text = entry_key

        rec = {
            "qno": qno,
            "marks_detected": marks,
            "isolated_lines": isolated_n,
            "fail_codes": codes,
            "answer_letter": letter,
            "ms_text": (ms_text or "")[:160],
            "stem_preview": stem[:120],
        }
        results.append(rec)

        if not codes and letter:
            rec["question"] = stem
            rec["options"] = options
            rec["correctIndex"] = "ABCD".index(letter)

    passed = [r for r in results if not r["fail_codes"]]
    failed = [r for r in results if r["fail_codes"]]
    questions = [
        {
            "question": r["question"],
            "options": r["options"],
            "correctIndex": r["correctIndex"],
            "source": f"{cfg['source_label']} Q{r['qno']}",
        }
        for r in passed
    ]
    print(f"[{cfg['label']}] MCQ candidates={len(results)} "
          f"passed={len(passed)} failed={len(failed)}")
    for r in failed:
        print(f"  FAIL Q{r['qno']}: {','.join(r['fail_codes'])} "
              f"(marks={r['marks_detected']}, isolated={r['isolated_lines']}) "
              f"{r['stem_preview'][:80]}")
    for r in results:
        if r["marks_detected"] != 1:
            print(f"  note Q{r['qno']}: marks_detected={r['marks_detected']}")
    # MS cross-check warnings (science MS prints the full correct option text)
    for r in passed:
        keep = lambda t: re.sub(r"[^a-z0-9]", "", clean_text(t).lower())
        ms_norm = keep(r["ms_text"])
        opt_norm = keep(r["options"][r["correctIndex"]])
        if ms_norm and opt_norm and opt_norm not in ms_norm and ms_norm not in opt_norm:
            print(f"  WARN cross-check Q{r['qno']}: MS='{r['ms_text'][:70]}' "
                  f"vs option='{r['options'][r['correctIndex']][:70]}'")
    detail = {
        "subject": cfg["label"],
        "sqp": cfg["sqp"], "ms": cfg["ms"],
        "candidates": len(results), "passed": len(passed), "failed": len(failed),
        "questions": results,
    }
    return {"subject": cfg["label"], "questions": questions}, detail


def main():
    CACHE.mkdir(parents=True, exist_ok=True)
    outputs, details = [], []
    for cfg in SUBJECTS:
        out, detail = process_subject(cfg)
        outputs.append(out)
        details.append(detail)
    sample_path = CACHE / "sample.json"
    sample_path.write_text(json.dumps(outputs, ensure_ascii=False, indent=2),
                           encoding="utf-8")
    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "tool": "scripts/extract-board-sqp.py (pymupdf)",
        "subjects": details,
    }
    (CACHE / "extraction-report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    total_p = sum(d["passed"] for d in details)
    total_c = sum(d["candidates"] for d in details)
    print(f"Wrote {sample_path}  ({total_p}/{total_c} MCQs passed clean gates)")
    print("Wrote .cache/board/extraction-report.json")


if __name__ == "__main__":
    main()
