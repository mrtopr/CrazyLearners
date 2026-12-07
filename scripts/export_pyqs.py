#!/usr/bin/env python3
"""Export JEE Main PYQs from the `jee-data-base` package cache into JSON.

The upstream package (https://pypi.org/project/jee-data-base/) ships a pickle
of ~15k Question objects. This script reads that pickle without installing the
package's heavy dependencies (torch / hdbscan / playwright ...) and writes a
clean, web-friendly dataset into `data/`.

Usage:
    python scripts/export_pyqs.py                 # download + export (default)
    python scripts/export_pyqs.py --pickle path   # use a local pickle
    python scripts/export_pyqs.py --force         # re-download the pickle
"""

from __future__ import annotations

import argparse
import collections
import datetime as dt
import html as html_module
import json
import pickle
import re
import sys
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

DATABASE_URL = (
    "https://github.com/HostServer001/jee_mains_pyqs_data_base/"
    "releases/download/v007/1762787474-DataBaseChapters-v007.pkl"
)
SOURCE_LABEL = "jee-data-base 0.2.2 (cache v007)"

ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT / ".cache"
PICKLE_PATH = CACHE_DIR / "DataBaseChapters-v007.pkl"
OUTPUT_DIR = ROOT / "data"


# --- Minimal stand-ins for the pickled classes --------------------------------
class Chapter:  # noqa: D101 - mirrors jee_data_base.core.chapter.Chapter
    pass


class Question:  # noqa: D101 - mirrors jee_data_base.core.question.Question
    pass


class DatasetUnpickler(pickle.Unpickler):
    """Resolve the package's core classes to the lightweight stand-ins."""

    def find_class(self, module: str, name: str):
        if name == "Chapter":
            return Chapter
        if name == "Question":
            return Question
        return super().find_class(module, name)


def download_pickle(url: str, destination: Path) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    print(f"Downloading question database (~24 MB) -> {destination}")
    urllib.request.urlretrieve(url, destination)


def load_database(path: Path):
    with path.open("rb") as handle:
        return DatasetUnpickler(handle).load()


def slug_to_title(slug: str) -> str:
    return slug.replace("-", " ").title()


# --- HTML cleanup --------------------------------------------------------------
# Question content comes from a third-party dataset. Keep only a small, safe
# subset of markup and leave LaTeX math untouched for KaTeX to render in React.
MATH_RE = re.compile(r"(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)")
BLOCKED_TAGS = {
    "script", "style", "iframe", "object", "embed", "svg",
    "link", "meta", "form", "input", "button", "video", "audio",
}
ALLOWED_TAGS = {
    "p", "br", "b", "strong", "i", "em", "u", "sup", "sub",
    "img", "div", "span", "table", "thead", "tbody", "tr", "td", "th",
    "ul", "ol", "li", "a", "hr", "blockquote", "code",
}
VOID_TAGS = {"br", "img", "hr"}
ALLOWED_ATTRS = {
    "img": {"src", "alt", "style", "loading"},
    "a": {"href", "target", "rel"},
}


class _FragmentSanitizer(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []
        self.blocked_depth = 0

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        if tag in BLOCKED_TAGS:
            self.blocked_depth += 1
            return
        if self.blocked_depth or tag not in ALLOWED_TAGS:
            return
        clean = []
        for name, value in attrs:
            name = name.lower()
            if tag not in ALLOWED_ATTRS or name not in ALLOWED_ATTRS[tag]:
                continue
            value = value or ""
            if name in {"src", "href"}:
                if not re.match(r"^https?://|^data:image/", value.strip(), re.I):
                    continue
            if "javascript:" in value.lower() or "expression(" in value.lower():
                continue
            clean.append(f'{name}="{html_module.escape(value, quote=True)}"')
        attr_text = " " + " ".join(clean) if clean else ""
        self.parts.append(f"<{tag}{attr_text}>")

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag.lower() in ALLOWED_TAGS and tag.lower() not in VOID_TAGS:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        tag = tag.lower()
        if tag in BLOCKED_TAGS:
            self.blocked_depth = max(0, self.blocked_depth - 1)
            return
        if not self.blocked_depth and tag in ALLOWED_TAGS and tag not in VOID_TAGS:
            self.parts.append(f"</{tag}>")

    def handle_data(self, data):
        if not self.blocked_depth:
            self.parts.append(html_module.escape(data, quote=False))

    def result(self) -> str:
        return "".join(self.parts)


def clean_content(raw: str) -> str:
    """Strip unsafe markup while preserving LaTeX for client-side rendering."""
    if not raw:
        return ""
    parts = MATH_RE.split(str(raw))
    cleaned: list[str] = []
    for index, part in enumerate(parts):
        if not part:
            continue
        if index % 2 == 1:  # math token from the capturing group
            cleaned.append(html_module.unescape(part))
        else:
            sanitizer = _FragmentSanitizer()
            sanitizer.feed(part)
            cleaned.append(sanitizer.result())
    return "".join(cleaned)


def serialize_question(q) -> dict:
    options = [
        {"id": str(o.get("identifier", "")), "content": clean_content(o.get("content", ""))}
        for o in (getattr(q, "options", None) or [])
    ]
    correct = [str(c) for c in (getattr(q, "correct_options", None) or [])]
    question_text = clean_content(getattr(q, "question", "") or "")
    explanation = clean_content(getattr(q, "explanation", "") or "")
    has_images = bool(getattr(q, "isImgQuestion", False)) or any(
        "<img" in (o["content"] or "") for o in options
    )
    return {
        "id": str(getattr(q, "question_id", "") or ""),
        "exam": str(getattr(q, "exam", "") or ""),
        "subject": str(getattr(q, "subject", "") or ""),
        "chapter": str(getattr(q, "chapter", "") or ""),
        "chapterGroup": str(getattr(q, "chpaterGroup", "") or ""),
        "topic": str(getattr(q, "topic", "") or ""),
        "year": int(getattr(q, "year", 0) or 0),
        "paperTitle": str(getattr(q, "paperTitle", "") or ""),
        "difficulty": str(getattr(q, "difficulty", "") or "medium"),
        "type": str(getattr(q, "type", "") or "mcq"),
        "question": question_text,
        "options": options,
        "correct": correct,
        "explanation": explanation,
        "hasImages": has_images,
        "isBonus": bool(getattr(q, "isBonus", False)),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pickle", type=Path, help="Path to a local pickle file")
    parser.add_argument("--force", action="store_true", help="Re-download the pickle")
    args = parser.parse_args()

    pickle_path = args.pickle or PICKLE_PATH
    if args.pickle is None and (args.force or not pickle_path.exists()):
        download_pickle(DATABASE_URL, pickle_path)

    print("Loading question database...")
    database = load_database(pickle_path)

    questions: list[dict] = []
    for chapter in database.values():
        for q in getattr(chapter, "question_dict", {}).values():
            questions.append(serialize_question(q))

    if not questions:
        raise SystemExit("No questions found in the dataset.")

    # Stable ordering: subject -> chapter -> year desc -> topic
    questions.sort(
        key=lambda q: (
            q["subject"],
            q["chapter"],
            -q["year"],
            q["topic"],
            q["id"],
        )
    )

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    by_subject: dict[str, list[dict]] = collections.defaultdict(list)
    for q in questions:
        by_subject[q["subject"]].append(q)

    for subject, items in sorted(by_subject.items()):
        target = OUTPUT_DIR / f"{subject}.json"
        with target.open("w", encoding="utf-8") as handle:
            json.dump(items, handle, ensure_ascii=False, separators=(",", ":"))
        print(f"  {target.relative_to(ROOT)}: {len(items)} questions")

    subjects_meta = []
    for subject, items in sorted(by_subject.items()):
        chapters = collections.Counter(q["chapter"] for q in items)
        topics = collections.Counter(q["topic"] for q in items)
        subjects_meta.append(
            {
                "id": subject,
                "name": slug_to_title(subject),
                "count": len(items),
                "chapters": [
                    {
                        "id": chapter,
                        "name": slug_to_title(chapter),
                        "count": count,
                        "topics": sorted(
                            {
                                q["topic"]
                                for q in items
                                if q["chapter"] == chapter and q["topic"]
                            }
                        ),
                    }
                    for chapter, count in sorted(chapters.items())
                ],
                "topicCounts": dict(topics.most_common()),
            }
        )

    meta = {
        "generatedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
        "source": SOURCE_LABEL,
        "sourceUrl": "https://pypi.org/project/jee-data-base/",
        "total": len(questions),
        "years": sorted({q["year"] for q in questions}, reverse=True),
        "difficulties": ["easy", "medium", "hard"],
        "types": sorted({q["type"] for q in questions}),
        "subjects": subjects_meta,
    }
    with (OUTPUT_DIR / "meta.json").open("w", encoding="utf-8") as handle:
        json.dump(meta, handle, ensure_ascii=False, indent=2)

    print(f"\nDone. Exported {len(questions)} questions to {OUTPUT_DIR.relative_to(ROOT)}/")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        sys.exit("\nInterrupted.")
