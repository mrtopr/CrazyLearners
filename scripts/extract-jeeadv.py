#!/usr/bin/env python3
"""Extract a JEE (Advanced) with-key PDF into CBT-ready SQP JSON.

Prototype extraction for the 2025 English papers
(``https://jeeadv.ac.in/past_qps/2025_1_English.pdf`` / ``2025_2_English.pdf``),
written after ``docs/JEE_ADVANCED_PIPELINE.md`` found the answer-position trap:
in the PDF content stream the inline ``Answer:`` blocks are appended out of
visual order, so naive chunking pairs a question with the *next* question's
answer (off-by-one).

Pairing fix implemented here (two independent orderings must agree):

1.  Primary parse uses ``page.get_text(sort=True)`` (PyMuPDF sorts blocks
    visually by position), giving the printed reading order.  Answers are
    collected as events inside the chunk of the preceding ``Q.<n>``.
2.  An independent coordinate check rebuilds lines from
    ``page.get_text("words")``, sorts them by (page, y, x), extracts the
    ``Q.<n>`` / ``Answer:`` / ``MARKS TO ALL`` events in that order and
    pairs the n-th answer event with the n-th question event.  Extraction
    only validates if both pairings agree for every question.  Answer
    *values* are taken from the word-block events (an ``Answer:`` block is
    a single PDF block, so its text is exact), and any token that
    ``sort=True`` merged onto the answer line but that is not in the
    answer block is restored to the stem.  (Live example, 2025 Paper 2
    Mathematics Q13: ``sort=True`` merges the stem fragment ``𝜋`` of
    ``3𝛼/𝜋`` onto the answer line giving ``-2 𝜋``; the answer block itself
    reads ``Answer: -2`` and ``𝜋`` sits in the stem block at x=185 --
    the keyed answer is ``-2``.)

Section-shape validation (2025 pattern, read from the paper's own section
headers -- never from answer shape alone):

* SECTION 1 (and SECTION 4 matching in Paper 1): single-correct -> ``mcq``,
  ``correct_answer`` = 0-based option index (the numeric form
  ``app/cbt/CBTClient.tsx`` maps back to an option key).
* SECTION 2: multi-correct -> ``mcqm``, ``correct_answer`` = array of
  0-based option indices.  Note: a Section-2 answer may legally be a single
  letter (exactly one correct option); the type comes from the section.
* SECTION 3: numerical -> ``numerical``, ``correct_answer`` = the raw
  answer string as printed (exact values stay numeric strings such as
  ``"105"``; range/OR answers such as ``"[1.15 to 1.25]"`` are preserved
  verbatim -- never replaced by a midpoint).

``MARKS TO ALL`` (a dropped/bonus question: full marks to every candidate,
no keyed option) is *not* a keyed answer.  Without ``--allow-marks-to-all``
validation fails and no output file is written.  With the flag the row is
emitted with ``correct_answer: null`` so a human can apply an explicit
policy; the report always flags it.

Output rows use exactly the existing SQP schema fields:
``{qid, question_number, question_value: {text, img_url}, options: {A..D},
type, correct_answer}``.  ``question_number`` is the global document-order
index (1..48); the printed number (which restarts per subject) is kept in
the report/qid.  ``img_url`` is always ``null`` in this prototype: figures
are not cropped (see docs/JEE_ADVANCED_EXTRACTION.md).

Usage (from repo root, ``py`` is the Windows Python launcher)::

    py scripts/extract-jeeadv.py <input.pdf> <output.json> \
        [--report report.json] [--expect 48] [--qid-prefix adv2025p1] \
        [--allow-marks-to-all] [--source-url <url>]

Requires PyMuPDF (``pip install pymupdf``).  Exit code 2 = validation
failed, nothing written.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

try:
    import pymupdf  # type: ignore
except ImportError:  # pragma: no cover - older installs expose `fitz`
    try:
        import fitz as pymupdf  # type: ignore
    except ImportError:
        sys.exit("error: PyMuPDF is required (pip install pymupdf)")

SUBJECTS = ("Mathematics", "Physics", "Chemistry")
LETTER_INDEX = {letter: i for i, letter in enumerate("ABCD")}

HEADER_RE = re.compile(r"JEE \(Advanced\) \d{4}\b")
SUBJECT_LINE_RE = re.compile(r"\b(Mathematics|Physics|Chemistry)\b")
SECTION_RE = re.compile(r"SECTION (\d) \(Maximum Marks: (\d+)\)")
QUESTION_RE = re.compile(r"Q\.(\d+)\b\s*(.*)")
ANSWER_MARK = "Answer:"
MARKS_TO_ALL = "MARKS TO ALL"


def collapse(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def sha256_of(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


# --------------------------------------------------------------------------
# Coordinate check: rebuild (page, y, x)-sorted lines from words and pair
# the n-th answer event with the n-th question event.
# --------------------------------------------------------------------------

def coordinate_events(doc) -> list[dict]:
    events: list[dict] = []
    for page_no, page in enumerate(doc, start=1):
        lines: dict[tuple[int, int], list] = {}
        for word in page.get_text("words"):
            lines.setdefault((word[5], word[6]), []).append(word)
        visual = []
        for words in lines.values():
            words.sort(key=lambda w: w[0])
            text = " ".join(w[4] for w in words)
            visual.append((min(w[1] for w in words), min(w[0] for w in words), text))
        for y, x, text in sorted(visual):
            stripped = text.strip()
            m = re.match(r"Q\.(\d+)\b", stripped)
            if m:
                events.append({"kind": "question", "page": page_no,
                               "local_number": int(m.group(1)), "y": round(y, 1)})
                continue
            if stripped == MARKS_TO_ALL:
                events.append({"kind": "marks_to_all", "page": page_no, "y": round(y, 1)})
                continue
            idx = stripped.find(ANSWER_MARK)
            if idx >= 0:
                events.append({"kind": "answer", "page": page_no,
                               "raw": collapse(stripped[idx + len(ANSWER_MARK):]),
                               "y": round(y, 1)})
    return events


# --------------------------------------------------------------------------
# Primary parse on visually sorted text.
# --------------------------------------------------------------------------

def parse_sorted_text(doc) -> tuple[list[dict], list[str]]:
    """Return (questions, sorted_text_pages). Questions carry raw chunks."""
    pages = [page.get_text(sort=True) for page in doc]
    questions: list[dict] = []
    subject: str | None = None
    section: int | None = None
    current: dict | None = None

    for page_no, page_text in enumerate(pages, start=1):
        for raw_line in page_text.splitlines():
            line = raw_line.strip()
            if not line:
                continue
            if HEADER_RE.match(line):
                m = SUBJECT_LINE_RE.search(line)
                if m:
                    subject = m.group(1)
                continue
            if re.match(r"Final Answer Key Paper \d+", line):
                continue
            if re.match(r"^\d+/\d+$", line):
                continue
            m = SECTION_RE.search(line)
            if m:
                section = int(m.group(1))
                current = None  # instructions follow; not part of any chunk
                continue
            if re.fullmatch(r"Mathematics|Physics|Chemistry", line):
                subject = line
                continue
            m = QUESTION_RE.match(line)
            if m:
                current = {
                    "subject": subject,
                    "section": section,
                    "local_number": int(m.group(1)),
                    "page": page_no,
                    "lines": [m.group(2)] if m.group(2) else [],
                    "answer_raw": None,
                    "answer_page": None,
                }
                questions.append(current)
                continue
            # An Answer may be appended to the last stem line (same visual
            # row, far-right block) -- split the line at the marker.
            idx = line.find(ANSWER_MARK)
            if idx >= 0:
                before, after = line[:idx].strip(), line[idx + len(ANSWER_MARK):].strip()
                if before and current is not None and current["answer_raw"] is None:
                    current["lines"].append(before)
                if current is not None and current["answer_raw"] is None:
                    current["answer_raw"] = collapse(after)
                    current["answer_page"] = page_no
                continue
            if line == MARKS_TO_ALL:
                if current is not None and current["answer_raw"] is None:
                    current["answer_raw"] = MARKS_TO_ALL
                    current["answer_page"] = page_no
                continue
            if current is not None and current["answer_raw"] is None:
                current["lines"].append(line)
    return questions, pages


def split_options(text: str) -> tuple[str, dict[str, str]]:
    """Split a chunk on the (A)..(D) markers. Raises ValueError if the
    marker sequence is not exactly A,B,C,D (fails loudly rather than
    guessing, e.g. if a stem itself is labelled (A)-(D))."""
    markers = [(m.start(), m.group(1)) for m in re.finditer(r"\(([A-D])\)", text)]
    letters = [letter for _, letter in markers]
    if letters != ["A", "B", "C", "D"]:
        raise ValueError(f"option marker sequence is {''.join(letters) or '(none)'}")
    stem = text[: markers[0][0]].strip()
    options: dict[str, str] = {}
    for i, (pos, letter) in enumerate(markers):
        start = pos + len(letter) + 2
        end = markers[i + 1][0] if i + 1 < len(markers) else len(text)
        options[letter] = collapse(text[start:end])
    return stem, options


def encode_answer(section: int | None, raw: str) -> tuple[str, object]:
    """Map (section, raw answer) -> (type, correct_answer)."""
    if raw == MARKS_TO_ALL:
        return "mcq", None
    if section == 2:
        letters = [c for c in raw if c in LETTER_INDEX]
        if not letters or re.sub(r"[A-D,\s]", "", raw):
            raise ValueError(f"Section-2 answer is not a letter set: {raw!r}")
        return "mcqm", [LETTER_INDEX[c] for c in letters]
    if section == 3:
        return "numerical", raw
    # Sections 1 and 4: single correct option.
    if not re.fullmatch(r"[A-D]", raw):
        raise ValueError(f"single-correct answer is not one letter: {raw!r}")
    return "mcq", LETTER_INDEX[raw]


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("input_pdf")
    ap.add_argument("output_json")
    ap.add_argument("--report", help="write a validation report JSON here")
    ap.add_argument("--expect", type=int, default=48,
                    help="expected questions per paper (default 48)")
    ap.add_argument("--qid-prefix", help="default: derived from the file name")
    ap.add_argument("--source-url", help="recorded in the report only")
    ap.add_argument("--allow-marks-to-all", action="store_true",
                    help="emit MARKS TO ALL rows with correct_answer=null "
                         "instead of failing validation")
    args = ap.parse_args()

    in_path = Path(args.input_pdf)
    if not in_path.exists():
        print(f"error: input not found: {in_path}", file=sys.stderr)
        return 2
    doc = pymupdf.open(in_path)
    questions, _pages = parse_sorted_text(doc)
    coord = coordinate_events(doc)

    problems: list[str] = []
    rows: list[dict] = []
    audit: list[dict] = []

    m = re.match(r"(\d{4})_(\d)_", in_path.name)
    prefix = args.qid_prefix or (f"adv{m.group(1)}p{m.group(2)}" if m else in_path.stem)
    marks_to_all_count = 0

    for global_no, q in enumerate(questions, start=1):
        entry = {
            "global_number": global_no,
            "subject": q["subject"],
            "section": q["section"],
            "local_number": q["local_number"],
            "page": q["page"],
            "answer_page": q["answer_page"],
            "answer_raw": q["answer_raw"],
        }
        audit.append(entry)
        if q["subject"] not in SUBJECTS:
            problems.append(f"Q{global_no}: unknown subject {q['subject']!r}")
            continue
        if q["section"] is None:
            problems.append(f"Q{global_no}: no SECTION header seen")
            continue
        if q["answer_raw"] is None:
            problems.append(f"Q{global_no} ({q['subject']} #{q['local_number']}): no answer event")
            continue
        text = collapse(" ".join(q["lines"]))
        # An inline answer split off the last stem line was already removed
        # from `lines`; also guard against a stray marker left in the text.
        text = text.split(ANSWER_MARK)[0].strip()
        try:
            qtype, correct = encode_answer(q["section"], q["answer_raw"])
            if q["section"] == 3:
                stem, options = text, {}
                if re.search(r"\(([A-D])\)", stem):
                    problems.append(f"Q{global_no}: Section-3 chunk contains option markers")
            else:
                stem, options = split_options(text)
        except ValueError as exc:
            problems.append(f"Q{global_no} ({q['subject']} #{q['local_number']}): {exc}")
            continue
        if q["answer_raw"] == MARKS_TO_ALL:
            marks_to_all_count += 1
            entry["marks_to_all"] = True
        slug = q["subject"].lower()
        rows.append({
            "qid": f"{prefix}-{slug}-q{q['local_number']:02d}",
            "question_number": global_no,
            "question_value": {"text": stem, "img_url": None},
            "options": options,
            "type": qtype,
            "correct_answer": correct,
        })
        entry.update({"type": qtype, "correct_answer": correct,
                      "empty_options": [k for k, v in options.items() if not v]})

    # --- counts -----------------------------------------------------------
    keyed = sum(1 for q in questions if q["answer_raw"] not in (None, MARKS_TO_ALL))
    if len(questions) != args.expect:
        problems.append(f"question count {len(questions)} != expected {args.expect}")
    for subj in SUBJECTS:
        n = sum(1 for q in questions if q["subject"] == subj)
        if n and args.expect % len(SUBJECTS) == 0 and n != args.expect // len(SUBJECTS):
            problems.append(f"{subj}: {n} questions, expected {args.expect // len(SUBJECTS)}")
    if marks_to_all_count and not args.allow_marks_to_all:
        problems.append(
            f"{marks_to_all_count} MARKS TO ALL (dropped/bonus) question(s): "
            "no keyed answer; re-run with --allow-marks-to-all only under an "
            "explicit policy for dropped rows")

    # --- independent coordinate pairing check + answer reconciliation ----
    # Rows were already encoded above from the chunk answer; reconcile any
    # sort=True merge artifact against the word-block answer and re-encode.
    coord_qs = [e for e in coord if e["kind"] == "question"]
    coord_as = [e for e in coord if e["kind"] in ("answer", "marks_to_all")]
    coord_ok = len(coord_qs) == len(questions) and len(coord_as) == len(questions)
    if coord_ok:
        for i, (cq, ca, q) in enumerate(zip(coord_qs, coord_as, questions)):
            raw = MARKS_TO_ALL if ca["kind"] == "marks_to_all" else ca["raw"]
            entry = audit[i]
            entry.update({"coord_question_page": cq["page"], "coord_question_y": cq["y"],
                          "coord_answer_page": ca["page"], "coord_answer_y": ca["y"],
                          "coord_answer_raw": raw})
            if cq["local_number"] != q["local_number"]:
                coord_ok = False
                problems.append(
                    f"coordinate pairing disagrees at #{i + 1}: "
                    f"chunk=Q{q['local_number']} coord=Q{cq['local_number']}")
                break
            # Strict containment: the answer block must sit after its
            # question and before the next question in (page, y) order.
            ans_pos = (ca["page"], ca["y"])
            if ans_pos <= (cq["page"], cq["y"]):
                coord_ok = False
                problems.append(f"#{i + 1}: answer is not below its question in coordinates")
                break
            if i + 1 < len(coord_qs):
                nq = coord_qs[i + 1]
                if ans_pos >= (nq["page"], nq["y"]):
                    coord_ok = False
                    problems.append(f"#{i + 1}: answer is not above the next question in coordinates")
                    break
            if raw != q["answer_raw"]:
                # Token(s) merged onto the answer line by sort=True that are
                # not in the answer block belong to the stem: restore them,
                # then take the exact word-block answer value.
                remaining = raw.split()
                extra = []
                for tok in (q["answer_raw"] or "").split():
                    if tok in remaining:
                        remaining.remove(tok)
                    else:
                        extra.append(tok)
                entry["answer_reconciled"] = {
                    "chunk_raw": q["answer_raw"], "coord_raw": raw,
                    "restored_to_stem": extra}
                q["lines"].extend(extra)
                q["answer_raw"] = raw
                entry["answer_raw"] = raw
                # Re-encode this row from the reconciled answer/stem.
                try:
                    qtype, correct = encode_answer(q["section"], raw)
                    text = collapse(" ".join(q["lines"])).split(ANSWER_MARK)[0].strip()
                    if q["section"] == 3:
                        stem, options = text, {}
                    else:
                        stem, options = split_options(text)
                    row = next((r for r in rows if r["question_number"] == i + 1), None)
                    if row is not None:
                        row["question_value"]["text"] = stem
                        row["options"] = options
                        row["type"] = qtype
                        row["correct_answer"] = correct
                    entry.update({"type": qtype, "correct_answer": correct})
                except ValueError as exc:
                    coord_ok = False
                    problems.append(f"Q{i + 1}: reconcile failed: {exc}")
    else:
        problems.append(f"coordinate events: {len(coord_qs)} questions / "
                        f"{len(coord_as)} answers vs chunks {len(questions)}")

    keyed_answers = keyed
    report = {
        "input": str(in_path),
        "source_url": args.source_url,
        "sha256": sha256_of(in_path),
        "pages": len(doc),
        "questions": len(questions),
        "keyed_answers": keyed_answers,
        "marks_to_all": marks_to_all_count,
        "answer_events": sum(1 for q in questions if q["answer_raw"] is not None),
        "coordinate_pairing_agrees": coord_ok,
        "problems": problems,
        "valid": not problems,
        "questions_audit": audit,
    }
    if args.report:
        Path(args.report).write_text(json.dumps(report, ensure_ascii=False, indent=1),
                                     encoding="utf-8")

    print(json.dumps({k: report[k] for k in
                      ("input", "pages", "questions", "keyed_answers",
                       "marks_to_all", "answer_events",
                       "coordinate_pairing_agrees", "valid", "problems")},
                     ensure_ascii=False, indent=1))
    if problems:
        print("VALIDATION FAILED -- no output written", file=sys.stderr)
        return 2

    out_path = Path(args.output_json)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(rows, ensure_ascii=False, indent=1) + "\n",
                        encoding="utf-8")
    print(f"wrote {len(rows)} rows to {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
