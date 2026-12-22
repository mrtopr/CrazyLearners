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

    # Preserve extra subject datasets/addons already present in data/ or public/pyq-data
    # (e.g. NEET biology full bank, or physics.neet-addon.json) that are not produced
    # by this JEE export.
    extra_items: list[dict] = []
    seen_extra: set[str] = set()
    merged_addons: set[str] = set()
    extra_dirs = [OUTPUT_DIR, ROOT / "public" / "pyq-data"]
    for extra_dir in extra_dirs:
        if not extra_dir.exists():
            continue
        for extra_path in sorted(extra_dir.glob("*.json")):
            if extra_path.name == "meta.json":
                continue
            stem = extra_path.stem.lower()
            # addon files: physics.addon.json / physics.neet-addon.json
            addon_base = None
            for suffix in (".neet-addon", ".addon"):
                if stem.endswith(suffix):
                    addon_base = stem[: -len(suffix)]
                    break
            if addon_base:
                addon_key = f"{addon_base}:{extra_path.name}"
                if addon_key in merged_addons:
                    continue
                try:
                    extra = json.loads(extra_path.read_text(encoding="utf-8"))
                except Exception:
                    continue
                if not isinstance(extra, list):
                    continue
                merged_addons.add(addon_key)
                extra_items.extend(extra)
                # merge into existing subject meta if present
                target = next((s0 for s0 in subjects_meta if s0.get("id") == addon_base), None)
                if target is None:
                    target = {
                        "id": addon_base,
                        "name": slug_to_title(addon_base),
                        "count": 0,
                        "chapters": [],
                        "topicCounts": {},
                    }
                    subjects_meta.append(target)
                existing_chapters = {c["id"]: c for c in target.get("chapters", [])}
                for q in extra:
                    ch = str(q.get("chapter", ""))
                    topic = str(q.get("topic", ""))
                    if not ch:
                        continue
                    if ch not in existing_chapters:
                        existing_chapters[ch] = {"id": ch, "name": slug_to_title(ch), "count": 0, "topics": []}
                    existing_chapters[ch]["count"] += 1
                    if topic and topic not in existing_chapters[ch]["topics"]:
                        existing_chapters[ch]["topics"].append(topic)
                    if topic:
                        target.setdefault("topicCounts", {})[topic] = target.get("topicCounts", {}).get(topic, 0) + 1
                target["chapters"] = sorted(existing_chapters.values(), key=lambda c: c["id"])
                for c in target["chapters"]:
                    c["topics"] = sorted(c.get("topics", []))
                target["count"] = int(target.get("count", 0)) + len(extra)
                seen_extra.add(addon_base)
                print(f"  merged addon dataset: {extra_path.relative_to(ROOT)} -> {addon_base} ({len(extra)} questions)")
                continue

            subject_id = stem
            if subject_id in by_subject or subject_id in seen_extra:
                continue
            try:
                extra = json.loads(extra_path.read_text(encoding="utf-8"))
            except Exception:
                continue
            if not isinstance(extra, list):
                continue
            extra_items.extend(extra)
            chapters = collections.Counter(str(q.get("chapter", "")) for q in extra)
            topics = collections.Counter(str(q.get("topic", "")) for q in extra)
            chapter_meta = []
            for chapter, count in sorted(chapters.items()):
                chapter_meta.append(
                    {
                        "id": chapter,
                        "name": slug_to_title(chapter),
                        "count": count,
                        "topics": sorted(
                            {
                                str(q.get("topic", ""))
                                for q in extra
                                if str(q.get("chapter", "")) == chapter and q.get("topic")
                            }
                        ),
                    }
                )
            subjects_meta.append(
                {
                    "id": subject_id,
                    "name": slug_to_title(subject_id),
                    "count": len(extra),
                    "chapters": chapter_meta,
                    "topicCounts": dict(topics.most_common()),
                }
            )
            seen_extra.add(subject_id)
            print(f"  preserved extra dataset: {extra_path.relative_to(ROOT)} ({len(extra)} questions)")

    all_questions = questions + extra_items
    meta = {
        "generatedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
        "source": SOURCE_LABEL + (" + extra local datasets" if extra_items else ""),
        "sourceUrl": "https://pypi.org/project/jee-data-base/",
        "total": len(all_questions),
        "years": sorted({int(q.get("year", 0) or 0) for q in all_questions}, reverse=True),
        "difficulties": ["easy", "medium", "hard"],
        "types": sorted({str(q.get("type", "") or "mcq") for q in all_questions}),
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
