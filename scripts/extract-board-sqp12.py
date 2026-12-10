#!/usr/bin/env python3
"""
Extractor: CBSE Class XII 2025-26 Sample Question Papers (SQP) -> Section-A MCQs.

Extension of scripts/extract-board-sqp.py (Class X prototype). Downloads (if
missing) the official SQP + Marking Scheme (MS) PDFs from cbseacademic.nic.in
into .cache/board12/, extracts Section-A 1-mark MCQs from the SQP text layer
with PyMuPDF (pymupdf / fitz), cross-references the correct option letter from
the MS answer key ONLY, and writes candidate files:
  public/sqp/cbse12-phy-sqp2025.json
  public/sqp/cbse12-chem-sqp2025.json
  public/sqp/cbse12-bio-sqp2025.json
  public/sqp/cbse12-math-sqp2025.json
    [{qid, question_number (sequential in file, as in the Class X files),
      question_value:{text,img_url:null}, options:{A..D}, type:'mcq',
      correct_answer:<0-3>}]   -- clean passes only
  .cache/board12/sample12.json            (same, grouped)
  .cache/board12/extraction-report12.json (per-question pass/fail + reason
                                           codes + original-Qno -> file-qid map)

Section-A totals (from each SQP's own instructions):
  Physics     Q1-16  (12 MCQ + Q13-16 Assertion-Reason, shared options)
  Chemistry   Q1-16  (MCQ; Q13-16 A/R each with its own options)
  Biology     Q1-16  (Q1-12 MCQ + Q13-16 A/R, shared options)
  Mathematics Q1-20  (Q1-18 MCQ + Q19-20 A/R, shared options)

Quality gates (a question FAILS = excluded, never guessed, if any hold):
  OPTIONS_INVALID        not exactly 4 options A-D in order / empty stem or option
  FRACTION_SPLIT         >=2 isolated short numeric/math-glyph lines
  IMAGE_DEPENDENT        stem cue (fig/graph/diagram/...) + embedded image on a
                         block page, or a MANUAL_EXCLUDE below (image sitting
                         between stem and options, verified by bbox inspection)
  TABLE_LAYOUT           Sample/colour table, or >=3 bare roman-numeral column
                         headers (I/II/III/IV) flattened as prose lines
  SUPERSCRIPT_FLATTENED  superscript span immediately after a digit
  MISSING_GLYPH_GAP      >=6-space run between non-space chars in a stem line
  GARBLED_STRAY_TEXT     (manual) scheme text spatially belonging to another
                         question injected into an option by dict order
  NO_ANSWER_KEY          marking scheme gives no letter for this question

Run:  py scripts/extract-board-sqp12.py   (from repo root; requires pymupdf)
"""
import json
import re
import sys
import unicodedata
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / ".cache" / "board12"
PUBLIC = ROOT / "public" / "sqp"
BASE = "https://cbseacademic.nic.in/web_material/SQP/ClassXII_2025_26"
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0 Safari/537.36"}

SUBJECTS = [
    {
        "label": "Physics",
        "source_label": "Class XII Physics SQP 2025-26",
        "slug": "cbse12-phy-sqp2025",
        "qid_prefix": "cbse12-phy",
        "sqp": "Physics-SQP.pdf",
        "ms": "Physics-MS.pdf",
        "anchor": "dotted",        # "1." at line start
        "opt_style": "paren",      # (A) ... (B) ... inline
        "ms_style": "answer_colon",
        "mcq_numbers": list(range(1, 17)),
    },
    {
        "label": "Chemistry",
        "source_label": "Class XII Chemistry SQP 2025-26",
        "slug": "cbse12-chem-sqp2025",
        "qid_prefix": "cbse12-chem",
        "sqp": "Chemistry-SQP.pdf",
        "ms": "Chemistry-MS.pdf",
        "anchor": "lone",          # question number alone on its own line
        "opt_style": "letter_dot", # A. ... B. ... on separate lines
        "ms_style": "letter_first",
        "mcq_numbers": list(range(1, 17)),
    },
    {
        "label": "Biology",
        "source_label": "Class XII Biology SQP 2025-26",
        "slug": "cbse12-bio-sqp2025",
        "qid_prefix": "cbse12-bio",
        "sqp": "Biology-SQP.pdf",
        "ms": "Biology-MS.pdf",
        "anchor": "lone",
        "opt_style": "letter_dot",
        "ms_style": "letter_first",
        "mcq_numbers": list(range(1, 17)),
    },
    {
        "label": "Mathematics",
        "source_label": "Class XII Mathematics SQP 2025-26",
        "slug": "cbse12-math-sqp2025",
        "qid_prefix": "cbse12-math",
        "sqp": "Maths-SQP.pdf",
        "ms": "Maths-MS.pdf",
        "anchor": "dotted",
        "opt_style": "paren",
        "ms_style": "answer_is",
        "mcq_numbers": list(range(1, 21)),
    },
]

# Manual exclusions, each verified by span/bbox inspection of the SQP PDF
# (image bbox sits between stem and options, or stray scheme text lands in an
# option). Keyed (subject label, original question number) -> gate code.
MANUAL_EXCLUDE = {
    ("Physics", 3): "IMAGE_DEPENDENT",      # phasor fig image p2 between stem/options
    ("Physics", 5): "IMAGE_DEPENDENT",      # options are ray-diagram images
    ("Physics", 6): "IMAGE_DEPENDENT",      # options are graph images
    ("Physics", 7): "IMAGE_DEPENDENT",      # transitions I-VI are in the figure image
    ("Physics", 12): "IMAGE_DEPENDENT",     # P/Q compass figure image below stem
    ("Chemistry", 3): "GARBLED_STRAY_TEXT", # "(i) B2H6. (ii)H2O2, OH / H2O, H+" scheme
                                          # lines (spatially in Q2's scheme area,
                                          # y~611) injected into option B by dict order
    ("Chemistry", 6): "IMAGE_DEPENDENT",    # match-columns table is an image
    ("Chemistry", 12): "IMAGE_DEPENDENT",   # structures (i)-(iv) are an image
    ("Biology", 9): "TABLE_LAYOUT",         # I-IV column-header table flattened
    ("Mathematics", 1): "IMAGE_DEPENDENT",  # graph image; stem truncated "grap"
    ("Mathematics", 16): "IMAGE_DEPENDENT", # missing constraint must be read off graph
    ("Mathematics", 17): "IMAGE_DEPENDENT", # other minimum point must be read off graph
}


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
                raised = False
                max_y = max(s["origin"][1] for s in spans)
                max_size = max(s["size"] for s in spans)
                prev_text = ""
                for s in spans:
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
        if "Please note" in s and s.startswith("*"):
            prev_stripped = s
            continue
        # continuation of the please-note footer, in its XII wrappings:
        # "session i.e. 2025-26." / "2025-26." after a skipped note line
        if prev_stripped.startswith("*") and "Please note" in prev_stripped and (
            s == "2025-26." or s == "i.e. 2025-26." or s.startswith("session i.e.")
            or s.startswith("2025-26.")  # Maths wrap: "2025-26. Page 3 of 10"
        ):
            prev_stripped = s
            continue
        out.append(ln)
        prev_stripped = s
    return out


# ------------------------------------------------------------------ blocks
SECTION_RE = re.compile(r"^\(?Section\s*[-–]?\s*[A-E]\)?\.?$", re.I)
SECTION_A_RE = re.compile(r"^\(?Section\s*[-–]?\s*A\)?\.?$", re.I)


def find_section_start(lines):
    for i, ln in enumerate(lines):
        if SECTION_A_RE.match(ln.stripped):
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


def is_vi_line(text: str) -> bool:
    t = text.strip().lower()
    if re.match(r"^\(?\s*for\s+(visually|v\.?i\.?|vi)\b", t):
        return True
    if "visually impaired" in t or "visually challenged" in t:
        return True
    if re.match(r"^\(?\s*v\.?i\.?\s*(candidates|students)\b", t):
        return True
    return False


def is_ar_preamble(line_text: str) -> bool:
    t = line_text.lower()
    return ("assertion (a)" in t and "reason (r)" in t) and (
        "following" in t or "consist" in t or "directions" in t
        or "two statements" in t or "based questions" in t
    )


def find_ar_preamble(blines):
    """Index of the shared A/R options preamble start (XII wordings included),
    or None. Specific header phrases are required so an A/R question's own
    Assertion/Reason stem never triggers this."""
    for j, ln in enumerate(blines):
        t = ln.text.lower()
        if "assertion-reason based" in t or "assertion – reason based" in t:
            return j
        if is_ar_preamble(ln.text):
            return j
        if t.lstrip().startswith("directions") and "assertion" in t:
            return j
        # Physics XII: header wraps over two lines, e.g.
        # "For Questions 13 to 16, two statements are given one labelled
        #  Assertion (A) and" / "other labelled Reason (R). Select ..."
        if j + 1 < len(blines):
            nxt = blines[j + 1].text.lower()
            if ("assertion (a)" in t and "reason (r)" in nxt
                    and ("two statements" in t or "two statements" in nxt
                         or re.search(r"questions?\s*\d+", t))):
                return j
    return None


def ar_preamble_count(segment_lines):
    txt = " ".join(l.stripped for l in segment_lines).lower()
    m = re.search(r"questions?\s*(?:no\.?\s*)?(\d+)\s*(?:to|–|-)\s*(\d+)", txt)
    if not m and "question" in txt:
        m = re.search(r"\b(\d{1,2})\s+to\s+(\d{1,2})\b", txt)
    if m:
        return int(m.group(2)) - int(m.group(1)) + 1
    if "two questions" in txt or re.search(r"question numbers?\s*\d+\s+and\s+\d+", txt) \
            or re.search(r"in the question number\s*\d+\s+and\s+\d+", txt):
        return 2
    return 1


def clean_text(text: str) -> str:
    t = unicodedata.normalize("NFKC", text)
    t = t.replace("\n", " ")
    t = re.sub(r"([A-Za-z])- ([a-z])", r"\1-\2", t)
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
    if len(s) == 1 and ord(s[0]) > 127:
        return True
    return False


def evaluate_gates(block_lines, stem_raw_lines, block_pages, images_per_page,
                   marks_idx, stem, options, letters, manual_code=None):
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
    cue = bool(re.search(r"\b(pictures?|figures?|fig|diagrams?|images?|graphs?|grap)\b", stem_txt)) \
        or "shown in the grap" in stem_txt or "from the graph" in stem_txt \
        or "shown graph" in stem_txt
    if cue and any(images_per_page.get(p, 0) > 0 for p in block_pages):
        codes.append("IMAGE_DEPENDENT")

    stripped_lines = [ln.stripped for ln in block_lines]
    for j, s in enumerate(stripped_lines):
        if s == "Sample" and any(x.lower().startswith("colour")
                                  for x in stripped_lines[j + 1:j + 5]):
            if "TABLE_LAYOUT" not in codes:
                codes.append("TABLE_LAYOUT")
            break
    roman_alone = sum(1 for s in stripped_lines if re.fullmatch(r"(I|II|III|IV)", s))
    if roman_alone >= 3 and "TABLE_LAYOUT" not in codes:
        codes.append("TABLE_LAYOUT")

    if any(ln.raised_flattened for ln in content):
        codes.append("SUPERSCRIPT_FLATTENED")

    for ln in stem_raw_lines:
        if re.search(r"\S {6,}\S", ln.text):
            codes.append("MISSING_GLYPH_GAP")
            break

    if manual_code and manual_code not in codes:
        codes.append(manual_code)

    return codes, isolated


# -------------------------------------------------------------- answer keys
def ms_answer_key(lines, max_qno, ms_style="letter_first"):
    """Sequential-anchor MS parser (first letter per question wins; VI-variant
    duplicate anchors/answers never overwrite).

    Handles the XII MS formats:
      Physics:        "1." / "Answer: (A) <text>"
      Chemistry/Bio:  "1"  / "C. <text>"  (incl. same-line "10 C. <text>",
                      and Bio Q10 "B  <text>" without a dot)
      Mathematics:    "1"  / solution ... "Answer is (B) <text>"
    Sequential expectation makes lone fraction/marks digits inside solutions
    harmless: they never equal the next expected question number.
    """
    key = {}
    expected = 1
    current = None
    since_anchor = 999
    for ln in lines:
        s = ln.stripped
        # same-line anchor+answer, e.g. Chemistry MS "10 C. Either 1 or 3"
        m_same = re.match(r"^(\d{1,2})\s+([A-D])\.\s*(.*)$", s)
        if ms_style == "letter_first" and m_same and int(m_same.group(1)) == expected:
            current = expected
            expected += 1
            since_anchor = 1
            if current <= max_qno and current not in key:
                key[current] = (m_same.group(2), m_same.group(3))
            continue
        m_anchor = re.fullmatch(r"(\d{1,2})\.?", s)
        if m_anchor and int(m_anchor.group(1)) == expected:
            current = expected
            expected += 1
            since_anchor = 0
            continue
        if m_anchor and current is not None and int(m_anchor.group(1)) == current:
            since_anchor = 0  # VI-variant duplicate anchor for same Qno
            continue
        if current is None or current > max_qno:
            continue
        since_anchor += 1
        if current in key:
            continue
        m = re.search(r"Answer:\s*\(([A-D])\)\s*(.*)$", ln.text)
        if m:
            key[current] = (m.group(1), m.group(2).strip())
            continue
        m = re.search(r"Answer is \(([A-D])\)\s*(.*)$", ln.text)
        if m:
            key[current] = (m.group(1), m.group(2).strip())
            continue
        if since_anchor == 1 and ms_style == "letter_first":
            m = re.match(r"^([A-D])\.\s*(.*)$", s) or re.match(r"^([A-D])\s{2,}(.*)$", s)
            if m:
                key[current] = (m.group(1), m.group(2).strip())
    return key


# ------------------------------------------------------------------- main
def process_subject(cfg):
    sqp_path = ensure_pdf(cfg["sqp"])
    ms_path = ensure_pdf(cfg["ms"])
    lines, images_per_page = load_lines(sqp_path)
    lines = strip_boilerplate(lines)
    start = find_section_start(lines)
    anchors = find_anchors(lines, start, cfg["anchor"])
    anchor_by_qno = {q: (idx, rem) for q, idx, rem in anchors}

    ms_lines, _ = load_lines(ms_path)
    ms_lines = strip_boilerplate(ms_lines)
    key = ms_answer_key(ms_lines, max(cfg["mcq_numbers"]), cfg.get("ms_style", "letter_first"))

    blocks = {}
    ordered = sorted(anchors, key=lambda a: a[0])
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
                if re.search(r"given below\s*:?|as given below|choose the correct option",
                             ln.stripped, re.I):
                    opt_start = j + 1
            if cfg["opt_style"] == "paren":
                _, s_opts, s_letters = parse_options_paren_line_start(segment[opt_start:])
            else:
                _, s_opts, s_letters = parse_options(segment[opt_start:], cfg["opt_style"])
            if s_letters == ["A", "B", "C", "D"]:
                pending_shared = (s_opts, s_letters, ar_preamble_count(segment))
            blines = blines[:preamble_at]

        cut = len(blines)
        for j, ln in enumerate(blines):
            s = ln.stripped
            if is_vi_line(s) or SECTION_RE.match(s):
                cut = j
                break
        blines = blines[:cut]

        if qno not in cfg["mcq_numbers"]:
            continue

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
        manual_code = MANUAL_EXCLUDE.get((cfg["label"], qno))
        codes, isolated_n = evaluate_gates(
            blines, stem_raw, block_pages, images_per_page, marks_idx,
            stem, options, letters, manual_code)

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

    # Public candidate file: sequential numbering, as in the Class X files.
    questions = []
    for seq, r in enumerate(passed, start=1):
        r["file_qid"] = f"{cfg['qid_prefix']}-{seq}"
        r["file_question_number"] = seq
        questions.append({
            "qid": r["file_qid"],
            "question_number": seq,
            "question_value": {"text": r["question"], "img_url": None},
            "options": {L: r["options"][i] for i, L in enumerate("ABCD")},
            "type": "mcq",
            "correct_answer": r["correctIndex"],
        })
    out_path = PUBLIC / f"{cfg['slug']}.json"
    out_path.write_text(
        json.dumps(questions, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8")

    print(f"[{cfg['label']}] Section-A candidates={len(results)} "
          f"passed={len(passed)} failed={len(failed)}")
    for r in failed:
        print(f"  FAIL Q{r['qno']}: {','.join(r['fail_codes'])} "
              f"(marks={r['marks_detected']}, isolated={r['isolated_lines']}) "
              f"{r['stem_preview'][:80]}")
    for r in passed:
        print(f"  PASS Q{r['qno']} -> {r['file_qid']} "
              f"correct={r['answer_letter']}({r['correctIndex']}) "
              f"{r['stem_preview'][:70]}")
    for r in results:
        if r["marks_detected"] != 1:
            print(f"  note Q{r['qno']}: marks_detected={r['marks_detected']}")
    for r in passed:
        keep = lambda t: re.sub(r"[^a-z0-9]", "", clean_text(t).lower())
        ms_norm = keep(r["ms_text"])
        opt_norm = keep(r["options"][r["correctIndex"]])
        if ms_norm and opt_norm and opt_norm not in ms_norm and ms_norm not in opt_norm:
            print(f"  WARN cross-check Q{r['qno']}: MS='{r['ms_text'][:70]}' "
                  f"vs option='{r['options'][r['correctIndex']][:70]}'")
    missing = [q for q in cfg["mcq_numbers"] if q not in {r["qno"] for r in results}]
    if missing:
        print(f"  WARNING no block extracted for Q{missing}")
    detail = {
        "subject": cfg["label"],
        "slug": cfg["slug"],
        "sqp": cfg["sqp"], "ms": cfg["ms"],
        "candidates": len(results), "passed": len(passed), "failed": len(failed),
        "missing_qnos": missing,
        "questions": results,
    }
    return {"subject": cfg["label"], "slug": cfg["slug"], "questions": questions}, detail


def main():
    CACHE.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)
    outputs, details = [], []
    for cfg in SUBJECTS:
        out, detail = process_subject(cfg)
        outputs.append(out)
        details.append(detail)
    sample_path = CACHE / "sample12.json"
    sample_path.write_text(json.dumps(outputs, ensure_ascii=False, indent=2),
                           encoding="utf-8")
    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "tool": "scripts/extract-board-sqp12.py (pymupdf)",
        "subjects": details,
    }
    (CACHE / "extraction-report12.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    total_p = sum(d["passed"] for d in details)
    total_c = sum(d["candidates"] for d in details)
    print(f"Wrote public/sqp/cbse12-*-sqp2025.json  ({total_p}/{total_c} MCQs passed clean gates)")
    print("Wrote .cache/board12/sample12.json and .cache/board12/extraction-report12.json")


if __name__ == "__main__":
    main()
