#!/usr/bin/env python3
"""
Key-verified extractor: CBSE Class X PREVIOUS-YEAR papers (Science /
Maths Standard) Section-A MCQs joined to OFFICIAL marking schemes.

Companion to scripts/extract-board-prev.py and
docs/BOARD_PREV_PAPER_PIPELINE.md; see docs/BOARD_PREV_KEYS_UPDATE.md.

Why this exists: the previous-year paper ZIPs contain NO marking scheme
(verified: 0/35 PDFs), so the first prototype emitted 24 text-clean stems
with correctIndex=null. The official MS ZIPs live under a sibling index
that the first hunt missed --
  https://www.cbse.gov.in/cbsenew/marking-scheme.html
(marking-scheme/2024/X/Mathematics_Standard.zip,
 marking-scheme/2025/X/Science.zip, ...). This script:

  * reuses the text-clean stems in .cache/boardprev/sample.json
    (Science 2025 set 31-1-1: 17/20, Maths Std 2024 set 30-2-1: 7/20;
    text failures stay excluded -- see extraction-report.json);
  * parses the official MS PDF for the SAME set code:
      Science 31/1/1 -- combined file "X_086_31-1-1 to 3 Science_MS.pdf"
        (three sets concatenated; sliced by Q.P. CODE headers).
        Entry shape: "<letter> / <answer text>".
      Maths 30/2/1 -- "MS 041_30-2-1 Mathematics 2023-24.pdf".
        Entry shape: "Sol. (<letter>) <answer text>".
  * verifies a stem ONLY when (a) the MS gives a letter for that Q-end
    (b) the MS answer text, normalised, equals the chosen option text.
    Anything else is excluded and counted -- never guessed.
  * writes ONLY verified MCQs to .cache/boardprev2/sample.json:
      [{subject, questions:[{question, options, correctIndex, source}]}]

Outputs (defaults, all under .cache/boardprev2/):
  sample.json              verified MCQs only
  extraction-report2.json  MS keys + per-question audit + counts

Run:  py scripts/extract-board-prev2.py [--subject science|maths|both]
Requires: pymupdf. MS ZIPs are downloaded already (see doc); the script
unpacks them under .cache/boardprev2/unpacked/ if needed. Nothing is
written outside .cache/boardprev2/.
"""
import argparse
import json
import re
import unicodedata
import zipfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE2 = ROOT / ".cache" / "boardprev2"
UNPACKED2 = CACHE2 / "unpacked"
STEMS_PATH = ROOT / ".cache" / "boardprev" / "sample.json"
PREV_REPORT_PATH = ROOT / ".cache" / "boardprev" / "extraction-report.json"

# Official MS sources (harvested from marking-scheme.html, never guessed).
SUBJECTS = [
    {
        "key": "science",
        "label": "Science",
        "paper_code": "31/1/1",
        "ms_zip": "MS_Science_2025.zip",
        "ms_url": "https://www.cbse.gov.in/cbsenew/Marking-Scheme/2025/X/Science.zip",
        "ms_pdf_glob": "*31-1-1 to 3 Science_MS.pdf",
        "parser": "science-slash",
    },
    {
        "key": "maths",
        "label": "Mathematics Standard",
        "paper_code": "30/2/1",
        "ms_zip": "MS_Mathematics_Standard_2024.zip",
        "ms_url": "https://www.cbse.gov.in/cbsenew/Marking-Scheme/2024/X/Mathematics_Standard.zip",
        "ms_pdf_glob": "*30-2-1 Mathematics*.pdf",
        "parser": "maths-sol",
    },
]

FURNITURE_RES = [
    re.compile(r"^\d+\s*\|\s*P\s*a\s*g\s*e$"),       # "3 | P a g e" (Maths MS)
    re.compile(r"^MS_X_.*$"),                          # Maths MS running head
    re.compile(r"^Page\s+\d+\s+of\s+\d+$"),            # Science MS head
    re.compile(r"^X_086_.*$"),                         # Science MS head
    re.compile(r"^\d+/1/\d+/\d+/"),                    # paper-set headers
]
ANCHOR_RE = re.compile(r"^(\d{1,2})\.$")


def is_furniture(line: str) -> bool:
    return any(r.match(line) for r in FURNITURE_RES)


def clean_block_lines(lines: list[str]) -> list[str]:
    """Drop page furniture, blank lines, and trailing lone-'1' marks lines
    (MS prints a per-question '1' and a total '1'; a lone numeric ANSWER
    like '(C) 1' sits on the letter line, not on its own line)."""
    out = [ln.strip() for ln in lines if ln.strip() and not is_furniture(ln.strip())]
    while out and out[-1] == "1":
        out.pop()
    return out


def section_a_segment(lines: list[str]) -> list[str]:
    """Lines between the SECTION A header and the SECTION B header."""
    start = end = None
    for i, ln in enumerate(lines):
        if start is None and re.match(r"^SECTION\s+A\b", ln):
            start = i
        elif start is not None and re.match(r"^SECTION\s+B\b", ln):
            end = i
            break
    if start is None:
        raise SystemExit("SECTION A not found in marking scheme")
    return lines[start + 1:end if end is not None else len(lines)]


def segment_blocks(lines: list[str]) -> dict[int, list[str]]:
    """Split Section-A lines into {qno: block lines} on lone 'N.' anchors."""
    anchors = []
    for i, ln in enumerate(lines):
        m = ANCHOR_RE.match(ln)
        if m and 1 <= int(m.group(1)) <= 40:
            anchors.append((int(m.group(1)), i))
    blocks = {}
    for pos, (qno, idx) in enumerate(anchors):
        end = anchors[pos + 1][1] if pos + 1 < len(anchors) else len(lines)
        blocks[qno] = clean_block_lines(lines[idx + 1:end])
    return blocks


def parse_science_ms(pdf_path: Path, paper_code: str) -> dict:
    """Science combined MS: sets concatenated (pp.1-12 = 31/1/1, ...).
    Slice by the Q.P. CODE general-instructions headers, then read
    '<letter> / <answer>' entries in Section A."""
    import pymupdf

    doc = pymupdf.open(pdf_path)
    page_texts = [pg.get_text() for pg in doc]
    starts = []
    for i, t in enumerate(page_texts):
        m = re.search(r"Q\.P\.\s*CODE\s*(31/\d+/\d+)", t)
        if m and "General Instructions" in t:
            starts.append((i, m.group(1)))
    mine = [s for s in starts if s[1] == paper_code]
    if not mine:
        raise SystemExit(f"Paper code {paper_code} not found in {pdf_path.name}")
    sidx = mine[0][0]
    nxt = [s[0] for s in starts if s[0] > sidx]
    eidx = nxt[0] if nxt else len(page_texts)
    lines: list[str] = []
    for t in page_texts[sidx:eidx]:
        lines.extend(ln.strip() for ln in t.splitlines())
    blocks = segment_blocks(section_a_segment(lines))
    key = {}
    for qno in range(1, 21):
        blines = blocks.get(qno, [])
        block = " ".join(blines)
        m = re.search(r"\b([A-D])\s*/\s*(.*)$", block)
        if m:
            key[qno] = {"letter": m.group(1), "answer": m.group(2).strip()}
        elif blines:
            key[qno] = {"letter": None, "answer": "", "block": block[:120]}
    return key


def parse_maths_ms(pdf_path: Path) -> dict:
    """Maths MS (one set per file). Section-A entries look like
    'Sol. (B) 2' (Q2's letter trails fraction glyphs -- first '(X)'
    token in the block wins)."""
    import pymupdf

    doc = pymupdf.open(pdf_path)
    lines: list[str] = []
    for pg in doc:
        lines.extend(ln.strip() for ln in pg.get_text().splitlines())
    blocks = segment_blocks(section_a_segment(lines))
    key = {}
    for qno in range(1, 21):
        blines = blocks.get(qno, [])
        block = " ".join(blines)
        m = re.search(r"\(\s*([A-D])\s*\)\s*(.*)$", block)
        if m:
            key[qno] = {"letter": m.group(1), "answer": m.group(2).strip()}
        elif blines:
            key[qno] = {"letter": None, "answer": "", "block": block[:120]}
    return key


def normalize_answer(text: str) -> str:
    """Loose equality for MS answer vs paper option: case, punctuation
    ('1: 8' vs '1 : 8'), and spacing must not matter; words/numbers must."""
    t = unicodedata.normalize("NFKC", text or "")
    t = t.lower()
    t = re.sub(r"[^a-z0-9%]+", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def ensure_ms_unpacked(cfg: dict) -> Path:
    zip_path = CACHE2 / cfg["ms_zip"]
    if not zip_path.exists():
        raise SystemExit(f"Missing {zip_path} (download from {cfg['ms_url']})")
    UNPACKED2.mkdir(parents=True, exist_ok=True)
    hits = sorted(UNPACKED2.rglob(cfg["ms_pdf_glob"]))
    if not hits:
        with zipfile.ZipFile(zip_path) as zf:
            bad = zf.testzip()
            if bad:
                raise SystemExit(f"Corrupt ZIP entry {bad} in {zip_path}")
            zf.extractall(UNPACKED2)
        hits = sorted(UNPACKED2.rglob(cfg["ms_pdf_glob"]))
    if not hits:
        raise SystemExit(f"MS PDF matching {cfg['ms_pdf_glob']} not in {zip_path.name}")
    return hits[0]


def qno_from_source(source: str) -> int | None:
    m = re.search(r"\bQ(\d{1,2})\s*$", source or "")
    return int(m.group(1)) if m else None


def prev_failures() -> dict:
    """Per-subject text-failure Q numbers from the first prototype's report
    (so excluded counts reconcile with docs/BOARD_PREV_PAPER_PIPELINE.md)."""
    out = {}
    if PREV_REPORT_PATH.exists():
        rep = json.loads(PREV_REPORT_PATH.read_text(encoding="utf-8"))
        for subj in rep.get("subjects", []):
            failed = [r["qno"] for r in subj.get("questions", []) if not r.get("text_clean")]
            out[subj["subject"]] = {
                "candidates": subj.get("candidates"),
                "text_clean": subj.get("text_clean"),
                "text_failed_qnos": failed,
            }
    return out


def process_subject(cfg: dict, stems: list[dict]) -> tuple[dict, dict]:
    ms_pdf = ensure_ms_unpacked(cfg)
    if cfg["parser"] == "science-slash":
        key = parse_science_ms(ms_pdf, cfg["paper_code"])
    else:
        key = parse_maths_ms(ms_pdf)
    print(f"[{cfg['label']}] MS {ms_pdf.name} set={cfg['paper_code']} "
          f"keys={ {q: v['letter'] for q, v in sorted(key.items())} }")

    questions, audit = [], []
    for stem in stems:
        qno = qno_from_source(stem.get("source", ""))
        entry = key.get(qno) if qno is not None else None
        letter = entry["letter"] if entry else None
        ms_answer = entry["answer"] if entry else ""
        opts = stem["options"]
        idx = "ABCD".index(letter) if letter in ("A", "B", "C", "D") else None
        chosen = opts[idx] if idx is not None and idx < len(opts) else None
        match = bool(chosen is not None and ms_answer
                     and normalize_answer(ms_answer) == normalize_answer(chosen))
        if letter is None:
            status = "NO_MS_LETTER"
        elif not ms_answer:
            status = "LETTER_ONLY_NO_ANSWER_TEXT"
        elif not match:
            status = "KEY_MISMATCH"
        else:
            status = "VERIFIED"
        audit.append({
            "qno": qno, "ms_letter": letter, "correctIndex": idx,
            "ms_answer": ms_answer, "chosen_option": chosen,
            "answer_text_match": match, "status": status,
        })
        if status == "VERIFIED":
            questions.append({
                "question": stem["question"],
                "options": opts,
                "correctIndex": idx,
                "source": (f"{stem['source']} + official marking scheme "
                           f"set {cfg['paper_code']} ({cfg['ms_url']})"),
            })

    verified = [a for a in audit if a["status"] == "VERIFIED"]
    mismatched = [a for a in audit if a["status"] == "KEY_MISMATCH"]
    unverified = [a for a in audit if a["status"] not in ("VERIFIED", "KEY_MISMATCH")]
    print(f"  stems={len(stems)} verified={len(verified)} "
          f"key_mismatch={len(mismatched)} unverified={len(unverified)}")
    for a in audit:
        if a["status"] != "VERIFIED":
            print(f"  EXCLUDED Q{a['qno']}: {a['status']} letter={a['ms_letter']} "
                  f"ms_answer={a['ms_answer'][:60]!r} chosen={str(a['chosen_option'])[:60]!r}")

    detail = {
        "subject": cfg["label"],
        "paper_code": cfg["paper_code"],
        "ms_url": cfg["ms_url"],
        "ms_zip": str((CACHE2 / cfg["ms_zip"]).relative_to(ROOT)),
        "ms_pdf": str(ms_pdf.relative_to(ROOT)),
        "ms_keys": {str(q): v["letter"] for q, v in sorted(key.items())},
        "ms_answers": {str(q): v["answer"] for q, v in sorted(key.items())},
        "stem_candidates": len(stems),
        "verified": len(verified),
        "key_mismatch_qnos": [a["qno"] for a in mismatched],
        "unverified_qnos": [a["qno"] for a in unverified],
        "audit": audit,
    }
    return {"subject": cfg["label"], "questions": questions}, detail


def main():
    ap = argparse.ArgumentParser(
        description="CBSE Class X previous-year MCQ extractor, key-verified (prototype)")
    ap.add_argument("--subject", choices=["science", "maths", "both"], default="both")
    ap.add_argument("--out", default=None,
                    help="sample.json path (default .cache/boardprev2/sample.json)")
    ap.add_argument("--report", default=None,
                    help="report path (default .cache/boardprev2/extraction-report2.json)")
    args = ap.parse_args()

    if not STEMS_PATH.exists():
        raise SystemExit(f"Stems file {STEMS_PATH} missing -- run scripts/extract-board-prev.py first")
    stems_by_subject = {s["subject"]: s["questions"]
                        for s in json.loads(STEMS_PATH.read_text(encoding="utf-8"))}
    failures = prev_failures()

    CACHE2.mkdir(parents=True, exist_ok=True)
    outputs, details = [], []
    for cfg in SUBJECTS:
        if args.subject != "both" and args.subject != cfg["key"]:
            continue
        stems = stems_by_subject.get(cfg["label"], [])
        out, detail = process_subject(cfg, stems)
        detail["prev_prototype"] = failures.get(cfg["label"])
        outputs.append(out)
        details.append(detail)

    sample_path = Path(args.out) if args.out else CACHE2 / "sample.json"
    report_path = Path(args.report) if args.report else CACHE2 / "extraction-report2.json"
    if not sample_path.is_absolute():
        sample_path = ROOT / sample_path
    if not report_path.is_absolute():
        report_path = ROOT / report_path
    sample_path.write_text(json.dumps(outputs, ensure_ascii=False, indent=2), encoding="utf-8")
    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "tool": "scripts/extract-board-prev2.py (pymupdf)",
        "stems_source": str(STEMS_PATH.relative_to(ROOT)),
        "subjects": details,
    }
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    total_v = sum(d["verified"] for d in details)
    total_s = sum(d["stem_candidates"] for d in details)
    print(f"Wrote {sample_path}  ({total_v}/{total_s} stems answer-verified)")
    print(f"Wrote {report_path}")


if __name__ == "__main__":
    main()
